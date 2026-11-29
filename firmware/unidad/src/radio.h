#ifndef RADIO_H
#define RADIO_H

#include <Arduino.h>
#include "config.h"

// ==========================================
// CAPA DE ABSTRACCIÓN DE RADIO (UNIDAD)
// ==========================================

// Inicializa el sistema de radio de la unidad (Puerto Serie para simulación o SPI para LoRa real)
bool radio_init();

// Envía un buffer de bytes crudos a través del medio de radio seleccionado hacia el collar
bool radio_send(const uint8_t *data, uint16_t length);

// Comprueba si hay tramas o bytes disponibles para ser leídos desde la radio
bool radio_available();

// Lee los bytes entrantes y los almacena en el buffer. Devuelve el largo de la trama leída.
uint16_t radio_receive(uint8_t *buffer, uint16_t max_length);

#endif // RADIO_H