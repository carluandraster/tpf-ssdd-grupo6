#include "ble_service.h"
#if defined(WOKWI_SIMULATION)

#include <WiFi.h>

static const char *COMMAND_BRIDGE_HOST = "host.wokwi.internal";
static const uint16_t COMMAND_BRIDGE_PORT = 4002;
static const unsigned long COMMAND_RECONNECT_INTERVAL_MS = 1000;

static WiFiClient command_client;
static BleCommand incoming_command = {};
static BleCommand parsing_command = {};
static uint8_t parsing_stage = 0;
static uint8_t params_read = 0;
static bool command_ready = false;
static unsigned long last_connect_attempt_ms = 0;
static bool connect_attempted = false;

static void reset_command_parser() {
    parsing_command = {};
    parsing_stage = 0;
    params_read = 0;
}

static void finish_parsed_command() {
    parsing_command.available = true;
    incoming_command = parsing_command;
    command_ready = true;
    reset_command_parser();
}

static void poll_command_bridge() {
    if (command_ready) return;

    if (WiFi.status() != WL_CONNECTED) return;

    if (!command_client.connected()) {
        command_client.stop();
        reset_command_parser();
        unsigned long now = millis();
        if (connect_attempted &&
            now - last_connect_attempt_ms < COMMAND_RECONNECT_INTERVAL_MS) {
            return;
        }

        connect_attempted = true;
        last_connect_attempt_ms = now;
        if (!command_client.connect(
                COMMAND_BRIDGE_HOST, COMMAND_BRIDGE_PORT, 250)) {
            return;
        }
    }

    while (!command_ready && command_client.available() > 0) {
        uint8_t value = (uint8_t)command_client.read();
        if (parsing_stage == 0) {
            parsing_command.cmd_code = value;
            parsing_stage = 1;
        } else if (parsing_stage == 1) {
            if (value > sizeof(parsing_command.params)) {
                reset_command_parser();
                command_client.stop();
                return;
            }

            parsing_command.param_len = value;
            if (value == 0) {
                finish_parsed_command();
            } else {
                parsing_stage = 2;
            }
        } else {
            parsing_command.params[params_read++] = value;
            if (params_read == parsing_command.param_len) {
                finish_parsed_command();
            }
        }
    }
}

void ble_service_init() {
    WiFi.mode(WIFI_STA);
    WiFi.begin("Wokwi-GUEST", "");
}

void ble_service_update_status(
    int32_t lat_e6,
    int32_t lon_e6,
    uint8_t battery_pct,
    bool collar_online,
    uint16_t fix_age
) {
    (void)lat_e6;
    (void)lon_e6;
    (void)battery_pct;
    (void)collar_online;
    (void)fix_age;
}

bool ble_service_has_command() {
    poll_command_bridge();
    return command_ready;
}

BleCommand ble_service_pop_command() {
    poll_command_bridge();
    if (!command_ready) {
        return {};
    }

    BleCommand command = incoming_command;
    incoming_command = {};
    command_ready = false;
    return command;
}

bool ble_service_is_client_connected() {
    return command_client.connected();
}

#else

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>

// ==========================================
// UUIDs ESTÁNDAR PARA EL PERFIL OVENBIRD v1 (ob.lora.unit)
// ==========================================
#define SERVICE_UUID        "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHAR_STATUS_UUID    "beb5483e-36e1-4688-b7f5-ea07361b26a8"
#define CHAR_COMMAND_UUID   "1b427352-78d1-4d37-97d8-f80c6551b8c0"

// Variables de estado interno del servicio BLE
static BLEServer *pServer = nullptr;
static BLECharacteristic *pStatusCharacteristic = nullptr;
static BLECharacteristic *pCommandCharacteristic = nullptr;
static bool device_connected = false;

// Cola simple en memoria RAM para almacenar comandos recibidos desde la App
static BleCommand incoming_command;
static bool command_ready = false;

// ==========================================
#// CALLBACKS DE CONEXIÓN BLE
// ==========================================
class ServerCallbacks : public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) override {
        device_connected = true;
#if !USE_RADIO_SIM
        Serial.println(F("[BLE] App Móvil conectada."));
#endif
    }

    void onDisconnect(BLEServer* pServer) override {
        device_connected = false;
#if !USE_RADIO_SIM
        Serial.println(F("[BLE] App Móvil desconectada. Reiniciando publicidad..."));
#endif
        // Reiniciar publicidad BLE para que la app pueda reconectarse automáticamente
        pServer->getAdvertising()->start();
    }
};

// ==========================================
// CALLBACKS DE ESCRITURA (COMANDOS DESDE LA APP)
// ==========================================
class CommandCallbacks : public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) override {
        // Usar Arduino String ya que getValue() en esta versión del core lo retorna nativamente
        String rxValue = pCharacteristic->getValue();
        
        if (rxValue.length() > 0) {
#if !USE_RADIO_SIM
            Serial.print(F("[BLE] Comando recibido de la app, bytes: "));
            Serial.println(rxValue.length());
#endif

            // Procesar el payload recibido según el contrato de escritura
            incoming_command.cmd_code = (uint8_t)rxValue[0];
            incoming_command.param_len = 0;

            // Copiar parámetros adicionales si los hay
            uint8_t data_len = rxValue.length() - 1;
            if (data_len > 0 && data_len <= 8) {
                for (uint8_t i = 0; i < data_len; i++) {
                    incoming_command.params[i] = (uint8_t)rxValue[1 + i];
                }
                incoming_command.param_len = data_len;
            }

            incoming_command.available = true;
            command_ready = true;
        }
    }
};

// ==========================================
#// IMPLEMENTACIÓN DE LA INTERFAZ PÚBLICA
// ==========================================
void ble_service_init() {
    // 1. Inicializar dispositivo BLE con el nombre configurado
    BLEDevice::init(BLE_DEVICE_NAME);
    // Permitir que el controlador BT complete su arranque antes de crear el servidor.
    delay(10);

    // 2. Crear Servidor BLE
    pServer = BLEDevice::createServer();
    pServer->setCallbacks(new ServerCallbacks());

    // 3. Crear Servicio GATT principal
    BLEService *pService = pServer->createService(SERVICE_UUID);

    // 4. Crear Característica de Lectura (STATUS / INFO) con soporte de NOTIFY
    pStatusCharacteristic = pService->createCharacteristic(
        CHAR_STATUS_UUID,
        BLECharacteristic::PROPERTY_READ |
        BLECharacteristic::PROPERTY_NOTIFY
    );
    pStatusCharacteristic->addDescriptor(new BLE2902());

    // 5. Crear Característica de Escritura (COMMAND) para recibir órdenes de la App
    pCommandCharacteristic = pService->createCharacteristic(
        CHAR_COMMAND_UUID,
        BLECharacteristic::PROPERTY_WRITE |
        BLECharacteristic::PROPERTY_WRITE_NR
    );
    pCommandCharacteristic->setCallbacks(new CommandCallbacks());

    // 6. Iniciar el Servicio
    pService->start();
    delay(10);

    // 7. Configurar y arrancar la Publicidad (Advertising)
    BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(SERVICE_UUID);
    pAdvertising->setScanResponse(true);
    pAdvertising->setMinPreferred(0x06);  // Ayuda a la conexión en algunos teléfonos
    pAdvertising->setMaxPreferred(0x12);
    BLEDevice::startAdvertising();
    delay(10);

#if !USE_RADIO_SIM
    Serial.println(F("[INFO] Servidor BLE iniciado correctamente. Esperando conexión..."));
#endif
}

void ble_service_update_status(
    int32_t lat_e6, 
    int32_t lon_e6, 
    uint8_t battery_pct, 
    bool collar_online, 
    uint16_t fix_age
) {
    // Empaquetar estado actual en un buffer binario compacto para la característica BLE
    // Estructura: [Lat(4 bytes)][Lon(4 bytes)][Bateria(1 byte)][Online(1 byte)][FixAge(2 bytes)] = 12 bytes
    uint8_t status_buf[12];
    
    status_buf[0] = (lat_e6 >> 24) & 0xFF;
    status_buf[1] = (lat_e6 >> 16) & 0xFF;
    status_buf[2] = (lat_e6 >> 8) & 0xFF;
    status_buf[3] = lat_e6 & 0xFF;

    status_buf[4] = (lon_e6 >> 24) & 0xFF;
    status_buf[5] = (lon_e6 >> 16) & 0xFF;
    status_buf[6] = (lon_e6 >> 8) & 0xFF;
    status_buf[7] = lon_e6 & 0xFF;

    status_buf[8] = battery_pct;
    status_buf[9] = collar_online ? 0x01 : 0x00;

    status_buf[10] = (fix_age >> 8) & 0xFF;
    status_buf[11] = fix_age & 0xFF;

    // Actualizar valor en la característica GATT
    pStatusCharacteristic->setValue(status_buf, sizeof(status_buf));

    // Si hay un cliente conectado, enviar notificación en tiempo real
    if (device_connected) {
        pStatusCharacteristic->notify();
    }
}

bool ble_service_has_command() {
    return command_ready;
}

BleCommand ble_service_pop_command() {
    command_ready = false;
    return incoming_command;
}

bool ble_service_is_client_connected() {
    return device_connected;
}

#endif