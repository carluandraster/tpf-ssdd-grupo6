> [!WARNING]
> **DOCUMENTO DEPRECADO.** No utilizar como especificación ni referencia para implementación.
> El único documento de interfaces vigente en esta carpeta es [`ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md`](./ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) (acuerdo completo consensuado entre grupos; recordar que nosotros somos el **Grupo 6**, variante `sharing-roles`).

# Protocolo de Interoperabilidad de Tramas de Radio (LoRa / RadioSim) - v2

## 1\. Resumen de cambios respecto a la versión anterior (INTEROPERABILIDAD.md v1)

Se mantiene intacta la arquitectura propuesta originalmente (Base Común Fija más Extensión de Variante con Longitud Dinámica, orden Big-Endian y Checksum XOR), aplicando cinco correcciones técnicas necesarias para evitar fallas en pruebas cruzadas y alinear el protocolo con la plataforma Ovenbird IoT Cloud (ob.lora.unit):

|N°|Punto revisado|Versión anterior (v1)|Versión actualizada (v2)|Motivo técnico|
|-|-|-|-|-|
|1|Longitud real de Trama 1 (Telemetría)|Indicaba mínimo 16 bytes (len < 16).|Mínimo 18 bytes (longitud exacta 18 + N bytes).|Los offsets 0 a 16 ocupan 17 bytes más 1 byte de checksum en el índice 17. El propio ejemplo sin datos extra de la v1 ya tenía 18 bytes.|
|2|Longitud real de Trama 2 (Comando)|Indicaba 7 bytes + Parámetros (len < 7).|Mínimo 8 bytes (longitud exacta 8 + P bytes).|Los offsets 0 a 6 ocupan 7 bytes más P parámetros más 1 byte de checksum en el índice 7 + P.|
|3|Rango de comandos vs. Ovenbird (ob.lora.unit)|0x01 SET\_INTERVAL fijado en 1 byte (máximo 255 s).|0x01 SET\_INTERVAL admite 1 o 2 bytes (uint8\_t hasta 255 s / uint16\_t hasta 3600 s). Se documenta el mapeo de find\_me (0 a 60 s) hacia 0x02 TRIGGER\_BUZZER (0 a 60000 ms).|El catálogo oficial de ob.lora.unit exige report\_interval\_s en el rango 5 a 3600 s y find\_me en 0 a 60 s.|
|4|Definición de RadioSim (Wokwi / Serial)|No especificaba cómo pasar bytes binarios por Monitor Serie.|Se fija codificación Hexadecimal ASCII en una línea terminada en salto de línea (\\n), tolerando espacios opcionales.|En Wokwi no es posible copiar y pegar bytes binarios no imprimibles. Con HEX por línea se conserva el protocolo binario idéntico y se habilitan pruebas cruzadas entre Wokwi de distintos grupos.|
|5|Variante Grupo 3 (0x03) y validación obligatoria|Asignaba N = 2 (Flag en zona + RSSI) en el collar; las funciones de recepción de ejemplo no validaban el Checksum ni devolvían ACK.|Grupo 3 usa N = 0 (solo telemetría base). Se hace obligatoria la verificación de Checksum XOR, la validación de longitud exacta y la emisión de Trama 3 (ACK).|El RSSI y el SNR los mide la Unidad receptora (ESP32) y las zonas se evalúan en ESP32 y Backend para funcionar con cualquier collar ajeno. Validar el Checksum garantiza el requisito de integridad.|

## 2\. Capas de Transporte (RadioLoRa y RadioSim)

Toda la comunicación de radio se encapsula detrás de la abstracción Radio con dos implementaciones intercambiables que transportan exactamente la misma secuencia de bytes.

### 2.1 Parámetros físicos en RadioLoRa (SX1278 - 433 MHz)

|Parámetro|Valor acordado|Observación|
|-|-|-|
|Frecuencia Central|433.175 MHz|Banda ISM 433 MHz.|
|Ancho de Banda (BW)|125 kHz|Estándar para SX1278.|
|Spreading Factor (SF)|SF7|Menor tiempo en el aire (aprox. 40 ms) y menor consumo.|
|Coding Rate (CR)|4/5|Corrección liviana de errores.|
|Sync Word|0x12|Obligatorio para que los módulos se escuchen entre sí.|
|Potencia (Tx Power)|14 dBm|Potencia intermedia segura.|

### 2.2 Formato de transporte en RadioSim (Puerto Serie / Wokwi)

Para poder probar el Collar de un grupo contra la Unidad de otro grupo en proyectos separados de Wokwi:

1. Velocidad sugerida: 115200 baudios.
2. Representación: Cada trama binaria se envía y recibe como una cadena Hexadecimal ASCII de longitud par (dos caracteres por byte, aceptando mayúsculas A-F y minúsculas a-f).
3. Delimitador: Una trama por línea terminada en salto de línea (\\n, ignorando \\r).
4. Espacios opcionales: El receptor debe ignorar espacios y tabulaciones intermedios, de modo que acepte tanto AA550103E9... como AA 55 01 03 E9...
5. Logs separados: Si el sketch imprime mensajes informativos por el mismo Serial, la trama transmitida se identifica claramente en una línea aparte (por ejemplo, tras el prefijo \[RADIO TX]) lista para copiar y pegar.

## 3\. Especificación de las Tramas Binarias

Orden de bytes: Big-Endian (byte más significativo primero).
Checksum (1 byte): XOR acumulativo de todos los bytes desde el índice 2 (Tipo) hasta el último byte de datos o parámetros (excluye los dos bytes de Header y el propio Checksum).

### Estructura general común

|Sección|Tamaño|Contenido|
|-|-|-|
|Header|2 bytes|0xAA 0x55|
|Tipo de mensaje|1 byte|0x01, 0x02 o 0x03|
|Device ID|2 bytes|uint16\_t en Big-Endian|
|Payload|Variable|Campos según tipo de trama|
|Checksum|1 byte|XOR desde índice 2 hasta el último byte del payload|

### Trama 1: Telemetría (Collar hacia Unidad de Usuario)

Tipo de mensaje: 0x01
Longitud total: 18 + N bytes (mínimo 18 bytes cuando N = 0).

|Offset|Campo|Tipo|Tamaño|Descripción|
|-|-|-|-|-|
|0 - 1|Header|uint8\_t\[2]|2 B|Sincronismo fijo: 0xAA 0x55.|
|2|Tipo|uint8\_t|1 B|0x01 (Telemetría Uplink).|
|3 - 4|Device ID|uint16\_t|2 B|Identificador único del collar (ej. 0x03E9 = 1001).|
|5 - 8|Latitud|int32\_t|4 B|Coordenada entera con signo: lat x 1000000.|
|9 - 12|Longitud|int32\_t|4 B|Coordenada entera con signo: lon x 1000000.|
|13|Batería|uint8\_t|1 B|Porcentaje de batería (0 a 100).|
|14|Secuencia|uint8\_t|1 B|Contador incremental (0 a 255 con reinicio cíclico) anti-duplicados.|
|15|ID Variante|uint8\_t|1 B|Identificador del grupo emisor (Sección 4.A).|
|16|Longitud Extra (N)|uint8\_t|1 B|Cantidad de bytes específicos de variante que siguen (N >= 0).|
|17 a 17 + N - 1|Datos de Variante|uint8\_t\[N]|N B|Payload propio de la variante. Si la Unidad no reconoce ID Variante, saltea estos N bytes.|
|17 + N|Checksum|uint8\_t|1 B|XOR desde el byte 2 hasta el byte 16 + N.|

### Trama 2: Comando (Unidad de Usuario hacia Collar)

Tipo de mensaje: 0x02
Longitud total: 8 + P bytes (mínimo 8 bytes cuando P = 0).

|Offset|Campo|Tipo|Tamaño|Descripción|
|-|-|-|-|-|
|0 - 1|Header|uint8\_t\[2]|2 B|Sincronismo fijo: 0xAA 0x55.|
|2|Tipo|uint8\_t|1 B|0x02 (Comando Downlink).|
|3 - 4|Device ID Destino|uint16\_t|2 B|ID del collar destino (0xFFFF = broadcast).|
|5|Código Comando|uint8\_t|1 B|Código de acción (Sección 4.B).|
|6|Longitud Parámetro (P)|uint8\_t|1 B|Cantidad de bytes de argumentos (P >= 0).|
|7 a 7 + P - 1|Parámetros|uint8\_t\[P]|P B|Argumentos del comando en Big-Endian.|
|7 + P|Checksum|uint8\_t|1 B|XOR desde el byte 2 hasta el byte 6 + P.|

### Trama 3: Confirmación / ACK (Collar hacia Unidad de Usuario)

Tipo de mensaje: 0x03
Longitud fija: 8 bytes.
Disparo: El collar responde inmediatamente tras procesar un comando soportado.

|Offset|Campo|Tipo|Tamaño|Descripción|
|-|-|-|-|-|
|0 - 1|Header|uint8\_t\[2]|2 B|Sincronismo fijo: 0xAA 0x55.|
|2|Tipo|uint8\_t|1 B|0x03 (Confirmación / ACK).|
|3 - 4|Device ID|uint16\_t|2 B|ID del collar que confirma.|
|5|Comando Confirmado|uint8\_t|1 B|Código del comando ejecutado (ej. 0x01, 0x02).|
|6|Resultado|uint8\_t|1 B|0x00 = Éxito, 0xFF = Error o fuera de rango.|
|7|Checksum|uint8\_t|1 B|XOR de los bytes 2 a 6.|

## 4\. Mapa de Variantes y Códigos de Comando

### 4.A Identificadores de Variante en Telemetría (Byte 15)

|ID|Grupo|Variante|Datos Extra (N bytes)|
|-|-|-|-|
|0x00|-|Base Universal|N = 0 (sin datos extra).|
|0x01|Grupo 1|Ahorro de energía (Valotta)|N = 3: Modo energía (1 B) + Horas estimadas (2 B).|
|0x02|Grupo 2|Calidad de GPS (La Grasta)|N = 2: Satélites visibles (1 B) + HDOP x 10 (1 B).|
|0x03|Grupo 3|Pérdida de enlace y zonas (Agurto)|N = 0 (RSSI y SNR medidos en la Unidad ESP32; zonas evaluadas en ESP32 y Backend).|
|0x04|Grupo 4|Buscar y guiar (Verdi)|N = 1: Estado del buzzer/LED local (1 B).|
|0x05|Grupo 5|Historial y recorridos (Rios)|N = 2: Velocidad en km/h x 10 (2 B).|
|0x06|Grupo 6|Compartir mascota (Rodriguez)|N = 0 (lógica a nivel backend y roles).|
|0x07|Grupo 7|Mascota perdida (Frickmann)|N = 2: Estado pérdida (1 B: 0x01/0x00) + Intervalo actual en s (1 B).|
|0x08|Grupo 8|Notificaciones (Dario Mayor)|N = 1: Código de evento de alarma (1 B).|

### 4.B Códigos de Comando (Byte 5)

#### Comandos Comunes Obligatorios (0x01 a 0x0F) - Mapeados a ob.lora.unit

|Código|Nombre|Equivalencia Ovenbird|Parámetros|Regla del collar|
|-|-|-|-|-|
|0x01|SET\_INTERVAL|report\_interval\_s (5 a 3600 s)|P = 1 (uint8\_t para 5 a 255 s) o P = 2 (uint16\_t Big-Endian para 5 a 3600 s, obligatorio por encima de 255 s).|Debe aceptar tanto P = 1 como P = 2, validar que el valor esté entre 5 y 3600 s y responder ACK (0x00 si aplicó, 0xFF si quedó fuera de rango).|
|0x02|TRIGGER\_BUZZER|find\_me (0 a 60 s)|P = 2 (uint16\_t Big-Endian), duración del aviso en milisegundos (0 a 60000 ms).|La Unidad multiplica los segundos de find\_me por 1000. El valor 0 apaga inmediatamente el aviso local. Valores mayores a 60000 ms se rechazan con ACK 0xFF para garantizar estado seguro.|

#### Comandos Específicos por Grupo (Prefijo con N° de Grupo)

|Rango|Grupo|Comando definido|Parámetros|
|-|-|-|-|
|0x10 a 0x1F|Grupo 1|0x11 SET\_POWER\_MODE|P = 1 (0x01 ahorro, 0x00 normal).|
|0x40 a 0x4F|Grupo 4|0x41 START\_GUIDED\_AUDIO|Según definición del Grupo 4.|
|0x70 a 0x7F|Grupo 7|0x71 SET\_LOST\_MODE|P = 1 (0x01 activar búsqueda, 0x00 desactivar).|

Regla de interoperabilidad en comandos: Si un collar recibe un código de comando que pertenece a otra variante y no implementa, debe ignorarlo sin reiniciar ni alterar su estado.

## 5\. Reglas Obligatorias de Validación en Recepción

Para garantizar los requisitos de Integridad y Robustez, toda implementación (Collar y Unidad) debe cumplir este orden de chequeos antes de usar los datos recibidos:

1. Cabecera y tipo: Verificar buf\[0] == 0xAA, buf\[1] == 0x55 y que buf\[2] sea 0x01, 0x02 o 0x03.
2. Longitud exacta: En Telemetría (0x01) verificar len >= 18 y luego len == 18 + buf\[16]. En Comando (0x02) verificar len >= 8 y luego len == 8 + buf\[6]. En ACK (0x03) verificar len == 8.
3. Checksum XOR: Recalcular el XOR de buf\[2] hasta buf\[len - 2] y compararlo con buf\[len - 1]. Si no coincide, descartar la trama.
4. Coherencia de telemetría (en Unidad): Descartar si lat < -90 o lat > 90, lon < -180 o lon > 180, lat == 0 y lon == 0, o batería > 100. Descartar paquetes con secuencia duplicada consecutiva.

## 6\. Vectores de Prueba Verificados (Listos para RadioSim en Wokwi)

Todas las tramas siguientes tienen su longitud y Checksum XOR verificados y pueden copiarse directamente en el Monitor Serie de Wokwi para probar interoperabilidad entre grupos.

### A. Telemetría Grupo 3 (N = 0, 18 bytes)

Datos: ID 1001 (0x03E9), Lat -38.005500 (0xFDBC1504), Lon -57.542600 (0xFC91F838), Batería 100% (0x64), Seq 1 (0x01), Var 0x03, Len 0x00, CHK 0x70.

AA550103E9FDBC1504FC91F8386401030070

### B. Telemetría Grupo 7 (N = 2, 20 bytes - prueba de salto de variante ajena)

Datos: ID 1001, misma coordenada, Batería 100%, Seq 5 (0x05), Var 0x07, Len 0x02, Datos extra 01 05 (modo perdido activo, 5 s), CHK 0x76.

AA550103E9FDBC1504FC91F83864050702010576

### C. Comando SET\_INTERVAL - 10 s (P = 1, 9 bytes)

Datos: Destino 1001 (0x03E9), Cmd 0x01, Len 0x01, Valor 0x0A (10 s), CHK 0xE2.

AA550203E901010AE2

### D. Comando SET\_INTERVAL - 300 s (P = 2, 10 bytes - prueba mayor a 255 s)

Datos: Destino 1001 (0x03E9), Cmd 0x01, Len 0x02, Valor 0x012C (300 s), CHK 0xC6.

AA550203E90102012CC6

### E. Comando TRIGGER\_BUZZER - 2000 ms (P = 2, 10 bytes - equivale a find\_me: 2)

Datos: Destino 1001 (0x03E9), Cmd 0x02, Len 0x02, Valor 0x07D0 (2000 ms), CHK 0x3F.

AA550203E9020207D03F

### F. Confirmación ACK de TRIGGER\_BUZZER exitoso (8 bytes fijos)

Datos: ID 1001 (0x03E9), Cmd confirmado 0x02, Resultado 0x00 (OK), CHK 0xEB.

AA550303E90200EB

### G. Vector negativo (Integridad - Checksum corrupto a propósito)

Datos: Mismo comando que el caso C, pero con último byte alterado (0xFF en lugar de 0xE2). Debe ser descartado.

AA550203E901010AFF

