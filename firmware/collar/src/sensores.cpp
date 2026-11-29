#include "sensores.h"

// Variables de estado interno para el manejo temporizado del buzzer/LED (no bloqueante)
static unsigned long find_me_started_ms = 0;
static unsigned long find_me_duration_ms = 0;
static bool find_me_active = false;

void sensors_init() {
    // Configurar pines de actuadores como salida
    pinMode(BUZZER_PIN, OUTPUT);
    pinMode(LED_STATUS_PIN, OUTPUT);

    // Asegurar que arranquen apagados
    digitalWrite(BUZZER_PIN, LOW);
    digitalWrite(LED_STATUS_PIN, LOW);
}

uint8_t sensors_get_battery_percentage() {
    // Lectura analógica del pin BATTERY_PIN (A0)
    int raw_adc = analogRead(BATTERY_PIN);

    // Conversión orientada a divisor resistivo típico para batería de LiPo / Li-ion o fuente regulada
    // Arduino Nano ADC: 0 a 1023 mapeado a 0V - 5V (o VCC)
    // Supongamos un rango operativo seguro de la entrada analógica entre 614 (~3.0V) y 1023 (~5.0V)
    if (raw_adc <= 200) {
        return 0xFF; // Valor por defecto / desconocido si no hay batería conectada
    }

    // Mapeo lineal aproximado del ADC al porcentaje (0 a 100)
    // Rango típico de prueba: ADC min ~614 (0%), ADC max ~1023 (100%)
    long mapped_pct = map(raw_adc, 614, 1023, 0, 100);
    
    if (mapped_pct < 0) mapped_pct = 0;
    if (mapped_pct > 100) mapped_pct = 100;

    return (uint8_t)mapped_pct;
}

void sensors_trigger_find_me(uint8_t duration_seconds) {
    if (duration_seconds == 0) {
        // Apagado inmediato
        digitalWrite(BUZZER_PIN, LOW);
        digitalWrite(LED_STATUS_PIN, LOW);
        find_me_active = false;
        return;
    }

    // Encender actuadores localmente
    digitalWrite(BUZZER_PIN, HIGH);
    digitalWrite(LED_STATUS_PIN, HIGH);

    // Guardar inicio y duración para una comparación segura ante el wrap de millis().
    find_me_started_ms = millis();
    find_me_duration_ms = (unsigned long)duration_seconds * 1000UL;
    find_me_active = true;
}

void sensors_update() {
    // Verifica de forma no bloqueante si el tiempo del comando FIND_ME ha expirado
    if (find_me_active && millis() - find_me_started_ms >= find_me_duration_ms) {
        digitalWrite(BUZZER_PIN, LOW);
        digitalWrite(LED_STATUS_PIN, LOW);
        find_me_active = false;
    }
}