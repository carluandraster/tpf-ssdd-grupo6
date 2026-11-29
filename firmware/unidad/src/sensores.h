#ifndef SENSORS_H
#define SENSORS_H

#include <Arduino.h>
#include "config.h"

// Inicializa los pines de actuadores locales de la unidad (Buzzer y LED de estado)
void sensors_init();

// Activa el buzzer y/o el LED local durante N segundos (ej. ante una orden de búsqueda o alerta)
void sensors_trigger_alert(uint8_t duration_seconds);

// Debe llamarse constantemente en el loop() principal para gestionar el apagado automático no bloqueante
void sensors_update();

#endif // SENSORS_H