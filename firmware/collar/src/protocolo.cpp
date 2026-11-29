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

// Funciones auxiliares para escritura en Big-Endian
static void write_u16_be(uint8_t *buf, uint16_t val) {
    buf[0] = (val >> 8) & 0xFF;
    buf[1] = val & 0xFF;
}

static void write_i32_be(uint8_t *buf, int32_t val) {
    buf[0] = (val >> 24) & 0xFF;
    buf[1] = (val >> 16) & 0xFF;
    buf[2] = (val >> 8) & 0xFF;
    buf[3] = val & 0xFF;
}

static uint16_t read_u16_be(const uint8_t *buf) {
    return ((uint16_t)buf[0] << 8) | buf[1];
}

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
) {
    uint16_t idx = 0;

    // Encabezado común (7 bytes)
    buffer[idx++] = 0xAA; // SYNC [0]
    buffer[idx++] = 0x55; // SYNC [1]
    buffer[idx++] = PROTOCOL_VERSION; // VER
    buffer[idx++] = TYPE_TELEMETRY;   // TYPE (0x01)
    
    // Dejamos temporalmente el espacio de LEN en 0 (offset 4)
    uint8_t len_index = idx;
    buffer[idx++] = 0x00; 

    // DEV_ID u16 (Big-Endian: (grupo << 8) | collar)
    uint16_t dev_id = ((uint16_t)GROUP_ID << 8) | (uint16_t)COLLAR_ID;
    write_u16_be(&buffer[idx], dev_id);
    idx += 2;

    // Cuerpo de Telemetría Base (15 bytes)
    write_u16_be(&buffer[idx], seq); 
    idx += 2;
    
    buffer[idx++] = flags; // FLAGS

    write_i32_be(&buffer[idx], lat_e6); 
    idx += 4;
    
    write_i32_be(&buffer[idx], lon_e6); 
    idx += 4;
    
    buffer[idx++] = battery; // BAT

    write_u16_be(&buffer[idx], fix_age_s); 
    idx += 2;

    // TLV opcional: FW_VERSION (T=0x01, L=3, V=major,minor,patch)
    if (include_fw_version) {
        buffer[idx++] = 0x01; // Tipo TLV
        buffer[idx++] = 0x03; // Largo TLV
        buffer[idx++] = fw_major;
        buffer[idx++] = fw_minor;
        buffer[idx++] = fw_patch;
    }

    // Calcular largo total (incluyendo los 2 bytes finales de CRC)
    uint16_t total_len = idx + 2; 
    buffer[len_index] = (uint8_t)total_len; // Asignar LEN real en el header

    // Calcular CRC-16 sobre los bytes desde offset 2 hasta total_len - 3
    uint16_t crc = protocol_calculate_crc(&buffer[2], total_len - 4);
    write_u16_be(&buffer[idx], crc);
    idx += 2;

    return total_len;
}

uint16_t protocol_build_ack(
    uint8_t *buffer, 
    uint8_t cmd_id, 
    uint8_t cmd_code, 
    uint8_t result
) {
    uint16_t idx = 0;

    buffer[idx++] = 0xAA;
    buffer[idx++] = 0x55;
    buffer[idx++] = PROTOCOL_VERSION;
    buffer[idx++] = TYPE_ACK; // TYPE (0x03)
    
    uint8_t len_index = idx;
    buffer[idx++] = 0x00; // LEN temporal

    uint16_t dev_id = ((uint16_t)GROUP_ID << 8) | (uint16_t)COLLAR_ID;
    write_u16_be(&buffer[idx], dev_id);
    idx += 2;

    // Cuerpo de ACK (3 bytes)
    buffer[idx++] = cmd_id;
    buffer[idx++] = cmd_code;
    buffer[idx++] = result;

    uint16_t total_len = idx + 2;
    buffer[len_index] = (uint8_t)total_len;

    uint16_t crc = protocol_calculate_crc(&buffer[2], total_len - 4);
    write_u16_be(&buffer[idx], crc);
    idx += 2;

    return total_len;
}

bool protocol_parse_incoming(
    const uint8_t *raw_data, 
    uint16_t raw_length, 
    ReceivedCommand *out_cmd
) {
    if (raw_data == nullptr || out_cmd == nullptr) return false;

    // 1. Validar largo mínimo y máximo de trama (12 a 64 bytes)
    if (raw_length < 12 || raw_length > 64) return false;

    // 2. Validar Sync Header
    if (raw_data[0] != 0xAA || raw_data[1] != 0x55) return false;

    // 3. Validar Versión
    if (raw_data[2] != PROTOCOL_VERSION) return false;

    // 4. Validar campo LEN contra el tamaño real recibido
    uint8_t len = raw_data[4];
    if (len != raw_length) return false;

    // 5. Validar CRC-16/CCITT-FALSE sobre el cuerpo [2 .. LEN-3]
    uint16_t rx_crc = read_u16_be(&raw_data[len - 2]);
    uint16_t calc_crc = protocol_calculate_crc(&raw_data[2], len - 4);
    if (rx_crc != calc_crc) return false;

    // 6. Validar Tipo de Trama (Solo esperamos Comandos TYPE 0x02 en el collar)
    if (raw_data[3] != TYPE_COMMAND) return false;

    // 7. Validar DEV_ID (Destinatario debe ser este collar)
    uint16_t target_dev_id = read_u16_be(&raw_data[5]);
    uint16_t my_dev_id = ((uint16_t)GROUP_ID << 8) | (uint16_t)COLLAR_ID;
    if (target_dev_id != my_dev_id) return false;

    // 8. Extraer campos del Comando
    out_cmd->cmd_id = raw_data[7];
    out_cmd->cmd_code = raw_data[8];
    out_cmd->plen = raw_data[9];

    // Validar coherencia del PLEN respecto al largo total
    if (out_cmd->plen > sizeof(out_cmd->params) ||
        12 + (uint16_t)out_cmd->plen != len) return false;

    // Copiar parámetros si los hay
    if (out_cmd->plen > 0) {
        memcpy(out_cmd->params, &raw_data[10], out_cmd->plen);
    }

    return true;
}