#ifndef PROTOCOL_H
#define PROTOCOL_H

#include <Arduino.h>
#include "config.h"

// Tipos de Trama según especificación v1
#define TYPE_TELEMETRY   0x01
#define TYPE_COMMAND     0x02
#define TYPE_ACK         0x03

// Códigos de Comando (CMD_CODE) comunes
#define CMD_SET_INTERVAL    0x01
#define CMD_FIND_ME         0x02
#define CMD_REQ_TELEMETRY   0x03

// Códigos de resultado para el ACK
#define ACK_OK              0x00
#define ACK_UNSUPPORTED     0x01
#define ACK_INVALID_PARAM   0x02
#define ACK_FAILED          0x03

// Estructura para almacenar la telemetría decodificada del collar
typedef struct {
    uint16_t seq;
    uint8_t flags;
    int32_t lat_e6;
    int32_t lon_e6;
    uint8_t battery;
    uint16_t fix_age_s;
    bool has_fw_version;
    uint8_t fw_major;
    uint8_t fw_minor;
    uint8_t fw_patch;
} DecodedTelemetry;

// Estructura para almacenar el ACK recibido del collar
typedef struct {
    uint8_t cmd_id;
    uint8_t cmd_code;
    uint8_t result;
} ReceivedAck;

// ==========================================
// FUNCIONES DE PROTOCOLO (UNIDAD)
// ==========================================

// Calcula el CRC-16/CCITT-FALSE (Polinomio 0x1021, init 0xFFFF)
uint16_t protocol_calculate_crc(const uint8_t *data, uint16_t length);

// Valida y desempaqueta una trama de Telemetría (TYPE 0x01) o ACK (TYPE 0x03) proveniente del collar.
// Retorna el TYPE de la trama si es válida, o 0 si falla el pipeline (Sync, Len, CRC, DevID).
uint8_t protocol_parse_incoming_from_collar(
    const uint8_t *raw_data, 
    uint16_t raw_length, 
    DecodedTelemetry *out_tel, 
    ReceivedAck *out_ack
);

// Construye una trama de Comando (TYPE 0x02) para enviar al collar (ej. SET_INTERVAL o FIND_ME).
// Devuelve el tamaño total de la trama construida.
uint16_t protocol_build_command(
    uint8_t *buffer, 
    uint16_t target_collar_dev_id, 
    uint8_t cmd_id, 
    uint8_t cmd_code, 
    const uint8_t *params, 
    uint8_t plen
);

#endif // PROTOCOL_H