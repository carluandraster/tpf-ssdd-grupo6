#ifndef PROTOCOL_H
#define PROTOCOL_H

#include <Arduino.h>
#include "config.h"

// Tipos de Trama según especificación v1
#define TYPE_TELEMETRY   0x01
#define TYPE_COMMAND     0x02
#define TYPE_ACK         0x03

// Códigos de Comando (CMD_CODE) comunes
#define CMD_SET_INTERVAL 0x01
#define CMD_FIND_ME      0x02
#define CMD_REQ_TELEMETRY 0x03

// Códigos de Resultado para el ACK
#define ACK_OK           0x00
#define ACK_UNSUPPORTED  0x01
#define ACK_INVALID_PARAM 0x02
#define ACK_FAILED       0x03

// Estructura de Comando recibido y decodificado
typedef struct {
    uint8_t cmd_id;
    uint8_t cmd_code;
    uint8_t plen;
    uint8_t params[10]; // Buffer para parámetros del comando
} ReceivedCommand;

// ==========================================
// FUNCIONES DE PROTOCOLO
// ==========================================

// Calcula el CRC-16/CCITT-FALSE (Polinomio 0x1021, init 0xFFFF)
uint16_t protocol_calculate_crc(const uint8_t *data, uint16_t length);

// Empaqueta una trama de Telemetría (TYPE 0x01) en un buffer de bytes listo para enviar.
// Devuelve el tamaño total de la trama construida.
uint16_t protocol_build_telemetry(
    uint8_t *buffer, 
    uint16_t seq, 
    uint8_t flags, 
    int32_t lat_e6, 
    int32_t lon_e6, 
    uint8_t battery, 
    uint16_t fix_age_s,
    bool include_fw_version,
    uint8_t fw_major, uint8_t fw_minor, uint8_t fw_patch
);

// Empaqueta una trama de Confirmación / ACK (TYPE 0x03) en respuesta a un comando.
// Devuelve el tamaño total de la trama construida.
uint16_t protocol_build_ack(
    uint8_t *buffer, 
    uint8_t cmd_id, 
    uint8_t cmd_code, 
    uint8_t result
);

// Valida y desempaqueta una trama recibida por radio.
// Aplica el orden estricto de validación (Sync, Version, Largo, CRC-16, DevID).
bool protocol_parse_incoming(
    const uint8_t *raw_data, 
    uint16_t raw_length, 
    ReceivedCommand *out_cmd
);

#endif // PROTOCOL_H