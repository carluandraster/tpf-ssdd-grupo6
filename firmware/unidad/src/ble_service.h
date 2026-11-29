#ifndef BLE_SERVICE_H
#define BLE_SERVICE_H

#include <Arduino.h>
#include "config.h"

// Estructura para comandos recibidos desde la App Móvil por BLE
typedef struct {
    uint8_t cmd_code;
    uint8_t params[8];
    uint8_t param_len;
    bool available;
} BleCommand;

// ==========================================
// INTERFAZ DEL SERVICIO BLE (Ovenbird v1)
// ==========================================

// Inicializa el servidor BLE y define el perfil GATT (ob.lora.unit)
void ble_service_init();

// Actualiza los valores expuestos en las características de lectura cuando llega nueva telemetría del collar
void ble_service_update_status(
    int32_t lat_e6, 
    int32_t lon_e6, 
    uint8_t battery_pct, 
    bool collar_online, 
    uint16_t fix_age
);

// Comprueba si la App Móvil envió un nuevo comando a través de BLE
bool ble_service_has_command();

// Extrae el comando pendiente enviado por la App
BleCommand ble_service_pop_command();

// Callback auxiliar para notificar el estado de conexión con la App móvil
bool ble_service_is_client_connected();

#endif // BLE_SERVICE_H