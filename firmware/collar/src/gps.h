#ifndef GPS_H
#define GPS_H

#include <Arduino.h>
#include <SoftwareSerial.h>
#include <TinyGPSPlus.h>
#include "config.h"

// Inicializa el puerto serie virtual y el módulo GPS
void gps_init();

// Debe llamarse constantemente en el loop() para procesar las tramas NMEA entrantes
void gps_update();

// Devuelve true si el GPS cuenta con una posición válida reciente
bool gps_has_fix();

// Obtiene la latitud en grados decimales
double gps_get_latitude();

// Obtiene la longitud en grados decimales
double gps_get_longitude();

// Devuelve el tipo de fix: 0 = Sin fix, 2 = Fix 2D, 3 = Fix 3D
uint8_t gps_get_fix_type();

// Devuelve el HDOP (precisión horizontal multiplicada por 100)
uint16_t gps_get_hdop();

// Devuelve la antigüedad (edad) del último fix válido en segundos
uint16_t gps_get_age_seconds();

#endif // GPS_H