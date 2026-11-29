#ifndef SENSORS_H
#define SENSORS_H

#include <Arduino.h>
#include "config.h"

// Inicializa los pines de sensores y actuadores (ADC, Buzzer, LED)
void sensors_init();

// Mide el nivel de batería y devuelve un porcentaje entre 0 y 100% (o 0xFF si es desconocido)
uint8_t sensors_get_battery_percentage();

// Activa el buzzer y/o LED local durante N segundos (Comando FIND_ME)
void sensors_trigger_find_me(uint8_t duration_seconds);

// Debe llamarse constantemente en el loop() principal para gestionar el apagado automático del buzzer/LED
void sensors_update();

#endif // SENSORS_H