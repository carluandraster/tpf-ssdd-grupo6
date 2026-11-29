#include "main.h"

// ==========================================
// VARIABLES DE ESTADO Y TEMPORIZACIÓN
// ==========================================
static uint16_t packet_sequence = 0;          // Contador incremental de tramas (0..65535)
static unsigned long last_report_time = 0;    // Control de tiempo para el próximo reporte
static uint16_t report_interval_s = DEFAULT_REPORT_INTERVAL_S;
static bool force_telemetry = false;
static bool is_in_rx_window = false;          // Bandera para saber si estamos en la ventana de escucha
static unsigned long rx_window_start_time = 0;// Inicio de la ventana de 500 ms

void setup() {
    // 1. Inicializar puerto serie de depuración / simulación
    Serial.begin(115200);
#if !USE_RADIO_SIM
    Serial.println("Terminal lista");
#endif
    // 2. Inicializar módulos de hardware / simulación
    radio_init();
    gps_init();
    sensors_init();

    // 3. Inicializar temporizador de reporte
    last_report_time = millis();
    packet_sequence = 0;
    
#if !USE_RADIO_SIM
    // Opcional: Pequeño mensaje de arranque por consola
    Serial.println(F("[INFO] Collar IoT - Grupo 6 Inicializado."));
#endif
}

void loop() {
    unsigned long current_millis = millis();
  
    // ==========================================
    // 1. TAREAS CONTINUAS (Ejecutadas siempre)
    // ==========================================
    // Alimentar permanentemente el decodificador NMEA del GPS
    gps_update();

    // Actualizar estados temporizados de actuadores (ej. auto-apagado de Buzzer/LED)
    sensors_update();

    // ==========================================
    // 2. GESTIÓN DE LA VENTANA DE ESCUCHA (RX Window - 500 ms)
    // ==========================================
    if (is_in_rx_window) {
        // Verificar si llegó un comando por radio (o RadioSim)
        if (radio_available()) {
            uint8_t rx_buffer[64];
            uint16_t rx_len = radio_receive(rx_buffer, sizeof(rx_buffer));

            ReceivedCommand cmd;
            // Validar la trama entrante aplicando el pipeline completo (Sync, Ver, Len, CRC, DevID)
            if (protocol_parse_incoming(rx_buffer, rx_len, &cmd)) {
                
                // Procesar según el código de comando recibido
                if (cmd.cmd_code == CMD_SET_INTERVAL) {
                    // El parámetro son 2 bytes (u16) con el nuevo intervalo en segundos
                    uint16_t new_interval = 0;
                    if (cmd.plen == 2) {
                        new_interval = ((uint16_t)cmd.params[0] << 8) | cmd.params[1];
                    }
                    
                    if (cmd.plen == 2 && new_interval >= 5 && new_interval <= 3600) {
                        report_interval_s = new_interval;
                        last_report_time = current_millis;
                        // Responder ACK OK
                        uint8_t ack_buf[32];
                        uint16_t ack_len = protocol_build_ack(ack_buf, cmd.cmd_id, cmd.cmd_code, ACK_OK);
                        radio_send(ack_buf, ack_len);
                    } else {
                        // Responder ACK Invalid Param
                        uint8_t ack_buf[32];
                        uint16_t ack_len = protocol_build_ack(ack_buf, cmd.cmd_id, cmd.cmd_code, ACK_INVALID_PARAM);
                        radio_send(ack_buf, ack_len);
                    }
                    
                } else if (cmd.cmd_code == CMD_FIND_ME) {
                    // El parámetro es 1 byte con los segundos de duración del aviso
                    uint8_t ack_buf[32];
                    uint8_t result = ACK_INVALID_PARAM;
                    if (cmd.plen == 1 && cmd.params[0] <= 60) {
                        sensors_trigger_find_me(cmd.params[0]);
                        result = ACK_OK;
                    }
                    uint16_t ack_len = protocol_build_ack(ack_buf, cmd.cmd_id, cmd.cmd_code, result);
                    radio_send(ack_buf, ack_len);

                } else if (cmd.cmd_code == CMD_REQ_TELEMETRY) {
                    // Responder ACK y programar telemetría inmediata al cerrar la ventana RX.
                    uint8_t ack_buf[32];
                    uint8_t result = cmd.plen == 0 ? ACK_OK : ACK_INVALID_PARAM;
                    uint16_t ack_len = protocol_build_ack(ack_buf, cmd.cmd_id, cmd.cmd_code, result);
                    radio_send(ack_buf, ack_len);
                    if (result == ACK_OK) {
                        force_telemetry = true;
                    }
                } else {
                    // Comando no soportado
                    uint8_t ack_buf[32];
                    uint16_t ack_len = protocol_build_ack(ack_buf, cmd.cmd_id, cmd.cmd_code, ACK_UNSUPPORTED);
                    radio_send(ack_buf, ack_len);
                }
            }
        }

        // Comprobar si ya se cumplieron los 500 ms de ventana de escucha
        if (current_millis - rx_window_start_time >= RECEPTION_WINDOW_MS) {
            is_in_rx_window = false; // Cerrar ventana RX
        }
        
        return; // Salir del loop para no ejecutar telemetría mientras estamos escuchando
    }

    // ==========================================
    // 3. GESTIÓN DEL CICLO DE TELEMETRÍA
    // ==========================================
    unsigned long interval_ms = (unsigned long)report_interval_s * 1000UL;

    if (force_telemetry || current_millis - last_report_time >= interval_ms) {
        force_telemetry = false;
        last_report_time = current_millis;

        // Obtener datos del GPS y sensores
        bool has_fix = gps_has_fix();
        int32_t lat_e6 = (int32_t)(gps_get_latitude() * 1000000.0);
        int32_t lon_e6 = (int32_t)(gps_get_longitude() * 1000000.0);
        uint8_t battery = sensors_get_battery_percentage();
        uint16_t fix_age = gps_get_age_seconds();
        uint8_t fix_type = gps_get_fix_type(); // 0=none, 2=2D, 3=3D

        // Armar byte de flags según especificación v1:
        // Bits [0-1]: Fix (0=none, 1=2D, 2=3D -> Ajustado a protocolo)
        uint8_t flags = 0;
        if (has_fix) {
            flags = (fix_type == 3) ? 2 : 1; 
        } else {
            flags = 0;
        }
        // Bit [2]: Escucha continua (0 = usa ventana post-TX)
        // Bit [3]: Modo ahorro (0 por defecto)
        // Bit [4]: Reinicio (Ponemos 1 en las primeras tramas tras reset, luego 0)
        if (packet_sequence < 3) {
            flags |= (1 << 4); 
        }

        // Buffer para construir la trama de telemetría
        uint8_t tx_buffer[64];
        uint16_t tx_len = protocol_build_telemetry(
            tx_buffer,
            packet_sequence++,
            flags,
            lat_e6,
            lon_e6,
            battery,
            fix_age,
            true,  // Incluir TLV de versión de firmware en las primeras tramas o siempre que se requiera
            1, 0, 0 // Versión Major 1, Minor 0, Patch 0
        );

        // Enviar telemetría por radio (o RadioSim)
        if (radio_send(tx_buffer, tx_len)) {
            // Abrir inmediatamente la ventana de recepción de 500 ms post-telemetría
            is_in_rx_window = true;
            rx_window_start_time = millis();
        }
    }
}