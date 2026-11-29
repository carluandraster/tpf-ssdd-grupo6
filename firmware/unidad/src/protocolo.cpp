#include "protocolo.h"

// Algoritmo estándar CRC-16/CCITT-FALSE (Polinomio 0x1021, Init 0xFFFF)
uint16_t protocol_calculate_crc(const uint8_t *data, uint16_t length) {
    uint16_t crc = 0xFFFF;
    for (uint16_t i = 0; i < length; i++) {
        crc ^= ((uint16_t)data[i] << 8);
        for (uint8_t j = 0; j < 8; j++) {
            if (crc & 0x8000) {
                crc = (crc << 1) ^ 0x1021;
            } else {
                crc = crc << 1;
            }
        }
    }
    return crc;
}

// Funciones auxiliares Big-Endian
static void write_u16_be(uint8_t *buf, uint16_t val) {
    buf[0] = (val >> 8) & 0xFF;
    buf[1] = val & 0xFF;
}

static uint16_t read_u16_be(const uint8_t *buf) {
    return ((uint16_t)buf[0] << 8) | buf[1];
}

static int32_t read_i32_be(const uint8_t *buf) {
    uint32_t value = ((uint32_t)buf[0] << 24) |
                     ((uint32_t)buf[1] << 16) |
                     ((uint32_t)buf[2] << 8) |
                     (uint32_t)buf[3];
    if (value & 0x80000000UL) {
        return -1 - (int32_t)(~value);
    }
    return (int32_t)value;
}

uint8_t protocol_parse_incoming_from_collar(
    const uint8_t *raw_data, 
    uint16_t raw_length, 
    DecodedTelemetry *out_tel, 
    ReceivedAck *out_ack
) {
    if (raw_data == nullptr) return 0;

    // 1. Validar largo mínimo y máximo (12 a 64 bytes)
    if (raw_length < 12 || raw_length > 64) return 0;

    // 2. Validar Sync Header (0xAA 0x55)
    if (raw_data[0] != 0xAA || raw_data[1] != 0x55) return 0;

    // 3. Validar Versión de Protocolo (VER == 0x01)
    if (raw_data[2] != PROTOCOL_VERSION) return 0;

    // 4. Validar campo LEN contra el tamaño real recibido
    uint8_t len = raw_data[4];
    if (len != raw_length) return 0;

    // 5. Validar CRC-16/CCITT-FALSE sobre los bytes [2 .. LEN-3]
    uint16_t rx_crc = read_u16_be(&raw_data[len - 2]);
    uint16_t calc_crc = protocol_calculate_crc(&raw_data[2], len - 4);
    if (rx_crc != calc_crc) return 0;

    // 6. Validar que el DEV_ID pertenezca a nuestro grupo (bytes 5-6)
    uint16_t dev_id = read_u16_be(&raw_data[5]);
    uint16_t expected_dev_id = ((uint16_t)GROUP_ID << 8) | COLLAR_ID;
    if (dev_id != expected_dev_id) return 0;

    uint8_t type = raw_data[3];

    // 7. Procesar según el tipo de trama (Telemetría 0x01 o ACK 0x03)
    if (type == TYPE_TELEMETRY) {
        if (out_tel == nullptr || raw_length < 23) return 0;
        if (raw_data[9] & 0xE0) return 0;

        out_tel->seq = read_u16_be(&raw_data[7]);
        out_tel->flags = raw_data[9];
        out_tel->lat_e6 = read_i32_be(&raw_data[10]);
        out_tel->lon_e6 = read_i32_be(&raw_data[14]);
        out_tel->battery = raw_data[18];
        out_tel->fix_age_s = read_u16_be(&raw_data[19]);

        // Parsear TLVs opcionales si existen en la trama
        out_tel->has_fw_version = false;
        uint16_t index = 21;
        uint16_t payload_end = len - 2;
        while (index < payload_end) {
            if (payload_end - index < 2) return 0;
            uint8_t tlv_type = raw_data[index++];
            uint8_t tlv_len = raw_data[index++];
            if (tlv_len > payload_end - index) return 0;

            if (tlv_type == 0x01 && tlv_len == 3) {
                out_tel->has_fw_version = true;
                out_tel->fw_major = raw_data[index++];
                out_tel->fw_minor = raw_data[index++];
                out_tel->fw_patch = raw_data[index++];
            } else {
                index += tlv_len;
            }
        }
        return TYPE_TELEMETRY;

    } else if (type == TYPE_ACK) {
        if (out_ack == nullptr || raw_length != 12) return 0;

        out_ack->cmd_id = raw_data[7];
        out_ack->cmd_code = raw_data[8];
        out_ack->result = raw_data[9];
        return TYPE_ACK;
    }

    return 0; // Tipo desconocido
}

uint16_t protocol_build_command(
    uint8_t *buffer, 
    uint16_t target_collar_dev_id, 
    uint8_t cmd_id, 
    uint8_t cmd_code, 
    const uint8_t *params, 
    uint8_t plen
) {
    if (buffer == nullptr || plen > 52 || (plen > 0 && params == nullptr)) return 0;

    uint16_t idx = 0;

    // Encabezado común (7 bytes)
    buffer[idx++] = 0xAA;
    buffer[idx++] = 0x55;
    buffer[idx++] = PROTOCOL_VERSION;
    buffer[idx++] = TYPE_COMMAND; // TYPE 0x02
    
    uint8_t len_index = idx;
    buffer[idx++] = 0x00; // LEN temporal

    // DEV_ID del collar destino
    write_u16_be(&buffer[idx], target_collar_dev_id);
    idx += 2;

    // Cuerpo del Comando
    buffer[idx++] = cmd_id;
    buffer[idx++] = cmd_code;
    buffer[idx++] = plen;

    // Copiar parámetros si los hay
    if (plen > 0 && params != nullptr) {
        memcpy(&buffer[idx], params, plen);
        idx += plen;
    }

    // Calcular largo total (incluyendo los 2 bytes finales de CRC)
    uint16_t total_len = idx + 2;
    buffer[len_index] = (uint8_t)total_len;

    // Calcular CRC-16 sobre los bytes [2 .. LEN-3]
    uint16_t crc = protocol_calculate_crc(&buffer[2], total_len - 4);
    write_u16_be(&buffer[idx], crc);
    idx += 2;

    return total_len;
}