#include "sensores.h"

// Variables de estado interno para el manejo temporizado no bloqueante
static unsigned long alert_expiration_ms = 0;
static bool alert_active = false;

void sensors_init() {
    // Configurar pines de actuadores locales como salida digital en el ESP32
    pinMode(BUZZER_PIN, OUTPUT);
    pinMode(LED_STATUS_PIN, OUTPUT);

    // Asegurar que arranquen en estado apagado (LOW)
    digitalWrite(BUZZER_PIN, LOW);
    digitalWrite(LED_STATUS_PIN, LOW);
}

void sensors_trigger_alert(uint8_t duration_seconds) {
    if (duration_seconds == 0) {
        // Apagado inmediato de los actuadores
        digitalWrite(BUZZER_PIN, LOW);
        digitalWrite(LED_STATUS_PIN, LOW);
        alert_active = false;
        return;
    }

    // Encender buzzer y LED localmente
    digitalWrite(BUZZER_PIN, HIGH);
    digitalWrite(LED_STATUS_PIN, HIGH);

    // Programar tiempo de expiración usando millis() (no bloqueante)
    alert_expiration_ms = millis() + ((unsigned long)duration_seconds * 1000UL);
    alert_active = true;
}

void sensors_update() {
    // Verifica de forma no bloqueante si el tiempo de la alerta local ha expirado
    if (alert_active && millis() >= alert_expiration_ms) {
        digitalWrite(BUZZER_PIN, LOW);
        digitalWrite(LED_STATUS_PIN, LOW);
        alert_active = false;
    }
}