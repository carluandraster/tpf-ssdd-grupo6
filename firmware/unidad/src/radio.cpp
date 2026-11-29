#include "radio.h"

#if USE_RADIO_SIM
    #include "protocolo.h"

    static uint8_t rx_candidate[64];
    static uint8_t rx_candidate_len = 0;
    static uint8_t rx_frame[64];
    static uint8_t rx_frame_len = 0;
    static bool rx_frame_ready = false;

    static void discard_candidate_prefix(uint8_t count) {
        rx_candidate_len -= count;
        memmove(rx_candidate, rx_candidate + count, rx_candidate_len);
    }

    static void process_candidate() {
        while (rx_candidate_len > 0) {
            if (rx_candidate[0] != 0xAA) {
                discard_candidate_prefix(1);
                continue;
            }
            if (rx_candidate_len < 2) return;
            if (rx_candidate[1] != 0x55) {
                discard_candidate_prefix(1);
                continue;
            }
            if (rx_candidate_len < 5) return;

            uint8_t frame_len = rx_candidate[4];
            if (frame_len < 12 || frame_len > sizeof(rx_candidate)) {
                discard_candidate_prefix(1);
                continue;
            }
            if (rx_candidate_len < frame_len) return;

            uint16_t expected_crc =
                ((uint16_t)rx_candidate[frame_len - 2] << 8) | rx_candidate[frame_len - 1];
            uint16_t actual_crc = protocol_calculate_crc(&rx_candidate[2], frame_len - 4);
            if (expected_crc != actual_crc) {
                discard_candidate_prefix(1);
                continue;
            }

            memcpy(rx_frame, rx_candidate, frame_len);
            rx_frame_len = frame_len;
            discard_candidate_prefix(frame_len);
            rx_frame_ready = true;
            return;
        }
    }

    static void poll_serial() {
        while (!rx_frame_ready && Serial.available() > 0) {
            if (rx_candidate_len == sizeof(rx_candidate)) {
                discard_candidate_prefix(1);
            }
            rx_candidate[rx_candidate_len++] = (uint8_t)Serial.read();
            process_candidate();
        }
    }

    bool radio_init() {
        return true;
    }

    bool radio_send(const uint8_t *data, uint16_t length) {
        return Serial.write(data, length) == length;
    }

    bool radio_available() {
        poll_serial();
        return rx_frame_ready;
    }

    uint16_t radio_receive(uint8_t *buffer, uint16_t max_length) {
        if (!rx_frame_ready || buffer == nullptr || max_length < rx_frame_len) return 0;
        memcpy(buffer, rx_frame, rx_frame_len);
        uint8_t received_len = rx_frame_len;
        rx_frame_len = 0;
        rx_frame_ready = false;
        return received_len;
    }

#else
    // ==========================================
    // IMPLEMENTACIÓN 2: RadioLoRa (Hardware Real SX1278 en ESP32)
    // ==========================================
    #include <SPI.h>
    #include <LoRa.h>

    bool radio_init() {
        // Configuración de pines SPI específicos del ESP32 definidos en config.h
        LoRa.setPins(LORA_NSS_PIN, LORA_RST_PIN, LORA_DIO0_PIN);

        // Inicializar el módulo LoRa a la frecuencia unificada (433.175 MHz)
        if (!LoRa.begin((long)LORA_FREQUENCY)) {
            return false;
        }

        // Parámetros de radiofrecuencia obligatorios por especificación
        LoRa.setSignalBandwidth(LORA_BANDWIDTH); // 125 kHz
        LoRa.setSpreadingFactor(LORA_SF);         // SF7
        LoRa.setCodingRate4(LORA_CR);             // Coding Rate 4/5
        LoRa.setSyncWord(LORA_SYNC_WORD);         // 0x12
        LoRa.setTxPower(14);
        LoRa.setPreambleLength(8);
        LoRa.enableCrc();                         // CRC de capa física activado

        // Poner la radio en modo escucha continua
        LoRa.receive();
        return true;
    }

    bool radio_send(const uint8_t *data, uint16_t length) {
        if (!LoRa.beginPacket()) {
            return false;
        }

        LoRa.write(data, length);

        if (!LoRa.endPacket()) {
            return false;
        }

        // Retornar a modo escucha tras la transmisión
        LoRa.receive();
        return true;
    }

    bool radio_available() {
        int packetSize = LoRa.parsePacket();
        return (packetSize > 0);
    }

    uint16_t radio_receive(uint8_t *buffer, uint16_t max_length) {
        uint16_t index = 0;
        
        while (LoRa.available() && index < max_length) {
            buffer[index++] = (uint8_t)LoRa.read();
        }

        return index;
    }

#endif