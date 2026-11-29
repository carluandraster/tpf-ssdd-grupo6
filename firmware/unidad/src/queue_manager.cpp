#include "queue_manager.h"

#define MAX_QUEUE_SIZE 5
#define MAX_RETRIES    3

// Arreglo estático que funciona como buffer circular
static QueuedCommand command_queue[MAX_QUEUE_SIZE];
static uint8_t head = 0;
static uint8_t tail = 0;
static uint8_t count = 0;

void queue_init() {
    head = 0;
    tail = 0;
    count = 0;
    memset(command_queue, 0, sizeof(command_queue));
}

bool queue_is_empty() {
    return (count == 0);
}

bool queue_is_full() {
    return (count >= MAX_QUEUE_SIZE);
}

bool queue_push(uint8_t cmd_id, uint8_t cmd_code, const uint8_t *params, uint8_t param_len) {
    if (queue_is_full()) {
#if !USE_RADIO_SIM
        Serial.println(F("[QUEUE] Error: Cola de comandos llena. Descartando orden."));
#endif
        return false;
    }

    QueuedCommand *item = &command_queue[tail];
    item->cmd_id = cmd_id;
    item->cmd_code = cmd_code;
    item->param_len = (param_len > 8) ? 8 : param_len;
    
    if (item->param_len > 0 && params != nullptr) {
        memcpy(item->params, params, item->param_len);
    }
    
    item->retries = 0;
    item->last_sent_ms = 0;

    // Avanzar puntero de forma circular
    tail = (tail + 1) % MAX_QUEUE_SIZE;
    count++;

#if !USE_RADIO_SIM
    Serial.println(F("[QUEUE] Comando encolado exitosamente."));
#endif
    return true;
}

QueuedCommand* queue_peek() {
    if (queue_is_empty()) {
        return nullptr;
    }
    return &command_queue[head];
}

void queue_pop() {
    if (queue_is_empty()) {
        return;
    }

    // Avanzar puntero de cabeza de forma circular
    head = (head + 1) % MAX_QUEUE_SIZE;
    count--;
}

void queue_handle_retry_or_drop() {
    QueuedCommand *item = queue_peek();
    if (item == nullptr) return;

    item->retries++;
    if (item->retries >= MAX_RETRIES) {
#if !USE_RADIO_SIM
        Serial.println(F("[QUEUE] Comando descartado tras superar el máximo de reintentos sin ACK."));
#endif
        queue_pop(); // Eliminar de la cola por fallo de enlace
    } else {
#if !USE_RADIO_SIM
        Serial.print(F("[QUEUE] Reintentando comando. Intento N°: "));
        Serial.println(item->retries);
#endif
    }
}