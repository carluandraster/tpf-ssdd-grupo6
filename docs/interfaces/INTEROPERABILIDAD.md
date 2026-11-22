> [!WARNING]
> **DOCUMENTO DEPRECADO.** No utilizar como especificación ni referencia para implementación.
> El único documento de interfaces vigente en esta carpeta es [`ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md`](./ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) (acuerdo completo consensuado entre grupos; recordar que nosotros somos el **Grupo 6**, variante `sharing-roles`).

# 📡 Protocolo de Interoperabilidad de Tramas de Radio (LoRa / RadioSim)
**Proyecto:** TP Final — Sistema IoT de Seguimiento de Mascotas  
**Grupo Proponente:** Grupo 7 (Frickmann — Variante "Mascota perdida")  
**Alcance:** Comunicación entre Collar (Arduino Nano v3) y Unidad de Usuario (ESP32)

---

## 🎯 1. Objetivo y Regla de Oro de Interoperabilidad

La Sección 4 de la consigna exige **intercambiabilidad completa**:
> *Cualquier collar de cualquier grupo debe funcionar con la unidad de cualquier otro grupo, sin que las funciones de una variante rompan a los demás.*

Para lograr esto con datos heterogéneos entre los 8 grupos, implementamos el patrón de arquitectura:
**Base Común Fija + Extensión de Variante con Longitud Dinámica**.

* **Lo que todos leen obligatoriamente:** Identificador del collar, Latitud, Longitud y Batería.
* **Lo que es específico de cada grupo:** Se empaqueta en un bloque adicional identificado por `ID_VARIANTE` y `LONGITUD`. Si una Unidad recibe datos de una variante que no conoce, **los saltea automáticamente sin romper el parseo**.

---

## 📻 2. Parámetros Físicos de LoRa (433 MHz)
Todos los grupos deben configurar su módulo LoRa SX1278 (o su simulación en serie `RadioSim`) con estos mismos parámetros:

| Parámetro | Valor fijado | Justificación |
| :--- | :--- | :--- |
| **Frecuencia Central** | **`433.175 MHz`** | Canal ISM estándar libre de colisiones. |
| **Ancho de Banda (BW)** | **`125 kHz`** | Estándar recomendado para SX1278. |
| **Spreading Factor (SF)**| **`SF7`** | Tiempo en el aire mínimo (~40 ms), ahorra batería. |
| **Coding Rate (CR)** | **`4/5`** | Corrección de errores liviana. |
| **Sync Word** | **`0x12`** | Obligatorio: si difiere, los módulos no se escuchan. |
| **Potencia (Tx Power)** | **`14 dBm`** | Potencia intermedia segura sin saturar receptores. |

---

## 📦 3. Especificación de las Tramas

Orden de bytes: **Big-Endian** (Network Byte Order).

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        ESTRUCTURA GENERAL DEL PAQUETE                                  │
├────────────┬──────────────┬───────────┬───────────────────────────────┬────────────────┤
│   HEADER   │ TIPO MENSAJE │ DEVICE ID │            PAYLOAD            │    CHECKSUM    │
│  2 bytes   │    1 byte    │  2 bytes  │           (Variable)          │     1 byte     │
└────────────┴──────────────┴───────────┴───────────────────────────────┴────────────────┘
```

---

### TRAMA 1: Telemetría (Collar ➔ Unidad de Usuario)
* **Tipo de Mensaje:** `0x01`
* **Longitud mínima:** 16 bytes (Base sin datos extra)
* **Cadencia:** 60 s en operación normal / 5 s en modo búsqueda intensivo.

| Byte Offset | Campo | Tipo de Dato | Tamaño | Ejemplo | Descripción |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **0 - 1** | **Header** | `uint8_t[2]` | 2 B | `0xAA 0x55` | Sincronismo de inicio de paquete. |
| **2** | **Tipo** | `uint8_t` | 1 B | `0x01` | Identifica telemetría de subida (*Uplink*). |
| **3 - 4** | **Device ID** | `uint16_t` | 2 B | `0x03E9` (1001) | Identificador único del collar. |
| **5 - 8** | **Latitud** | `int32_t` | 4 B | `-34603722` | Coordenada con signo ($\text{grados} \times 10^6$). |
| **9 - 12** | **Longitud** | `int32_t` | 4 B | `-58381592` | Coordenada con signo ($\text{grados} \times 10^6$). |
| **13** | **Batería** | `uint8_t` | 1 B | `0x5A` (90%) | Rango de 0 a 100%. |
| **14** | **Secuencia** | `uint8_t` | 1 B | `0x14` (20) | Contador incremental anti-duplicados. |
| **15** | **ID Variante** | `uint8_t` | 1 B | `0x07` (Frickmann)| Identifica al grupo emisor (Ver Sección 4). |
| **16** | **Longitud Extra (N)**| `uint8_t` | 1 B | `0x02` (2 bytes) | Cantidad de bytes adicionales que siguen. |
| **17 a 17+N-1**| **Datos de Variante**| `uint8_t[N]` | $N$ B | `0x01 0x05` | Bytes específicos de la variante. |
| **17+N** | **Checksum** | `uint8_t` | 1 B | `0x4C` | XOR de los bytes 2 hasta el último de datos. |

---

### TRAMA 2: Comando (Unidad ➔ Collar)
* **Tipo de Mensaje:** `0x02`
* **Longitud:** 7 bytes + Parámetros
* **Disparo:** Bajo demanda desde la app o el backend.

| Byte Offset | Campo | Tipo de Dato | Tamaño | Ejemplo | Descripción |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **0 - 1** | **Header** | `uint8_t[2]` | 2 B | `0xAA 0x55` | Sincronismo. |
| **2** | **Tipo** | `uint8_t` | 1 B | `0x02` | Identifica comando de bajada (*Downlink*). |
| **3 - 4** | **Device ID Destino**| `uint16_t` | 2 B | `0x03E9` (1001) | Collar que debe procesar la orden. |
| **5** | **Código Comando** | `uint8_t` | 1 B | `0x71` | Acción a realizar (Ver Sección 4: 0x71 = Frickmann). |
| **6** | **Longitud Parámetro (P)**| `uint8_t` | 1 B | `0x01` (1 byte) | Tamaño de los argumentos del comando. |
| **7 a 7+P-1**| **Parámetros** | `uint8_t[P]` | $P$ B | `0x01` (Activar) | Datos de configuración del comando. |
| **7+P** | **Checksum** | `uint8_t` | 1 B | `0x88` | XOR desde el byte 2 hasta el último parámetro. |

---

### TRAMA 3: Confirmación / ACK (Collar ➔ Unidad)
* **Tipo de Mensaje:** `0x03`
* **Longitud fija:** 8 bytes
* **Disparo:** El collar responde inmediatamente tras recibir un comando.

| Byte Offset | Campo | Tipo de Dato | Tamaño | Ejemplo | Descripción |
| :---: | :--- | :--- | :---: | :--- | :--- |
| **0 - 1** | **Header** | `uint8_t[2]` | 2 B | `0xAA 0x55` | Sincronismo. |
| **2** | **Tipo** | `uint8_t` | 1 B | `0x03` | Identifica paquete de confirmación. |
| **3 - 4** | **Device ID** | `uint16_t` | 2 B | `0x03E9` (1001) | Collar que confirma. |
| **5** | **Comando Confirmado**| `uint8_t` | 1 B | `0x71` | El comando que se ejecutó. |
| **6** | **Resultado** | `uint8_t` | 1 B | `0x00` (OK) | `0x00` = Éxito, `0xFF` = Error. |
| **7** | **Checksum** | `uint8_t` | 1 B | `0x9D` | XOR acumulativo bytes 2 a 6. |

---

## 🏷️ 4. Mapa de Códigos por Variante (Los 8 Grupos)

### A. Identificadores de Variante en Telemetría (`ID Variante` - Byte 15):
| ID | Grupo | Nombre Variante | Datos Extra que envía en la trama |
| :---: | :--- | :--- | :--- |
| `0x00` | — | **Telemetría Base Universal** | `N = 0` (Sin datos extra). |
| `0x01` | Grupo 1 | **Ahorro de energía (Valotta)** | `N = 3`: Modo energía (1B) + Horas estimadas (2B). |
| `0x02` | Grupo 2 | **Calidad de GPS (La Grasta)** | `N = 2`: Satélites visibles (1B) + HDOP $\times 10$ (1B). |
| `0x03` | Grupo 3 | **Pérdida de enlace (Agurto)** | `N = 2`: Flag en zona (1B) + RSSI del enlace (1B con signo). |
| `0x04` | Grupo 4 | **Buscar y guiar (Verdi)** | `N = 1`: Estado del buzzer/LED local (1B). |
| `0x05` | Grupo 5 | **Historial y recorridos (Rios)**| `N = 2`: Velocidad actual en km/h $\times 10$ (2B). |
| `0x06` | Grupo 6 | **Compartir mascota (Rodriguez)**| `N = 0` (Manejo a nivel backend/roles). |
| `0x07` | Grupo 7 | **Mascota perdida (Frickmann)** | `N = 2`: Estado pérdida (1B: `0x01`/`0x00`) + Intervalo actual (1B: seg). |
| `0x08` | Grupo 8 | **Notificaciones (Dario Mayor)**| `N = 1`: Código de evento de alarma (1B). |

---

### B. Códigos de Comando (`CMD CODE` - Byte 5):
Para evitar colisiones entre grupos y mantener todo ordenado, los comandos se dividen en **Comunes** y **Específicos por Grupo (usando el número de grupo en la decena)**:

#### 1. Comandos Comunes Obligatorios (`0x01` - `0x0F`):
* `0x01` ➔ **`SET_INTERVAL`**: Cambiar intervalo de reporte regular.  
  *Parámetro (1 byte):* Segundos entre envíos (ej. `0x1E` = 30s, `0x3C` = 60s).
* `0x02` ➔ **`TRIGGER_BUZZER`**: Hacer sonar aviso sonoro local de prueba.  
  *Parámetro (2 bytes):* Duración en milisegundos (ej. `0x07D0` = 2000 ms).

#### 2. Comandos Específicos por Grupo (Prefijo con N° de Grupo):
* `0x10` - `0x1F` ➔ **Grupo 1 (Valotta - Ahorro de energía)**:
  * `0x11`: `SET_POWER_MODE` (Parámetro: `0x01` ahorro, `0x00` normal).
* `0x40` - `0x4F` ➔ **Grupo 4 (Verdi - Buscar y guiar)**:
  * `0x41`: `START_GUIDED_AUDIO` (Guía sonora continua).
* `0x70` - `0x7F` ➔ **Grupo 7 (Frickmann - Mascota perdida)**:
  * **`0x71`** ➔ **`SET_LOST_MODE`**:
    * **Parámetro `0x01` (ACTIVAR BÚSQUEDA):** El collar activa la bandera de pérdida, **cambia su timer interno a 5 segundos de forma autónoma** y activa un pitido de confirmación en el buzzer.
    * **Parámetro `0x00` (DESACTIVAR / ENCONTRADA):** El collar apaga la bandera de pérdida y **restablece su timer interno a 60 segundos** para ahorrar batería.
    * *(Nota de diseño: No se requieren comandos separados; una sola orden `0x71` gestiona el estado y el intervalo).*

---

## 🔬 5. Ejemplos Prácticos en Hexadecimal

### Ejemplo 1: Grupo 7 (Frickmann) — Mascota Perdida Activa
Collar `1001`, Lat `-34.603722`, Lon `-58.381592`, Bat `90%`, Secuencia `20`, Modo Perdido Activado (`0x01`), Intervalo `5 segundos` (`0x05`):
```text
AA 55 | 01 | 03 E9 | FD F3 B6 66 | FC 84 CE E8 | 5A | 14 | 07 | 02 | 01 05 | 4C
Header Tipo    ID        Latitud        Longitud   Bat  Seq  Var  Len   Datos    CHK
                                                                     (Lost + 5s)
```

### Ejemplo 2: Grupo 2 (La Grasta) — Calidad GPS
Collar `1002`, 8 satélites (`0x08`), HDOP de 1.2 (`0x0C`):
```text
AA 55 | 01 | 03 EA | FD F3 B6 66 | FC 84 CE E8 | 60 | 05 | 02 | 02 | 08 0C | 1A
Header Tipo    ID        Latitud        Longitud   Bat  Seq  Var  Len   Datos    CHK
                                                                     (8 sats, 1.2)
```

### Ejemplo 3: Envío Estándar Universal (Sin datos extra)
Collar `1003`, sin datos adicionales (`Len = 0`):
```text
AA 55 | 01 | 03 EB | FD F3 B6 66 | FC 84 CE E8 | 64 | 01 | 00 | 00 | 28
Header Tipo    ID        Latitud        Longitud   Bat  Seq  Var  Len  CHK
```

### Ejemplo 4: Órdenes de Modo Perdido (Unidad ➔ Collar - Frickmann)
* **Activar búsqueda intensiva:** La unidad envía comando `0x71` con parámetro `0x01`:
  ```text
  AA 55 | 02 | 03 E9 | 71 | 01 | 01 | 88
  Header Tipo    ID    Cmd  Len  Activar CHK
  ```
* **Desactivar búsqueda (Mascota encontrada):** La unidad envía comando `0x71` con parámetro `0x00`:
  ```text
  AA 55 | 02 | 03 E9 | 71 | 01 | 00 | 89
  Header Tipo    ID    Cmd  Len Desactivar CHK
  ```

---

## 💻 6. Guía de Implementación Genérica para Todos los Grupos

Esta sección muestra el código de referencia en C/C++ que **cualquier grupo** puede utilizar directamente en su proyecto. Está dividido en dos partes: el **Collar (Arduino Nano)** y la **Unidad de Usuario (ESP32)**.

---

### 6.1 En el Collar (Arduino Nano)

El collar cumple dos funciones: **enviar su telemetría periódica** y **escuchar comandos de la unidad**.

#### A. Función genérica para enviar Telemetría (Collar ➔ Unidad)
Cualquier grupo completa los datos obligatorios y, si su variante lo requiere, añade sus datos extra al final:

```cpp
void enviarTelemetria(uint16_t miDeviceId, float latitud, float longitud, uint8_t bateria, uint8_t secuencia) {
    uint8_t paquete[32]; // Buffer para armar la trama
    size_t idx = 0;

    // 1. Encabezado común obligatorio (15 bytes)
    paquete[idx++] = 0xAA; // Header byte 1
    paquete[idx++] = 0x55; // Header byte 2
    paquete[idx++] = 0x01; // Tipo 0x01: Telemetría

    // ID del collar (2 bytes)
    paquete[idx++] = (miDeviceId >> 8) & 0xFF;
    paquete[idx++] = miDeviceId & 0xFF;

    // Latitud multiplicada por 10^6 (4 bytes con signo)
    int32_t lat_scaled = (int32_t)(latitud * 1000000.0f);
    paquete[idx++] = (lat_scaled >> 24) & 0xFF;
    paquete[idx++] = (lat_scaled >> 16) & 0xFF;
    paquete[idx++] = (lat_scaled >> 8) & 0xFF;
    paquete[idx++] = lat_scaled & 0xFF;

    // Longitud multiplicada por 10^6 (4 bytes con signo)
    int32_t lon_scaled = (int32_t)(longitud * 1000000.0f);
    paquete[idx++] = (lon_scaled >> 24) & 0xFF;
    paquete[idx++] = (lon_scaled >> 16) & 0xFF;
    paquete[idx++] = (lon_scaled >> 8) & 0xFF;
    paquete[idx++] = lon_scaled & 0xFF;

    paquete[idx++] = bateria;   // Batería (0-100%)
    paquete[idx++] = secuencia; // Contador incremental

    // 2. Sección de Variante (Cada grupo define su ID y sus bytes extra)
    // Ejemplo para Grupo 7 (Frickmann): ID = 0x07, Longitud = 2 bytes
    uint8_t MI_VARIANTE_ID = 0x07; 
    uint8_t EXTRA_LEN      = 2;
    paquete[idx++] = MI_VARIANTE_ID;
    paquete[idx++] = EXTRA_LEN;

    // Si tu grupo no envía datos extra, ponés: MI_VARIANTE_ID = 0x00 y EXTRA_LEN = 0
    paquete[idx++] = estadoPerdido ? 0x01 : 0x00; // Byte extra 1
    paquete[idx++] = intervaloActualSegundos;     // Byte extra 2

    // 3. Cálculo de Checksum XOR acumulativo (desde byte 2 hasta el último dato)
    uint8_t chk = 0;
    for (size_t i = 2; i < idx; i++) {
        chk ^= paquete[i];
    }
    paquete[idx++] = chk;

    // 4. Enviar paquete por la radio LoRa (o puerto serie en simulación)
    RadioLoRa.send(paquete, idx);
}
```

#### B. Función genérica para recibir Comandos (Unidad ➔ Collar)
El collar recibe la orden, comprueba que sea para él y ejecuta la acción correspondiente:

```cpp
void procesarComandoRecibido(const uint8_t* buf, size_t len, uint16_t miDeviceId) {
    // 1. Validar tamaño mínimo (7 bytes) y cabecera
    if (len < 7) return;
    if (buf[0] != 0xAA || buf[1] != 0x55 || buf[2] != 0x02) return;

    // 2. Verificar si el comando está dirigido a este collar (o a todos: 0xFFFF)
    uint16_t destinoId = ((uint16_t)buf[3] << 8) | buf[4];
    if (destinoId != miDeviceId && destinoId != 0xFFFF) return;

    uint8_t cmdCode  = buf[5]; // Qué orden ejecutar
    uint8_t paramLen = buf[6]; // Longitud de los argumentos
    const uint8_t* params = &buf[7];

    // 3. Ejecutar la acción según el comando
    switch (cmdCode) {
        // --- Comandos Comunes Obligatorios (Todos los grupos) ---
        case 0x01: // SET_INTERVAL
            if (paramLen >= 1) {
                intervaloReporte = params[0]; // Actualiza el intervalo regular
            }
            break;

        case 0x02: // TRIGGER_BUZZER
            hacerSonarBuzzer();
            break;

        // --- Comando Específico de tu Variante ---
        case 0x71: // SET_LOST_MODE (Grupo 7 - Frickmann)
            if (params[0] == 0x01) {
                activarModoPerdida();   // Acelera reporte a 5s y activa alarma
            } else {
                desactivarModoPerdida(); // Restaura reporte a 60s
            }
            break;
            
        // Si llega un comando de otro grupo que este collar desconoce, no hace nada:
        default:
            break;
    }
}
```

---

### 6.2 En la Unidad del Usuario (ESP32)

La unidad recibe telemetría de cualquier collar, extrae el GPS universal sin romperse y expone los datos a la app móvil.

#### A. Función genérica para procesar Telemetría de cualquier Grupo (Collar ➔ Unidad)
Garantiza interoperabilidad completa: lee siempre la base universal y solo inspecciona los datos extra si corresponden a su propia variante.

```cpp
void onLoRaPacketReceived(const uint8_t* buf, size_t len) {
    // 1. Verificación básica de tamaño mínimo (16 bytes) y firma de sincronismo
    if (len < 16) return;
    if (buf[0] != 0xAA || buf[1] != 0x55 || buf[2] != 0x01) return;

    // 2. Extracción de datos universales obligatorios (Comunes a todos los grupos)
    uint16_t deviceId = ((uint16_t)buf[3] << 8) | buf[4];
    
    // Reconstrucción de coordenadas enteras multiplicadas por 10^6
    int32_t lat_raw = ((int32_t)buf[5] << 24) | ((int32_t)buf[6] << 16) | ((int32_t)buf[7] << 8) | buf[8];
    int32_t lon_raw = ((int32_t)buf[9] << 24) | ((int32_t)buf[10] << 16) | ((int32_t)buf[11] << 8) | buf[12];
    float lat = lat_raw / 1000000.0f;
    float lon = lon_raw / 1000000.0f;

    uint8_t bateria   = buf[13];
    uint8_t secuencia = buf[14];

    // 3. Inspección segura de la variante
    uint8_t variantId = buf[15]; // Identifica qué grupo envió los datos extra
    uint8_t extraLen  = buf[16]; // Cantidad de bytes adicionales
    
    // Si el paquete trae datos específicos de nuestra variante (ej. Grupo 7), los leemos:
    if (variantId == 0x07 && extraLen >= 2) {
        bool isLost = (buf[17] == 0x01);
        uint8_t interval = buf[18];
        gestionarModoPerdida(deviceId, isLost, interval);
    }
    // Si variantId es de otro grupo (ej. 0x02 de Calidad GPS), simplemente se saltea
    // y el código NO FALLA. Las coordenadas y batería ya se obtuvieron con éxito.

    // 4. Enviar los datos base (lat, lon, batería) a la app móvil por Bluetooth BLE
    // para que la app los suba por HTTPS a Ovenbird IoT Cloud:
    actualizarOvenbirdBLE(deviceId, lat, lon, bateria);
}
```

#### B. Función genérica para enviar Comandos hacia el Collar (Unidad ➔ Collar)
Dispara una orden hacia el collar por radio LoRa bajo demanda del usuario:

```cpp
void enviarComandoAlCollar(uint16_t collarId, uint8_t cmdCode, const uint8_t* params, uint8_t paramLen) {
    uint8_t paquete[16];
    size_t idx = 0;

    paquete[idx++] = 0xAA; // Header 1
    paquete[idx++] = 0x55; // Header 2
    paquete[idx++] = 0x02; // Tipo 0x02: Comando

    // ID del collar destino (2 bytes)
    paquete[idx++] = (collarId >> 8) & 0xFF;
    paquete[idx++] = collarId & 0xFF;

    paquete[idx++] = cmdCode;  // Código de orden (ej. 0x01 intervalo, 0x71 modo perdido)
    paquete[idx++] = paramLen; // Longitud del parámetro

    for (uint8_t i = 0; i < paramLen; i++) {
        paquete[idx++] = params[i];
    }

    // Checksum XOR
    uint8_t chk = 0;
    for (size_t i = 2; i < idx; i++) {
        chk ^= paquete[i];
    }
    paquete[idx++] = chk;

    // Transmitir orden por LoRa
    RadioLoRa.send(paquete, idx);
}
```

---

## 🛡️ 7. Justificación para Defender el Acuerdo ante los Docentes

### 7.1 ¿Por qué procesar el GPS en el collar y NO transmitir la sentencia NMEA entera por LoRa?
La consigna menciona que el collar utiliza un chip **u-blox NEO-6M** y genera **sentencias NMEA** (como `$GPRMC` o `$GPGGA`), pero aclara expresamente: *"el collar genera sentencias NMEA a partir de una ruta pregrabada y **las procesa con la misma librería que usaría con el módulo real**"*.

Si alguien en la reunión propone *"mandemos la frase NMEA directa por la radio y que la parsee la unidad ESP32"*, los argumentos técnicos para descartarlo son contundentes:

1. **Explosión del Tiempo en el Aire (*Time on Air* - ToA) y consumo de batería:**
   * Una sentencia NMEA cruda promedio mide entre **70 y 85 bytes** de texto ASCII.
   * Transmitir 80 bytes por LoRa (SF7/125kHz) toma alrededor de **~170 ms**, mientras que nuestra trama binaria empaquetada de 16 bytes toma solo **~40 ms**.
   * Transmitir NMEA crudo cuadruplica (x4) el consumo de batería del collar y la ocupación del canal de radio, violando el requisito no funcional de **Eficiencia** de la Sección 4 de la consigna.
2. **Incompatibilidad con los datos propios de IoT (Batería, IDs y Variantes):**
   * El estándar NMEA es exclusivo de navegación satelital (latitud, longitud, velocidad, hora). **No tiene campos para nivel de batería (0-100%), Device ID del collar, contador de secuencia ni los códigos de variante** (como el modo perdido o bajo consumo).
   * Intentar inventar campos propios dentro de una sentencia NMEA rompe el estándar internacional y complica el parseo.
3. **División de responsabilidades en la arquitectura:**
   * La responsabilidad del collar como nodo sensor es adquirir las lecturas del hardware (mediante la librería `TinyGPS++`), validar que el fix de posición sea correcto y generar la telemetría compacta.
   * La unidad de usuario (ESP32) debe concentrarse en la capa de enlace y su puente BLE hacia la app móvil de Ovenbird, sin tener que gastar ciclos de CPU en parsear strings de texto crudo de sensores que no posee.

---

### 7.2 Ventajas de la Trama Binaria Compacta Propuesta:
1. **Eficiencia en LoRa (Cumplimiento de la Sección 4):**
   * El paquete mide apenas entre **16 y 20 bytes**, reduciendo al mínimo la probabilidad de colisiones de paquetes en el canal de 433 MHz.
2. **Protección de Memoria del Arduino Nano (2 KB RAM):**
   * No utiliza asignación dinámica de memoria (`malloc`, `String` o `ArduinoJson`), eliminando el riesgo de fragmentación de *heap* o reinicios inesperados (*stack overflow*).
3. **Principio Abierto / Cerrado (Open/Closed):**
   * La estructura base está cerrada y protegida (garantiza la interoperabilidad), mientras que el bloque de variantes está abierto para que cada grupo envíe sus métricas sin necesidad de coordinar cambios en el código ajeno.
4. **Independencia de la Arquitectura de Microprocesador:**
   * Utilizar enteros multiplicados por $10^6$ para las coordenadas evita los desajustes de representación de punto flotante (*IEEE 754*) entre el microcontrolador de 8 bits del collar y el de 32 bits de la unidad.
