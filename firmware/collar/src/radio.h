#ifndef RADIO_H
#define RADIO_H

#include <Arduino.h>
#include "config.h"

// ==========================================
// CAPA DE ABSTRACCIÓN DE RADIO (HAL)
// ==========================================

// USE_RADIO_SIM usa el puerto serie USB como enlace binario a RadioSim.
// PlatformIO puede sobrescribirlo con -DUSE_RADIO_SIM=0 para LoRa.
#ifndef USE_RADIO_SIM
#define USE_RADIO_SIM true 
#endif

// Inicializa el sistema de radio (ya sea LoRa real o el puerto Serial para simulación)
bool radio_init();

// Envía un buffer de bytes crudos a través del medio de radio seleccionado
bool radio_send(const uint8_t *data, uint16_t length);

// Comprueba si hay bytes o tramas disponibles para ser leídas en el buffer de recepción
bool radio_available();

// Lee los bytes entrantes y los almacena en el buffer de salida. Devuelve el largo de la trama leída.
uint16_t radio_receive(uint8_t *buffer, uint16_t max_length);

#endif // RADIO_H