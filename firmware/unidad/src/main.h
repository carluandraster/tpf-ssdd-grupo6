#ifndef MAIN_H
#define MAIN_H

#include <Arduino.h>
#include "config.h"
#include "radio.h"
#include "protocolo.h"
#include "ble_service.h"
#include "queue_manager.h"
#include "sensores.h"

// Inicializa todos los subsistemas de la unidad ESP32
void setup();

// Ciclo principal de orquestación entre LoRa, BLE, Cola de Comandos y Sensores
void loop();

#endif // MAIN_H