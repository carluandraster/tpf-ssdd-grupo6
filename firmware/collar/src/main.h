#ifndef MAIN_H
#define MAIN_H

#include <Arduino.h>
#include "config.h"
#include "gps.h"
#include "radio.h"
#include "protocolo.h"
#include "sensores.h"

// Inicialización de la máquina de estados y periféricos
void setup();

// Ciclo principal de ejecución (máquina de estados, tiempos y comandos)
void loop();

#endif // MAIN_H