#ifndef CONFIG_H
#define CONFIG_H

#include <Arduino.h>

// ==========================================
// 1. IDENTIFICACIÓN DE DISPOSITIVO Y GRUPO
// ==========================================
#define GROUP_ID        6       // Grupo 6 (Variante: Compartir mascota y roles)
#define COLLAR_ID       1       // Número de collar asignado en el grupo
#define PROTOCOL_VERSION 1      // Versión actual del protocolo binario

// ==========================================
// 2. PARÁMETROS DE RADIO (LoRa / RadioSim)
// ==========================================
// Frecuencia estándar acordada por los grupos (433.175 MHz)
#define LORA_FREQUENCY  433175000.0 
#define LORA_BANDWIDTH  125E3   // Ancho de banda: 125 kHz
#define LORA_SF         7       // Spreading Factor 7
#define LORA_CR         5       // Coding Rate 4/5 (representado como 5)
#define LORA_SYNC_WORD  0x12    // Sync Word predeterminado

// ==========================================
// 3. DEFINICIÓN DE PINES (Hardware Arduino Nano)
// ==========================================
// Pines para el bus SPI del módulo LoRa (SX1278 Ra-01)
#define LORA_NSS_PIN    10
#define LORA_RST_PIN    9
#define LORA_DIO0_PIN   2

// Pines para el Módulo GPS (u-blox NEO-6M) usando SoftwareSerial
#define GPS_RX_PIN      4       // Conectado al TX del GPS
#define GPS_TX_PIN      3       // Conectado al RX del GPS (opcional)
#define GPS_BAUDRATE    9600

// Pines para Actuadores Locales (Avisos)
#define BUZZER_PIN      5
#define LED_STATUS_PIN  6

// Pin analógico para lectura de batería del collar
#define BATTERY_PIN     A0

// ==========================================
// 4. CONFIGURACIÓN DE TIEMPOS Y COMPORTAMIENTO
// ==========================================
#define DEFAULT_REPORT_INTERVAL_S 15    // Intervalo de reporte normal en segundos
#define RECEPTION_WINDOW_MS       500   // Ventana de escucha post-telemetría (500 ms)

#endif // CONFIG_H