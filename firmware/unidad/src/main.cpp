#include "main.h"

// ==========================================
// VARIABLES DE ESTADO INTERNO DE LA UNIDAD
// ==========================================
static uint16_t target_collar_dev_id = ((uint16_t)GROUP_ID << 8) | COLLAR_ID;
static uint8_t next_cmd_id = 1; // Contador incremental para identificar comandos (1..255)

// Estado en caché de la última telemetría válida recibida del collar
static DecodedTelemetry last_telemetry;
static bool has_received_any_telemetry = false;
static unsigned long last_telemetry_rx_ms = 0;
static bool collar_online = false;
static uint16_t recent_sequences[4];
static uint8_t recent_sequence_count = 0;
static uint8_t next_sequence_slot = 0;
static bool reboot_flag_active = false;
static uint16_t report_interval_s = 15;

// Control de tiempos para el despacho de comandos y reintentos
static bool awaiting_ack = false;
static unsigned long ack_wait_start_ms = 0;
static const unsigned long ACK_TIMEOUT_MS = 1500; // Tiempo máximo esperando ACK tras enviar comando

static bool sequence_was_seen(uint16_t sequence) {
    for (uint8_t i = 0; i < recent_sequence_count; ++i) {
        if (recent_sequences[i] == sequence) return true;
    }
    return false;
}

static void remember_sequence(uint16_t sequence) {
    recent_sequences[next_sequence_slot] = sequence;
    next_sequence_slot = (next_sequence_slot + 1) % 4;
    if (recent_sequence_count < 4) {
        ++recent_sequence_count;
    }
}

// ==========================================
// FUNCIONES AUXILIARES INTERNAS
// ==========================================
static void dispatch_next_queued_command() {
    QueuedCommand *cmd = queue_peek();
    if (cmd == nullptr) return;

    uint8_t tx_buf[64];
    uint16_t tx_len = protocol_build_command(
        tx_buf,
        target_collar_dev_id,
        cmd->cmd_id,
        cmd->cmd_code,
        cmd->params,
        cmd->param_len
    );

    if (radio_send(tx_buf, tx_len)) {
        cmd->last_sent_ms = millis();
        awaiting_ack = true;
        ack_wait_start_ms = millis();
#if !USE_RADIO_SIM
        Serial.print(F("[UNIT] Comando despachado -> CMD_ID: "));
        Serial.println(cmd->cmd_id);
#endif
    }
}

// ==========================================
// INICIALIZACIÓN Y LOOP PRINCIPAL
// ==========================================
void setup() {
    Serial.begin(115200);
    delay(500);

    // 1. Inicializar periféricos locales (LEDs y Buzzer)
    sensors_init();

    // 2. Inicializar capa de radio LoRa / RadioSim
    if (!radio_init()) {
#if !USE_RADIO_SIM
        Serial.println(F("[ERROR] Fallo al inicializar radio LoRa en la unidad."));
#endif
        sensors_trigger_alert(3);
    }

    // 3. Inicializar cola de comandos FIFO
    queue_init();
#if defined(WOKWI_SIMULATION)
    queue_push(next_cmd_id++, CMD_REQ_TELEMETRY, nullptr, 0);
    uint8_t demo_find_me_duration = 5;
    queue_push(next_cmd_id++, CMD_FIND_ME, &demo_find_me_duration, 1);
#endif

    // 4. Inicializar servidor BLE (Perfil Ovenbird v1)
    // Dejar que FreeRTOS procese las tareas pendientes antes de iniciar el controlador BT.
    delay(100);
    ble_service_init();

    // El controlador BLE se ejecuta de forma asíncrona; ceder CPU al completar su arranque.
    delay(1000);

    // Destello breve de confirmación de arranque exitoso
    sensors_trigger_alert(1);
#if !USE_RADIO_SIM
    Serial.println(F("[INFO] Unidad del Usuario (ESP32) - Grupo 6 Operativa."));
#endif
}

void loop() {
    unsigned long current_ms = millis();

    // ==========================================
    // 1. ACTUALIZACIÓN DE ACTUADORES LOCALES
    // ==========================================
    sensors_update();

    // ==========================================
    // 2. RECEPCIÓN DESDE APP MÓVIL (BLE -> COLA)
    // ==========================================
    if (ble_service_has_command()) {
        BleCommand ble_cmd = ble_service_pop_command();
        
        uint8_t assigned_id = next_cmd_id++;
        if (next_cmd_id == 0) next_cmd_id = 1;

        if (queue_push(assigned_id, ble_cmd.cmd_code, ble_cmd.params, ble_cmd.param_len)) {
            if (has_received_any_telemetry && (last_telemetry.flags & (1 << 2)) && !awaiting_ack) {
                dispatch_next_queued_command();
            }
        }
    }

    // ==========================================
    // 3. RECEPCIÓN DESDE COLLAR (LORA -> BLE)
    // ==========================================
    if (radio_available()) {
        uint8_t rx_buf[64];
        uint16_t rx_len = radio_receive(rx_buf, sizeof(rx_buf));

        DecodedTelemetry tel;
        ReceivedAck ack;
        uint8_t frame_type = protocol_parse_incoming_from_collar(rx_buf, rx_len, &tel, &ack);

        if (frame_type == TYPE_TELEMETRY) {
            bool reboot_flag = (tel.flags & (1 << 4)) != 0;
            if (reboot_flag && !reboot_flag_active) {
                recent_sequence_count = 0;
                next_sequence_slot = 0;
            }
            reboot_flag_active = reboot_flag;

            if (!sequence_was_seen(tel.seq)) {
                remember_sequence(tel.seq);
                last_telemetry = tel;
                has_received_any_telemetry = true;
                last_telemetry_rx_ms = current_ms;
                collar_online = true;

                ble_service_update_status(
                    tel.lat_e6,
                    tel.lon_e6,
                    tel.battery,
                    collar_online,
                    tel.fix_age_s
                );

#if !USE_RADIO_SIM
                Serial.print(F("[UNIT] Telemetría válida recibida. SEQ: "));
                Serial.println(tel.seq);
#endif
            }

            if (!queue_is_empty() && !awaiting_ack) {
                dispatch_next_queued_command();
            }

        } else if (frame_type == TYPE_ACK) {
            QueuedCommand *pending = queue_peek();
            if (pending != nullptr &&
                pending->cmd_id == ack.cmd_id &&
                pending->cmd_code == ack.cmd_code) {
#if !USE_RADIO_SIM
                Serial.print(F("[UNIT] ACK recibido para CMD_ID: "));
                Serial.print(ack.cmd_id);
                Serial.print(F(" | Resultado: 0x"));
                Serial.println(ack.result, HEX);
#endif

                if (ack.result == ACK_OK &&
                    pending->cmd_code == CMD_SET_INTERVAL &&
                    pending->param_len == 2) {
                    report_interval_s =
                        ((uint16_t)pending->params[0] << 8) | pending->params[1];
                }

                queue_pop();
                awaiting_ack = false;
                collar_online = true;
                last_telemetry_rx_ms = current_ms;
                if (has_received_any_telemetry) {
                    ble_service_update_status(
                        last_telemetry.lat_e6,
                        last_telemetry.lon_e6,
                        last_telemetry.battery,
                        true,
                        last_telemetry.fix_age_s
                    );
                }
                sensors_trigger_alert(1);
                if (!queue_is_empty()) {
                    dispatch_next_queued_command();
                }
            }
        }
    }

    // ==========================================
    // 4. CONTROL DE TIMEOUTS (ACK Y OFFLINE)
    // ==========================================
    if (awaiting_ack && (current_ms - ack_wait_start_ms >= ACK_TIMEOUT_MS)) {
        awaiting_ack = false;
        queue_handle_retry_or_drop();
    }

    unsigned long offline_timeout_ms = 2UL * report_interval_s * 1000UL + 30000UL;
    if (offline_timeout_ms < COLLAR_OFFLINE_TIMEOUT_MS) {
        offline_timeout_ms = COLLAR_OFFLINE_TIMEOUT_MS;
    }
    if (collar_online && (current_ms - last_telemetry_rx_ms >= offline_timeout_ms)) {
        collar_online = false;
#if !USE_RADIO_SIM
        Serial.println(F("[ALERTA] Enlace perdido con el collar (OFFLINE)."));
#endif
        
        sensors_trigger_alert(3);

        if (has_received_any_telemetry) {
            ble_service_update_status(
                last_telemetry.lat_e6,
                last_telemetry.lon_e6,
                last_telemetry.battery,
                false,
                last_telemetry.fix_age_s
            );
        }
    }
    // delay() cede la tarea de Arduino al scheduler de FreeRTOS y permite avanzar al
    // controlador BLE, que corre en el otro core.
    delay(10);
}