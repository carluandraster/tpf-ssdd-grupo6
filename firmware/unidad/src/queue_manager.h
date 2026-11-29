#ifndef QUEUE_MANAGER_H
#define QUEUE_MANAGER_H

#include <Arduino.h>
#include "config.h"

// Estructura que representa un comando en la cola de salida hacia el collar
typedef struct {
    uint8_t cmd_id;
    uint8_t cmd_code;
    uint8_t params[8];
    uint8_t param_len;
    uint8_t retries;      // Contador de reintentos en caso de no recibir ACK
    unsigned long last_sent_ms; // Control de tiempo para reenvíos
} QueuedCommand;

// ==========================================
// GESTOR DE COLA DE COMANDOS (FIFO)
// ==========================================

// Inicializa la cola de comandos
void queue_init();

// Devuelve true si la cola está vacía
bool queue_is_empty();

// Devuelve true si la cola está llena
bool queue_is_full();

// Agrega un nuevo comando a la cola de salida (FIFO)
bool queue_push(uint8_t cmd_id, uint8_t cmd_code, const uint8_t *params, uint8_t param_len);

// Obtiene una referencia al siguiente comando a procesar (sin sacarlo de la cola)
QueuedCommand* queue_peek();

// Extrae y elimina el comando actual de la cola
void queue_pop();

// Incrementa el contador de reintentos del comando actual o lo elimina si supera el máximo
void queue_handle_retry_or_drop();

#endif // QUEUE_MANAGER_H