#ifndef CONFIG_H
#define CONFIG_H

#include <Arduino.h>

// ==========================================
// 1. IDENTIFICACIÓN Y RED
// ==========================================
#define GROUP_ID            6          // Número de grupo asignado (Grupo 6 - Rodríguez)
#define COLLAR_ID           0x01       // Collar vinculado a esta unidad
#define UNIT_DEVICE_ID      0x0600     // Identificador único de la unidad (ej. Grupo 6, Unidad 0)
#define PROTOCOL_VERSION    0x01       // Versión del protocolo binario común (v1)

// ==========================================
// 2. PARÁMETROS DE RADIO LORA (SX1278 - 433 MHz)
// ==========================================
#define LORA_FREQUENCY      433175000UL // Frecuencia central en Hz (433.175 MHz)
#define LORA_BANDWIDTH      125000     // Ancho de banda: 125 kHz
#define LORA_SF             7          // Spreading Factor: SF7
#define LORA_CR             5          // Coding Rate 4/5 para la librería Arduino LoRa
#define LORA_SYNC_WORD      0x12       // Sync word unificada para aislamiento de red

// Pines de conexión física del módulo LoRa SX1278 al ESP32 (Wemos D1 R32 / ESP32 DevKit)
#define LORA_NSS_PIN        5          // Chip Select (NSS)
#define LORA_RST_PIN        14         // Reset (RST)
#define LORA_DIO0_PIN       2          // Digital Interrupt 0 (DIO0)

// Configuración del Modo de Radio para la Unidad
// (true = Simulación por Puerto Serie UART / Serial2 en ESP32; false = Módulo LoRa físico por SPI)
#ifndef USE_RADIO_SIM
#define USE_RADIO_SIM       true
#endif

// ==========================================
// 3. PERIFÉRICOS Y ACTUADORES LOCALES (Unidad)
// ==========================================
#define LED_STATUS_PIN      13         // Pin de estado separado de DIO0 de LoRa
#define BUZZER_PIN          4          // Pin digital para el zumbador (buzzer) de alertas locales

// ==========================================
// 4. CONFIGURACIÓN BLUETOOTH BLE (Ovenbird v1)
// ==========================================
#define BLE_DEVICE_NAME     "Ovenbird-Unit-G6"  // Nombre visible del dispositivo BLE
#define BLE_PRODUCT_ID      "ob.lora.unit"      // ID de producto estandarizado por la plataforma

// ==========================================
// 5. TEMPORIZACIONES Y UMBRALES
// ==========================================
// Criterio de pérdida de enlace (collar_offline):
// Si pasan más de 60 segundos sin recibir tramas válidas, se marca como offline.
#define COLLAR_OFFLINE_TIMEOUT_MS  60000UL 

#endif // CONFIG_H