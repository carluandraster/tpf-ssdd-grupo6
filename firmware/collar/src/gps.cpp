#include "gps.h"

// Instancia global de la librería TinyGPS++
static TinyGPSPlus tinyGPS;

// Puerto serie por software para escuchar al GPS (pines definidos en config.h)
static SoftwareSerial gpsSerial(GPS_RX_PIN, GPS_TX_PIN);

void gps_init() {
    gpsSerial.begin(GPS_BAUDRATE);
}

void gps_update() {
    // Lee byte a byte todo lo que llega del GPS y lo alimenta al parser NMEA
    while (gpsSerial.available() > 0) {
        char c = gpsSerial.read();
        tinyGPS.encode(c);
    }
}

bool gps_has_fix() {
    // Verifica si la ubicación es válida y si los datos no tienen demasiada antigüedad (> 5 segundos)
    return tinyGPS.location.isValid() && (tinyGPS.location.age() < 5000);
}

double gps_get_latitude() {
    if (gps_has_fix()) {
        return tinyGPS.location.lat();
    }
    return 0.0;
}

double gps_get_longitude() {
    if (gps_has_fix()) {
        return tinyGPS.location.lng();
    }
    return 0.0;
}

uint8_t gps_get_fix_type() {
    if (!gps_has_fix()) {
        return 0; // Sin fix
    }
    
    // Heurística basada en la cantidad de satélites visibles para estimar 2D o 3D
    if (tinyGPS.satellites.isValid()) {
        uint32_t sats = tinyGPS.satellites.value();
        if (sats >= 4) {
            return 3; // 3D Fix
        } else if (sats >= 3) {
            return 2; // 2D Fix
        }
    }
    return 2; // Por defecto si hay posición válida
}

uint16_t gps_get_hdop() {
    if (tinyGPS.hdop.isValid()) {
        // TinyGPS++ entrega el HDOP en formato flotante (ej: 1.2), lo multiplicamos por 100 
        // para adaptarlo al estándar entero de precisión requerido.
        return (uint16_t)(tinyGPS.hdop.hdop() * 100.0);
    }
    return 0xFFFF; // Valor por defecto si es desconocido
}

uint16_t gps_get_age_seconds() {
    if (tinyGPS.location.isValid()) {
        // Convierte los milisegundos de antigüedad de TinyGPS++ a segundos
        return (uint16_t)(tinyGPS.location.age() / 1000);
    }
    return 0;
}