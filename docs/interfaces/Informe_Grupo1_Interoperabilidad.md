> [!WARNING]
> **DOCUMENTO DEPRECADO** (junto con su archivo fuente `Informe_Grupo1_Interoperabilidad.pdf`). No utilizar como especificación ni referencia para implementación.
> El único documento de interfaces vigente en esta carpeta es [`ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md`](./ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) (acuerdo completo consensuado entre grupos; recordar que nosotros somos el **Grupo 6**, variante `sharing-roles`).

<!-- P?gina 1 -->

SISTEMAS DISTRIBUIDOS · TP FINAL — SISTEMA IOT DE SEGUIMIENTO DE MASCOTAS
Acuerdo de interoperabilidad
y diseño de la variante
«Ahorro de energía»
Propuesta del Grupo 1 para la trama collar ↔ unidad, el contrato frontend ↔ backend
y el diseño de la variante 1
Grupo
1 — Ahorro de energía
Fecha
21 de noviembre de 2026
Estado
Borrador para discutir con los demás grupos
Base
Propuesta de interoperabilidad del Grupo 7, con correcciones

---

<!-- P?gina 2 -->

2 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Índice
1. Resumen ejecutivo
Qué es este documento
¿El NMEA del GPS viaja en la trama?
Decisiones principales
Qué le pedimos a cada grupo
Pendientes
2. Restricciones que impone Ovenbird IoT Cloud
Implicancias para la trama collar–unidad y para nuestra
variante
3. Protocolo collar ↔ unidad (v1)
1. Parámetros de radio (LoRa, 433 MHz)
2. Reglas generales
3. Encabezado común (7 bytes) y CRC final (2 bytes)
4. Telemetría — TYPE 0x01 (collar → unidad)
5. Comando — TYPE 0x02 (unidad → collar) y
Confirmación — TYPE 0x03 (collar → unidad)
6. Extensiones TLV
7. Comportamiento temporal
8. Vectores de prueba
9. Puntos abiertos ⏳
4. Contrato frontend ↔ backend (v1)
Reglas generales
Endpoints comunes (obligatorios para todos los grupos)
Modelos principales
Variantes
5. Variante 1 — Ahorro de energía
1. Cómo se activa
2. Qué hace el collar en cada modo
3. Modelo de consumo (compartido por el collar simulado
y el backend)
4. Batería simulada (Wokwi)
6. Revisión de la propuesta del Grupo 7
A. Errores en los ejemplos hexadecimales (vectores de
prueba)
B. Errores en la especificación de la trama
C. Afirmaciones incorrectas o exageradas en la justificación
D. Qué está bien y conviene conservar
7. Registro de decisiones (ADR)
ADR 0001 — El collar interpreta NMEA y transmite posición
binaria
ADR 0002 — Los comandos se entregan en la ventana
posterior a la telemetría, salvo que el collar anuncie
escucha continua
ADR 0003 — Extensiones de variante como lista TLV con
tipos por rango de grupo
ADR 0004 — CRC-16/CCITT-FALSE en la trama en lugar de
XOR, y CRC de capa física LoRa obligatorio
ADR 0005 — Sin autenticación (MIC) ni cifrado en el enlace
LoRa collar ↔ unidad
ADR 0006 — Bit REINICIO en lugar de contador de
arranques persistente
ADR 0007 — La autonomía esperada se calcula en nuestro
backend, no en el collar
ADR 0008 — Contrato REST común entre frontends y
backends de todos los grupos
ADR 0009 — El modo ahorro se deduce del intervalo de
reporte, sin comando propio
ADR 0010 — Device ID con prefijo de grupo y vinculación
collar ↔ unidad por configuración
ADR 0011 — El backend asigna dispositivos al usuario
según la vigencia de su código de emparejamiento
8. Glosario
Dispositivos
Protocolo collar ↔ unidad
Energía (variante del Grupo 1)
Plataforma
Anexo A Conceptos técnicos explicados desde cero
Radio y GPS
Formato de la trama
Integridad y seguridad
Plataforma y API web
Anexo B Fuentes

---

<!-- P?gina 3 -->

3 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Plataforma Ovenbird IoT Cloud
LoRa y radio
GPS
Arduino Nano y consumo
Estándares web

---

<!-- P?gina 4 -->

4 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
1. Resumen ejecutivo
Qué es este documento
La consigna exige que cualquier collar funcione con cualquier unidad y cualquier frontend con cualquier
backend, y que los grupos acuerden esas interfaces antes de implementar. Este informe reúne la propuesta del Grupo
1 para ese acuerdo común:
la trama LoRa entre collar y unidad, que toma como base la propuesta del Grupo 7 con sus errores corregidos;
el contrato REST entre frontend y backend;
cómo encaja nuestra variante, Ahorro de energía, sin romper la compatibilidad con los demás.
Es un borrador para discutir. Los conceptos técnicos (TLV, CRC, Clase A, NMEA, RFC 9457, etc.) se explican desde cero
en el Anexo A.
¿El NMEA del GPS viaja en la trama?
No. NMEA es el texto que el módulo GPS entrega por su puerto serie ( $GPRMC… , $GPGGA… ). El collar lo interpreta con
TinyGPS++ y por LoRa manda solo números binarios: latitud y longitud como enteros × 10⁶, tipo de fix y edad de la
posición. En simulación, el collar genera NMEA desde la ruta GPX y lo pasa por la misma librería, como pide la
consigna. Mandar NMEA crudo casi triplicaría el tiempo en el aire y no tiene campos para batería, ID ni secuencia.
Decisiones principales
Tema
Decisión
Por qué
Base del acuerdo
Propuesta del Grupo 7, corregida
Ya circula y su estructura es buena, pero tiene 17
errores (Capítulo 6).
Formato de
trama
Encabezado común de 7 B ( AA 55 , versión, tipo,
largo, Device ID); telemetría base de 23 B
El largo explícito permite validar antes de leer y
separar tramas en RadioSim.
Extensiones
Lista TLV [tipo][largo][valor] con tipos por
rango de grupo
Varias extensiones por trama; quien no conoce un
tipo lo saltea.
Integridad
CRC-16/CCITT-FALSE + CRC de la radio LoRa
obligatorio
El XOR deja pasar errores comunes y no ahorra
energía medible.
Seguridad del
enlace
Sin autenticación ni cifrado (KISS)
Es un collar de mascota; repartir claves entre 8
grupos no entra en el plazo.
Comandos
SET_INTERVAL , FIND_ME y REQUEST_TELEMETRY ,
con CMD_ID y confirmación con código de resultado
Son exactamente lo que Ovenbird puede ordenar;
el CMD_ID evita ejecutar dos veces un reintento.
Recepción de
comandos
Ventana de 500 ms después de cada telemetría, salvo
que el collar anuncie escucha continua
Permite dormir la radio sin obligar a los demás
grupos a cambiar sus collares.
Modo ahorro
Se deduce del intervalo: ≥ 100 s es ahorro. El
frontend manda 15 s (normal) o 150 s (ahorro)
Ovenbird no tiene un dato de "modo": el intervalo
es el único canal.
Autonomía
La calcula nuestro backend con un modelo de
consumo
Un dato "horas estimadas" del collar nunca llegaría
a la nube.
Device ID
(grupo << 8) | número de collar ; la unidad se
vincula por configuración
Sin colisiones entre grupos y sin un procedimiento
de vinculación por radio.
API REST
/api/v1 , JWT Bearer, errores RFC 9457, paginación
{data, meta} , IDs string, /capabilities
Cualquier frontend con cualquier backend; las
variantes se descubren y se pueden ignorar.

---

<!-- P?gina 5 -->

5 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Qué le pedimos a cada grupo
1. Collar: armar la telemetría con el formato v1 (Capítulo 3). Si no implementa ahorro, poner ESCUCHA_CONTINUA = 1
y MODO_AHORRO = 0 .
2. Collar: responder toda orden con una confirmación, incluida UNSUPPORTED para los códigos que no conoce.
3. Unidad: si el collar informa ESCUCHA_CONTINUA = 0 , guardar los comandos y enviarlos en la ventana posterior a su
telemetría. Son unas pocas líneas de código.
4. Ambos: CRC-16 en la trama, LoRa.enableCrc() y Device ID con el número de grupo en el byte alto.
5. Backend: implementar el openapi.yaml común y anunciar sus variantes en /capabilities .
6. Variantes: usar solo su rango de comandos y de tipos TLV ( 0xN0–0xNF para el grupo N).
Pendientes
Mapeo con el Perfil BLE v1 de la cátedra (todavía no está publicado).
Verificar que el GPS NEO-6M acepta apagarse por software ( UBX-RXM-PMREQ ).
Calibrar en la simulación el tiempo hasta el fix y el consumo de la placa Nano dormida.

---

<!-- P?gina 6 -->

6 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
2. Restricciones que impone Ovenbird IoT Cloud
Implicancias para la trama collar–unidad y para nuestra variante
Hecho de la plataforma
Implicancia
El catálogo de DP de ob.lora.unit es cerrado: reporte
location , battery_pct , link_rssi_dbm , link_snr_db ,
collar_online , fw_version ; escritura solo report_interval_s
(5–3600) y find_me (0–60).
Los comandos que llegan desde la nube a la unidad son
solo dos. Cualquier otro comando del collar (como
SET_POWER_MODE ) no puede originarse en el backend vía
Ovenbird.
report_interval_s llega a 3600 s.
SET_INTERVAL en la trama tiene que ser de 16 bits (con 1
byte el máximo es 255 s).
find_me es una duración de 0 a 60 s.
El comando de buzzer debería llevar segundos (0 =
apagar), no milisegundos.
location acepta fix ( none / 2d / 3d ) y hdop , y el mapa no
dibuja fix: none .
La trama base necesita representar "sin fix" (y, de forma
barata, el tipo de fix y el HDOP).
link_rssi_dbm , link_snr_db y collar_online son DP del
producto.
Los mide o calcula la unidad al recibir; no viajan en la
trama.
fw_version es DP del producto.
El collar tiene que informar su versión de firmware al
menos de vez en cuando.
/v1/ingest recibe { seq, ts, dps } y descarta los seq
repetidos.
La unidad necesita un número de secuencia estable y una
marca de tiempo. Si el GPS está apagado, ts = ahora −
edad del fix.
El ACK de comandos en la nube es ok | error + detail .
Un código de resultado en la trama (no soportado,
parámetro inválido, …) se traduce a error + detail .
Los comandos tienen ttlS y pueden pasar a expired .
Para un collar que duerme la radio, un comando que
espera a la próxima ventana de recepción debe entrar en
el TTL.
El Perfil BLE v1 no está en el sitio.
Falta para cerrar el mapeo unidad ↔ app.

---

<!-- P?gina 7 -->

7 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
3. Protocolo collar ↔ unidad (v1)
Estado: borrador del Grupo 1, tomando como base la propuesta del Grupo 7 (INTEROPERABILIDAD.md) con las
correcciones de REVISION_PROPUESTA_GRUPO7.md. Los puntos marcados con ⏳ siguen abiertos. Términos en
GLOSSARY.md; conceptos técnicos explicados en conceptos-tecnicos.md; decisiones en docs/adr.
1. Parámetros de radio (LoRa, 433 MHz)
Parámetro
Valor
Frecuencia
433.175 MHz
Ancho de banda
125 kHz
Spreading Factor
SF7
Coding Rate
4/5
Sync word
0x12
Potencia
14 dBm
Preámbulo
8 símbolos
CRC de capa física
Activado obligatoriamente ( LoRa.enableCrc() )
2. Reglas generales
Orden de bytes: big-endian en todos los campos de más de 1 byte.
Tamaño máximo de trama: 64 bytes.
Todo receptor valida, en este orden, y descarta la trama ante el primer fallo:
1. sync = AA 55 ;
2. versión conocida ( 0x01 );
3. LEN == bytes recibidos y LEN ≤ 64;
4. CRC-16 correcto;
5. tipo conocido;
6. Device ID: el de su collar vinculado (unidad) o el propio (collar);
7. largo del cuerpo correcto para el tipo, y TLV dentro de límites.
Los campos y bits marcados como reservados se envían en 0 y se ignoran al recibir.
3. Encabezado común (7 bytes) y CRC final (2 bytes)
Offset
Campo
Tipo
Descripción
0–1
SYNC
u8[2]
AA 55 . Marca el inicio de la trama, sobre todo en RadioSim (serie).
2
VER
u8
Versión del protocolo. Esta especificación: 0x01 .
3
TYPE
u8
0x01 Telemetría · 0x02 Comando · 0x03 Confirmación.
4
LEN
u8
Largo total de la trama, desde SYNC hasta el CRC inclusive.
5–6
DEV_ID
u16
Device ID del collar: origen en telemetría y confirmación, destino en comando. Ver §3.1.

---

<!-- P?gina 8 -->

8 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Offset
Campo
Tipo
Descripción
…
cuerpo
—
Según TYPE .
LEN−2 … LEN−1
CRC
u16
CRC-16/CCITT-FALSE de los bytes 2 … LEN−3 (de VER al último byte del cuerpo).
CRC-16/CCITT-FALSE: polinomio 0x1021 , valor inicial 0xFFFF , sin reflexión, sin XOR final. Verificación:
CRC("123456789") = 0x29B1 . En AVR: crc = _crc_xmodem_update(crc, byte) (de <util/crc16.h> ) arrancando con
crc = 0xFFFF .
No existe destino broadcast: todo comando va a un único collar.
3.1 Device ID y vinculación (ADR 0010)
Formato: DEV_ID = (número de grupo << 8) | número de collar . Ejemplos: 0x0101 es el collar 1 del Grupo 1;
0x0703 es el collar 3 del Grupo 7. 0x0000 y los valores con byte alto 0x00 o mayor a 0x08 quedan reservados.
Collar: su DEV_ID se fija en su configuración (no en el código).
Unidad: se vincula a un único collar, cuyo DEV_ID se carga en su configuración. Descarta toda trama con otro
DEV_ID . No hay procedimiento de vinculación por radio.
Prueba de interoperabilidad: para combinar el collar de un grupo con la unidad de otro, alcanza con cargar en la
unidad el DEV_ID de ese collar.
4. Telemetría — TYPE 0x01 (collar → unidad)
Largo base: 23 bytes (7 de encabezado + 14 de cuerpo + 2 de CRC), más las extensiones.
Offset
Campo
Tipo
Descripción
7–8
SEQ
u1
6
Secuencia. Arranca en 0 en cada encendido y aumenta 1 por telemetría (vuelve a 0 después de
65535).
9
FLAGS
u8
Ver §4.1.
10–13
LAT
i3
2
Latitud × 10⁶. 0 si FIX = none .
14–17
LON
i3
2
Longitud × 10⁶. 0 si FIX = none .
18
BAT
u8
Batería, 0–100 %. 0xFF = desconocida.
19–20
FIX_AG
E
u1
6
Segundos desde que se midió la posición informada. 0xFFFF = nunca hubo fix (o más de 18
h).
21 …
LEN−3
TLV…
—
Cero o más extensiones (§6).
4.1 FLAGS
Bit
Nombre
Significado
0–
1
FIX
0 none · 1 2D · 2 3D · 3 reservado. Se mapea a location.fix de Ovenbird.
2
ESCUCHA_CONTI
NUA
1 : el collar tiene la radio en recepción permanente y acepta comandos en cualquier momento. 0 :
solo recibe en su ventana de recepción (§7).
3
MODO_AHORRO
1 : el collar está en modo ahorro.
4
REINICIO
1 en las 3 primeras telemetrías después de un encendido. Ver §7.3.

---

<!-- P?gina 9 -->

9 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Bit
Nombre
Significado
5–
7
—
Reservados (0).
5. Comando — TYPE 0x02 (unidad → collar) y Confirmación — TYPE 0x03 (collar →
unidad)
5.1 Comando
Offset
Campo
Tipo
Descripción
7
CMD_ID
u8
Identificador que asigna la unidad; aumenta 1 por cada comando nuevo. Una retransmisión
repite el mismo CMD_ID .
8
CMD_COD
E
u8
Código del comando (§5.3).
9
PLEN
u8
Largo de los parámetros.
10 …
PARAMS
u8[PLEN
]
Parámetros, big-endian.
5.2 Confirmación (ACK)
Largo fijo: 12 bytes.
Offset
Campo
Tipo
Descripción
7
CMD_ID
u8
El CMD_ID del comando que confirma.
8
CMD_CODE
u8
El código del comando que confirma.
9
RESULT
u8
Ver tabla.
RESULT
Nombre
Significado
En Ovenbird ( /bridge/commands/{id}/ack )
0x00
OK
Ejecutado.
result: "ok"
0x01
UNSUPPORTED
El collar no conoce ese CMD_CODE .
result: "error", detail: "unsupported"
0x02
INVALID_PARAM
PLEN o valor fuera de rango.
result: "error", detail: "invalid_param"
0x03
FAILED
Lo conoce pero no pudo ejecutarlo.
result: "error", detail: "failed"
Todo comando dirigido al collar recibe un ACK, incluso uno desconocido (que responde UNSUPPORTED ).
5.3 Catálogo de comandos
Rangos: 0x00 reservado · 0x01–0x0F comunes · 0xN0–0xNF del grupo N ( 0x10–0x1F Grupo 1, 0x20–0x2F Grupo 2,
… 0x80–0x8F Grupo 8) · 0x90–0xFF reservados.
Código
Nombre
Origen
PLEN
Parámetros
Obligatorio
Descripción
0x01
SET_INTER
VAL
DP
report_interva
l_s
2
u16
segundos, 5–
3600
Sí
Cambia el intervalo de telemetría.
Fuera de rango → INVALID_PARAM .
0x02
FIND_ME
DP find_me
1
u8 segundos,
0–60
Sí
Hace sonar el buzzer y el LED durante
N segundos. 0 = apagar. Se confirma
al empezar, no al terminar.

---

<!-- P?gina 10 -->

10 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Código
Nombre
Origen
PLEN
Parámetros
Obligatorio
Descripción
0x03
REQUEST_T
ELEMETRY
Unidad (al
arrancar o al
reconectar BLE)
0
—
Sí
El collar manda el ACK y enseguida
una telemetría (con fix nuevo si lo
tiene), que incluye el TLV FW_VERSION .
0x10–
0x1F
—
Grupo 1
—
—
—
Reservado. El Grupo 1 no define
comandos propios: el modo ahorro se
activa con SET_INTERVAL (§7.4, ADR
0009).
0x71
SET_LOST_
MODE
Grupo 7
1
u8 : 0 off, 1
on
No
Definido por el Grupo 7 (ver la revisión,
B9). Como no es un DP de Ovenbird, la
nube no puede originarlo.
Comandos considerados y descartados (KISS):
Comando
Motivo
SET_POWER_MODE ( 0x11 , propuesto por el
Grupo 7 para nosotros)
Ovenbird no tiene un DP de modo, así que la orden nunca llegaría a la unidad
desde el usuario. Se reemplaza por la convención de §7.4.
REBOOT
Sin un caso de uso en el producto; un reinicio remoto erróneo dejaría al collar
mudo.
SET_LED separado
FIND_ME ya activa el buzzer y el LED juntos.
GET_INFO
La versión de firmware viaja en el TLV FW_VERSION y REQUEST_TELEMETRY cubre el
pedido.
Destino broadcast 0xFFFF
Una unidad se vincula a un único collar; un broadcast solo serviría para molestar a
collares ajenos.
5.4 Ejemplo de byte a byte — SET_INTERVAL a 600 s
AA 55 | 01  | 02   | 0E  | 01 01  | 07     | 01       | 02   | 02 58     | E9 54
SYNC   VER   TYPE   LEN   DEV_ID   CMD_ID   CMD_CODE   PLEN   600 s       CRC
6. Extensiones TLV
Cada extensión es [T: u8][L: u8][V: u8 × L] . El receptor recorre la lista. Si conoce T lo interpreta; si no, salta L
bytes. Si 2 + L se pasa del final de la zona TLV, la trama entera se descarta.
Rangos de T : 0x00 reservado · 0x01–0x0F comunes · 0xN0–0xNF del grupo N · 0x90–0xFF reservados.
T
Nombre
L
Valor
Quién lo usa
Descripción
0x01
FW_VERSI
ON
3
major,
minor, patch
Común
Se envía en las telemetrías con REINICIO = 1 y en la
respuesta a REQUEST_TELEMETRY . Se mapea al DP
fw_version .
0x10
–
0x1F
—
—
—
Grupo 1
Reservado. Hoy no definimos TLV propios, porque nada de
ellos llega a Ovenbird (ver ADR 0007).
0x20
GPS_QUAL
ITY
2
sats: u8 ,
hdop×10: u8
Grupo 2 (a
confirmar con
ellos)
El HDOP se mapea a location.hdop .

---

<!-- P?gina 11 -->

11 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
7. Comportamiento temporal
7.1 Ventana de recepción (ADR 0002)
Collar con ESCUCHA_CONTINUA = 0 : al terminar de transmitir una telemetría, abre la recepción durante 500 ms. Si
en ese lapso recibe un comando válido, responde el ACK y extiende la ventana otros 500 ms, por si la unidad
tiene más comandos en cola. Después vuelve a dormir la radio.
Unidad: guarda los comandos de cada collar en una cola. Al recibir una telemetría válida:
si ESCUCHA_CONTINUA = 0 , transmite el primer comando pendiente dentro de los 100 ms;
si ESCUCHA_CONTINUA = 1 , puede transmitir en cualquier momento.
7.2 Reintentos e idempotencia
Si la unidad no recibe el ACK, retransmite con el mismo CMD_ID :
ESCUCHA_CONTINUA = 1 : hasta 3 veces, cada 1 s;
ESCUCHA_CONTINUA = 0 : en cada ventana siguiente, hasta que venza el ttlS del comando de Ovenbird.
El collar recuerda el último CMD_ID ejecutado y su resultado. Si llega de nuevo el mismo CMD_ID , no vuelve a
ejecutar el comando y reenvía el ACK con el resultado guardado.
7.3 Secuencia, duplicados y reinicio
La unidad descarta una telemetría si su SEQ es igual a alguno de los últimos 4 SEQ recibidos de ese collar.
Si llega REINICIO = 1 , la unidad vacía ese historial de SEQ y registra el evento (diagnóstico).
Pérdidas: si SEQ salta más de 1, la unidad registra cuántas telemetrías se perdieron.
7.4 Modo ahorro (ADR 0009)
Ovenbird solo puede ordenarle al collar dos cosas: report_interval_s y find_me . Por eso el modo ahorro no tiene
comando propio: se deduce del intervalo.
Convención común: un collar que implemente modo ahorro lo activa cuando su intervalo de reporte es ≥ 100 s y
lo desactiva cuando es < 100 s. Mientras está activo, informa MODO_AHORRO = 1 .
Un collar sin modo ahorro simplemente reporta con el intervalo pedido y deja MODO_AHORRO = 0 . No necesita
nada más.
En modo ahorro, el collar puede dormir la radio ( ESCUCHA_CONTINUA = 0 ), y los comandos le llegan por la ventana
de recepción (§7.1).
Cualquier SET_INTERVAL < 100 s saca al collar del modo ahorro. Por ejemplo, cuando el Grupo 7 activa "mascota
perdida" con un intervalo de 5 s, el seguimiento intensivo le gana al ahorro sin ninguna regla adicional.
En el frontend, el usuario ve un interruptor "Modo ahorro" y el backend lo traduce a un report_interval_s .
8. Vectores de prueba
CRC verificado con el algoritmo de §3. Lat/lon de ejemplo: −34.603722 / −58.381592.
#
Caso
Trama
T1
Telemetría base. Collar 0x0101 , SEQ 20, fix 3D, escucha
continua, 90 %, fix de hace 3 s.
AA 55 01 01 17 01 01 00 14 06 FD EF FD 36 FC 85
2A E8 5A 00 03 8F F5
T2
Igual a T1 + TLV GPS_QUALITY (8 satélites, HDOP 1.2). Collar
0x0201 , SEQ 21, 96 %, fix de hace 1 s.
AA 55 01 01 1B 02 01 00 15 06 FD EF FD 36 FC 85
2A E8 60 00 01 20 02 08 0C 18 C5
T3
Primera telemetría tras un encendido. Modo ahorro, sin escucha
continua, fix 3D, 88 %, TLV FW_VERSION 1.0.0.
AA 55 01 01 1C 01 01 00 00 1A FD EF FD 36 FC 85
2A E8 58 00 00 01 03 01 00 00 13 D0

---

<!-- P?gina 12 -->

12 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
#
Caso
Trama
T4
Sin fix ( FIX = none , FIX_AGE = 0xFFFF ), 77 %.
AA 55 01 01 17 01 01 00 05 04 00 00 00 00 00 00
00 00 4D FF FF F8 D1
C1
SET_INTERVAL 600 s, CMD_ID 7.
AA 55 01 02 0E 01 01 07 01 02 02 58 E9 54
C2
FIND_ME 10 s, CMD_ID 8.
AA 55 01 02 0D 01 01 08 02 01 0A 00 D4
C3
REQUEST_TELEMETRY , CMD_ID 9.
AA 55 01 02 0C 01 01 09 03 00 0A CA
A1
ACK OK de C1.
AA 55 01 03 0C 01 01 07 01 00 CF C8
A2
ACK UNSUPPORTED de un collar 0x0201 que recibió 0x71 .
AA 55 01 03 0C 02 01 0A 71 01 7B 33
9. Puntos abiertos ⏳
Mapeo con el Perfil BLE v1 (pendiente del documento de la cátedra). Incluye qué seq se envía a /v1/ingest :
Ovenbird descarta los seq repetidos, y el SEQ del collar vuelve a 0 en cada reinicio.

---

<!-- P?gina 13 -->

13 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
4. Contrato frontend ↔ backend (v1)
El contrato completo y formal está en openapi.yaml . Este documento lo resume. Decisión: ADR 0008.
Objetivo: que el frontend de cualquier grupo funcione contra el backend de cualquier otro sin cambiar código.
Reglas generales
Regla
Valor
Prefijo
Todas las rutas bajo /api/v1
Autenticación
JWT emitido por el backend, enviado como Authorization: Bearer <accessToken>
Errores
RFC 9457 ( application/problem+json ) con un campo code estable
Paginación
?page (desde 1) y ?limit (1–100, por defecto 20) → { data, meta: { page, limit, total } }
IDs
Siempre string
Fechas
ISO 8601 en UTC
Compatibilidad
Los clientes ignoran los campos que no conocen; los backends pueden agregar campos, nunca quitarlos ni
cambiar su significado
Variantes
Se descubren con GET /capabilities ; sus endpoints se marcan con x-variant
Endpoints comunes (obligatorios para todos los grupos)
Método y ruta
Auth
Cuerpo
Respuesta
Errores
POST
/auth/register
—
{ email, password (≥
8), name }
201 AuthToken
400, 409 EMAIL_TAKEN
POST /auth/login
—
{ email, password }
200 AuthToken
400, 401
GET /auth/me
✔
—
200 User
401
GET /pets?
page&limit
✔
—
200 { data: Pet[], meta }
401
POST /pets
✔
PetCreate
201 Pet
400, 401
GET /pets/{petId}
✔
—
200 Pet
401, 404
PATCH
/pets/{petId}
✔
PetUpdate (parcial)
200 Pet
400, 401, 404
DELETE
/pets/{petId}
✔
—
204
401, 404
POST /pairing-
codes
✔
—
201 { code, expiresAt }
401
GET /devices
✔
—
200 { data: Device[] }
401
PUT
/pets/{petId}/devic
e
✔
{ deviceId }
200 Pet
400, 401, 404, 409
DEVICE_ALREADY_LINKED

---

<!-- P?gina 14 -->

14 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Método y ruta
Auth
Cuerpo
Respuesta
Errores
DELETE
/pets/{petId}/devic
e
✔
—
204
401, 404
POST /embed-token
✔
—
200 { token, expiresAt }
401, 409
NO_LINKED_DEVICES
GET /capabilities
—
—
200 { apiVersion: "1",
variants: [...] }
—
GET /devices nunca incluye dispositivos de otros usuarios. Cómo los filtra cada backend es una decisión interna
(la nuestra: ADR 0011).
POST /embed-token es el endpoint al que apunta getToken de OvenbirdProvider . Nunca devuelve el
clientSecret .
Modelos principales
Modelo
Campos
AuthToke
n
accessToken , tokenType: "Bearer" , expiresIn (segundos)
User
id , email , name
Pet
id , name , species ( dog | cat | other ), breed? , birthDate? , deviceId (o null ), createdAt ,
updatedAt
Device
deviceId , name , productId , online , lastSeenAt , petId (o null si está disponible)
Problem
type , title , status , detail , code , errors[] (solo en validación)
Ejemplo de error:
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
{ "type": "about:blank", "title": "Not Found", "status": 404,
  "detail": "La mascota no existe", "code": "PET_NOT_FOUND" }
Variantes
GET /capabilities devuelve la lista de variantes que implementa el backend. Identificadores acordados:
Identificador
Variante
power-saving
1 — Ahorro de energía
gps-quality
2 — Calidad de GPS
link-loss-zones
3 — Pérdida de enlace y zonas
find-and-guide
4 — Buscar y guiar
history-routes
5 — Historial y recorridos
sharing-roles
6 — Compartir mascota y roles
lost-pet
7 — Mascota perdida

---

<!-- P?gina 15 -->

15 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Identificador
Variante
notifications
8 — Notificaciones configurables
Un frontend solo muestra las funciones de las variantes que el backend anuncia, e ignora los identificadores que no
conoce.
Variante 1 — power-saving (Grupo 1)
Método y ruta
Cuerpo
Respuesta
Errores
GET /pets/{petId}/power
—
200 PowerStatus
401, 404, 409 PET_WITHOUT_DEVICE
PUT /pets/{petId}/power
{ mode: "normal" | "saving" }
202 PowerStatus
400, 401, 404, 409
{
  "mode": "saving",
  "reportIntervalS": 150,
  "pendingSince": null,
  "batteryPct": 80,
  "estimates": {
    "normal": { "reportIntervalS": 15,  "avgCurrentMa": 66.9, "autonomyHours": 12.0 },
    "saving": { "reportIntervalS": 150, "avgCurrentMa": 15.1, "autonomyHours": 53.0 }
  }
}
PUT responde 202 (no 200) porque el cambio llega al collar recién en su próxima ventana de recepción. Mientras el
collar no lo confirma, pendingSince tiene la fecha del pedido.

---

<!-- P?gina 16 -->

16 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
5. Variante 1 — Ahorro de energía
Términos en GLOSSARY.md. Protocolo en trama-collar-unidad.md. Decisiones: ADR 0002, ADR 0007, ADR 0009.
Consigna: "El collar debe contar con un modo de bajo consumo, configurable por el usuario, que prolongue la
duración de su batería sin dejar de atender sus órdenes. […] La solución debe estimar el consumo en el modo normal y
en el modo de ahorro, y mostrar al usuario la autonomía esperada en cada uno."
1. Cómo se activa
Usuario (interruptor "Modo ahorro") → Backend → Ovenbird: report_interval_s → App → Unidad → SET_INTERVAL 
→ Collar
Preset del frontend
report_interval_s
Modo del collar
Normal
15 s
Normal (intervalo < 100 s)
Ahorro
150 s
Ahorro (intervalo ≥ 100 s)
Umbral: 100 s, configurable en el collar.
Cualquier intervalo de 100 s o más, venga de donde venga, pone al collar en ahorro. Por ejemplo, si el frontend de
otro grupo configura 120 s, nuestro collar entra en ahorro.
El frontend avisa: "En modo ahorro, las órdenes (incluido buscar) pueden demorar hasta 2 minutos y medio".
TTL de los comandos: el backend envía todo comando a Ovenbird con ttlS = 2 × intervalo actual + 30 . Con
el collar en ahorro serían 330 s. Así el comando sobrevive aunque se pierda una ventana.
2. Qué hace el collar en cada modo
Componente
Modo normal
Modo ahorro
GPS (NEO-6M)
Siempre encendido.
Apagado entre telemetrías. Se enciende antes de cada telemetría
hasta obtener fix o hasta que venza GPS_FIX_TIMEOUT_S .
Radio (SX1278)
Escucha continua
( ESCUCHA_CONTINUA = 1 ).
Dormida, salvo la ventana de recepción de 500 ms posterior a cada
telemetría ( ESCUCHA_CONTINUA = 0 ).
Microcontrolador
(ATmega328P)
Despierto.
En power-down, despertado por el watchdog. Despierto solo durante
el GPS, la transmisión, la ventana y un FIND_ME .
Flag MODO_AHORRO
0
1
Ciclo en modo ahorro
[dormido] ──WDT──▶ ¿faltan ≤ GPS_FIX_TIMEOUT_S para la telemetría?
                     no → volver a dormir
                     sí → encender GPS → esperar fix (o timeout) → apagar GPS
                          → transmitir telemetría (si no hubo fix: última posición + FIX_AGE real)
                          → ventana de recepción 500 ms (+500 ms por cada comando recibido)
                          → [dormido]
Si en la ventana llega un FIND_ME , el collar queda despierto mientras suena (≤ 60 s) y después vuelve a dormir.

---

<!-- P?gina 17 -->

17 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Apagado del GPS: por software, con el mensaje UBX RXM-PMREQ (modo backup). ⏳ Falta verificar en la u-blox 6
Receiver Description que el NEO-6M lo soporta y con qué firmware. Plan B: cortar la alimentación con un transistor.
En Wokwi el GPS es simulado, así que se modela como un estado.
3. Modelo de consumo (compartido por el collar simulado y el backend)
La corriente media de un modo es la suma de la corriente de cada componente en cada estado por la fracción de
tiempo que pasa en ese estado:
I_media = Σ  I_estado × (tiempo en el estado / intervalo)
autonomía_h = (battery_pct / 100 × CAPACIDAD_mAh) / I_media_mA
El backend calcula la autonomía de los dos modos con el battery_pct actual y muestra ambas.
Parámetros (configurables)
Parámetro
Valor por
defecto
Fuente / confianza
CAPACIDAD_mAh
1000
Supuesto del grupo.
GPS adquiriendo/siguiendo
37 mA
u-blox NEO-6 product summary: 111 mW a 3,0 V.
GPS en backup
0,022 mA
u-blox NEO-6 product summary: 22 µA en backup.
Radio en recepción
11,5 mA
Ai-Thinker Ra-01: 10,8–12,15 mA según la fuente.
Radio transmitiendo (14 dBm,
PA_BOOST)
87 mA
Cota superior: dato del datasheet SX127x a +17 dBm por PA_BOOST.
Radio dormida
0,0002 mA
Ra-01 / SX1278: 0,2 µA.
Nano despierto (placa
completa)
18 mA
Medición de foro; baja a unos 12 mA al estabilizarse. Confianza baja.
Nano en power-down (placa
completa)
5 mA
Se modela la placa tal cual, sin modificar hardware. El chip solo consume unos
µA, pero el LED de encendido y el regulador suman varios mA según el clon.
Ajustar si se mide.
GPS_ON_S (tiempo medio
hasta el fix)
30 s
Conservador: igual al timeout. Si el GPS conserva los datos de los satélites en
backup, el fix tardaría pocos segundos. Se calibra en la simulación.
GPS_FIX_TIMEOUT_S
30 s
Tiempo máximo encendido esperando fix.
Tiempo en el aire de la
telemetría
62 ms
Calculado para 23 B, SF7, 125 kHz.
Ventana de recepción
500 ms
Protocolo §7.1.
Estimación preliminar (1000 mAh, batería al 100 %)
Modo
Corriente media
Autonomía
Normal (15 s)
≈ 37 + 11,5 + 18 + 0,4 (TX) ≈ 67 mA
≈ 15 h
Ahorro (150 s), GPS 30 s por ciclo
≈ 7,4 (GPS) + 3,7 (Nano despierto) + 4,0 (Nano dormido) +
0,1 (radio) ≈ 15,1 mA
≈ 2,8 días
(×4,4)
Ahorro (150 s), GPS 5 s por ciclo
≈ 1,2 + 0,7 + 4,8 + 0,1 ≈ 6,8 mA
≈ 6 días

---

<!-- P?gina 18 -->

18 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Modo
Corriente media
Autonomía
Ahorro (150 s), GPS 30 s, Nano modificado
(dormido a 0,5 mA)
≈ 11,6 mA
≈ 3,6 días
Conclusiones:
Con un intervalo de 150 s, lo que más influye es cuánto tarda el GPS en conseguir fix ( GPS_ON_S ). Medirlo en la
simulación es la calibración más importante.
Después viene el consumo de la placa Nano dormida. El README tiene que explicar que quitar el LED de
encendido y saltear el regulador lo bajaría de unos 5 mA a menos de 1 mA. No lo hacemos (KISS: sin modificar
hardware).
4. Batería simulada (Wokwi)
El collar lleva su propio contador de carga: en cada cambio de estado descuenta I_estado × Δt de la carga
restante.
BAT = carga_restante / CAPACIDAD × 100 .
Usa la misma tabla de parámetros que el backend, así que la batería simulada y la autonomía estimada son
coherentes en la demo.
En hardware real: BAT se calcula a partir del voltaje leído con el ADC mediante un divisor resistivo.

---

<!-- P?gina 19 -->

19 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
6. Revisión de la propuesta del Grupo 7
Documento revisado: INTEROPERABILIDAD.md (Grupo 7, Frickmann) Revisa: Grupo 1 (Ahorro de energía) Fecha: 2026-
11-21 Postura: adoptamos la propuesta del Grupo 7 como base del acuerdo común. Este documento enumera los
errores e inconsistencias encontrados para corregirlos antes de que cada grupo implemente. Las propuestas de cambio
se acuerdan aparte.
Severidad: 🔴 rompe la interoperabilidad o la seguridad · 🟠 incumple un requisito de la consigna o de Ovenbird · 🟡
menor o de redacción.
A. Errores en los ejemplos hexadecimales (vectores de prueba)
Si los grupos usan estos ejemplos como vectores de prueba, todos los parsers correctos van a fallar.
A1 🔴 Latitud y longitud mal codificadas en todos los ejemplos
Valor declarado
Bytes del
documento
Valor que codifican esos bytes
Bytes correctos (int32
BE)
Lat −34.603722 →
−34603722
FD F3 B6 66
−34359706 (−34.359706°, unos 27 km de
diferencia)
FD EF FD 36
Lon −58.381592 →
−58381592
FC 84 CE E8
−58405144 (−58.405144°, unos 2 km de
diferencia)
FC 85 2A E8
A2 🔴 Ningún checksum de los ejemplos es correcto
XOR de los bytes 2 hasta el último dato, calculado sobre los bytes tal como figuran en el documento y sobre los bytes
con lat/lon corregidos:
Ejemplo
Documento
XOR real con los bytes del documento
XOR con lat/lon corregidos
1 (G7, modo perdido)
4C
24
C6
2 (G2, calidad GPS)
1A
09
EB
3 (base universal)
28
0C
EE
4a ( 0x71 activar)
88
99
99
4b ( 0x71 desactivar)
89
98
98
B. Errores en la especificación de la trama
B1 🔴 La longitud mínima de la telemetría es 18 bytes, no 16
Header 2 + Tipo 1 + ID 2 + Lat 4 + Lon 4 + Bat 1 + Seq 1 + Var 1 + Len 1 + CHK 1 = 18 bytes. El documento dice
"Longitud mínima: 16 bytes" y el código dice "Encabezado común obligatorio (15 bytes)", cuando llega hasta el byte
16.
B2 🔴 El parser de referencia lee fuera del buffer y no valida la trama
En onLoRaPacketReceived :
Acepta len >= 16 y después lee buf[16] . Con 16 bytes eso queda fuera del buffer.
No verifica el checksum.

---

<!-- P?gina 20 -->

20 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
No verifica que len == 18 + extraLen . Un extraLen corrupto o malicioso provoca una lectura fuera de límites
( buf[17] , buf[18] , …).
Esto incumple "Entradas no confiables: toda entrada … de los enlaces inalámbricos debe tratarse como no confiable y
validarse" e "Integridad: los datos inválidos … deben ser detectados y descartados".
B3 🔴 El receptor de comandos también lee sin validar
En procesarComandoRecibido :
No verifica el checksum ni que len == 8 + paramLen .
En case 0x71 lee params[0] sin comprobar que paramLen >= 1 .
En case 0x02 (TRIGGER_BUZZER) ignora el parámetro de duración que define la especificación.
B4 🟠 La trama supone que el collar siempre escucha
El comando "se dispara bajo demanda" y nada define cuándo puede recibir el collar. Eso obliga a tener la radio en
recepción continua (unos 11–12 mA en el SX1278/Ra-01), lo que contradice la variante 1 (Ahorro de energía) y el
requisito de eficiencia. No hay ventana de recepción ni regla de reintento.
B5 🟠 SET_INTERVAL de 1 byte: máximo 255 s
Ovenbird define report_interval_s con rango 5–3600 s (ver plataforma). Con 1 byte no se pueden representar los
valores válidos de la plataforma por encima de 255 s.
B6 🟠 TRIGGER_BUZZER usa milisegundos; Ovenbird usa segundos
El DP de Ovenbird es find_me (0–60, en segundos). La propuesta usa 2 bytes en milisegundos y no define cómo
apagar el aviso (en Ovenbird, find_me = 0 ).
B7 🟠 Los comandos no tienen identificador; el ACK es ambiguo
El ACK repite solo el código del comando. Dos órdenes seguidas del mismo tipo no se pueden distinguir, y un
comando retransmitido se ejecuta dos veces.
El resultado es solo 0x00 / 0xFF . No existe "comando no soportado", y en el código de referencia un comando
desconocido cae en default: break sin responder, así que la unidad no se entera.
Ovenbird necesita que cada comando se confirme ( /v1/bridge/commands/{commandId}/ack ), y los comandos que
no se confirman terminan en expired .
B8 🟠 Un solo bloque de variante por trama, identificado por número de grupo
ID Variante + Longitud Extra admite una sola extensión. Un collar no puede enviar a la vez datos de dos variantes,
por ejemplo modo de energía y calidad de GPS. Además se mezclan dos conceptos distintos: qué grupo fabricó el
collar y qué datos trae la extensión.
B9 🟠 El comando 0x71 pisa el intervalo de reporte
SET_LOST_MODE cambia el intervalo a 5 s y al desactivarse lo "restablece a 60 s", sin importar el valor configurado por el
usuario mediante SET_INTERVAL o report_interval_s , por ejemplo un intervalo largo de ahorro. Tampoco se define
qué pasa si se combinan modo perdido y modo ahorro. Por último, 0x71 no es un DP de Ovenbird: la nube no puede
enviarlo. Solo puede enviar report_interval_s y find_me .
B10 🟠 Falta indicar "sin fix" y la antigüedad de la posición
No hay forma de decir "no tengo posición válida": ¿se manda lat/lon 0,0? Ovenbird admite fix: none | 2d | 3d y
hdop , y el mapa no dibuja fix: none . Tampoco se informa la edad de la última posición. Eso es necesario para
calcular ts en /v1/ingest cuando el GPS no se actualizó.

---

<!-- P?gina 21 -->

21 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
B11 🟠 Secuencia de 8 bits sin manejo de reinicio
Con un intervalo de 5 s la secuencia da la vuelta en unos 21 minutos.
Al reiniciarse el collar vuelve a 0, y la unidad no puede distinguir un reinicio de un duplicado o un replay. Ovenbird
descarta los seq repetidos.
Los comandos no tienen secuencia.
B12 🔴 Sin autenticación de tramas
Cualquier equipo en 433,175 MHz con sync word 0x12 puede inyectar telemetría falsa o comandos, por ejemplo hacer
sonar el buzzer de cualquier collar. El destino broadcast 0xFFFF lo agrava. La consigna exige "cada dispositivo debe
tener identidad y claves propias, que no se compartan entre dispositivos ni entre grupos".
B13 🟠 El checksum XOR de 8 bits es débil
No detecta: errores en el mismo bit de dos bytes distintos, bytes intercambiados de lugar, inserción o eliminación de
bytes 0x00 , ni bytes repetidos de a pares. Una trama corrupta al azar pasa con probabilidad 1/256. Además, la librería
arduino-LoRa trae el CRC de capa física desactivado por defecto ( LoRa.enableCrc() ), y la propuesta no lo exige.
B14 🟠 Device ID sin esquema de asignación
Los 8 grupos comparten frecuencia y sync word, así que todas las unidades oyen todos los collares. Con IDs de 16 bits
elegidos libremente (los ejemplos usan 1001, 1002, 1003) puede haber colisiones entre grupos. Tampoco se define
cómo una unidad sabe cuál es "su" collar (vinculación collar–unidad).
B15 🟡 Sin versión de protocolo
No hay ningún campo de versión. Cualquier cambio futuro del formato base rompe a los receptores viejos sin que
puedan detectarlo.
B16 🟡 El encuadre en RadioSim (serie) es frágil
En LoRa el header AA 55 sobra, porque la radio ya delimita los paquetes. En RadioSim, en cambio, el largo total
depende del tipo (byte 16 en telemetría, byte 6 en comando, fijo en ACK), y AA 55 puede aparecer dentro de los
datos, lo que complica resincronizar el flujo serie.
B17 🟡 Falta fw_version
fw_version es un DP del producto ob.lora.unit y la trama no tiene cómo transportarlo.
C. Afirmaciones incorrectas o exageradas en la justificación
C1 🟡 "Canal ISM estándar libre de colisiones"
Ningún canal ISM está libre de colisiones, y los 8 grupos van a transmitir en el mismo canal.
C2 🟡 Tiempos en el aire y el "×4" de consumo
Con SF7, BW 125 kHz, CR 4/5, preámbulo de 8 y header explícito, los tiempos calculados son:
Caso
Documento
Calculado
Trama base de 18 B
~40 ms
≈ 51 ms
NMEA de 80 B
~170 ms
≈ 144 ms
Relación
×4
≈ ×2,8

---

<!-- P?gina 22 -->

22 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Además, el consumo del collar no lo domina la transmisión: el GPS NEO-6 en seguimiento continuo consume unos 37
mA (111 mW a 3 V, según el product summary de u-blox). La conclusión sí es correcta: no se debe enviar NMEA por
LoRa.
C3 🟡 "Elimina el riesgo de stack overflow"
No usar memoria dinámica evita la fragmentación del heap, pero no evita el desbordamiento de pila. Con 2 KB de
RAM, el riesgo de pila sigue existiendo, por ejemplo por buffers locales grandes.
D. Qué está bien y conviene conservar
Trama binaria compacta, big-endian, sin memoria dinámica.
Coordenadas como int32 × 10⁶, independientes de la representación de punto flotante.
Procesar NMEA en el collar (con TinyGPS++) y no transmitirlo.
Separar una base común obligatoria de extensiones que se pueden ignorar.
Parámetros físicos de LoRa comunes y explícitos (frecuencia, SF, BW, CR, sync word).
Comandos comunes en un rango bajo y comandos de variante en rangos por grupo.

---

<!-- P?gina 23 -->

23 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
7. Registro de decisiones (ADR)
Cada decisión de diseño con alternativas reales quedó registrada como un ADR (Architecture Decision Record) en
docs/adr/ .
ADR 0001 — El collar interpreta NMEA y transmite posición binaria
El GPS entrega sentencias NMEA en texto (de 70 a 85 bytes cada una). El collar las interpreta con TinyGPS++ y
por LoRa envía solo lat/lon como int32 × 10⁶ , junto con el tipo de fix y la edad de la posición. Mandar NMEA
crudo casi triplicaría el tiempo en el aire (unos 144 ms contra unos 51 ms) y no tiene campos para batería, ID ni
secuencia. En simulación, el collar genera NMEA a partir de la ruta GPX y lo pasa por la misma librería, como
exige la consigna.
ADR 0002 — Los comandos se entregan en la ventana posterior a la telemetría, salvo que
el collar anuncie escucha continua
Un collar que escucha siempre consume unos 11–12 mA solo en la radio, lo que impide un modo ahorro real. Por
eso, al estilo de LoRaWAN Clase A, todo collar anuncia en cada telemetría el bit ESCUCHA_CONTINUA . Si está en 0,
la unidad guarda los comandos y los transmite en la ventana de recepción que el collar abre después de cada
telemetría. Los collares de los demás grupos no tienen que cambiar nada: escuchan siempre y ponen el bit en 1.
A todas las unidades se les exige solo respetar ese bit.
Opciones consideradas
Collar siempre escuchando (propuesta original del Grupo 7): con una unidad ajena, nuestro collar en
ahorro perdería los comandos o tendría que escuchar siempre.
CAD con preámbulo largo: obliga a todas las unidades a cambiar su forma de transmitir, y en un canal
compartido por 8 grupos puede gastar más de lo que ahorra.
Consecuencias
En modo ahorro, un comando puede tardar hasta un intervalo de reporte en llegar al collar. El ttlS de los
comandos en Ovenbird tiene que ser mayor que ese intervalo.
ADR 0003 — Extensiones de variante como lista TLV con tipos por rango de grupo
La propuesta del Grupo 7 admitía un único bloque [ID_VARIANTE][LEN][datos] por trama. Lo reemplazamos
por una lista de registros [T][L][V] . Los tipos se asignan por rango ( 0xN0–0xNF para el grupo N, 0x01–0x0F
comunes). Así un collar puede enviar varias extensiones a la vez, y cualquier receptor saltea las que no conoce
usando L . Esto cumple literalmente el requisito de que "toda extensión pueda ser ignorada por quien no la
conozca".

---

<!-- P?gina 24 -->

24 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
ADR 0004 — CRC-16/CCITT-FALSE en la trama en lugar de XOR, y CRC de capa física
LoRa obligatorio
El XOR de 8 bits no detecta bytes intercambiados, ceros agregados ni dos errores en el mismo bit, y deja pasar 1
de cada 256 tramas basura. El CRC-16 detecta todos esos casos y deja pasar 1 de cada 65 536. El ahorro de
energía del XOR es prácticamente nulo:
1 byte más en el aire, que suma 0 o 5 ms según el largo (para la trama base, 0 ms);
unos 0,1 ms de CPU en el Nano, contra unos 60 ms de transmisión;
el consumo lo domina el GPS (unos 37 mA).
Además se exige LoRa.enableCrc() (en arduino-LoRa viene apagado). El CRC de la trama se mantiene porque
RadioSim (puerto serie) no tiene CRC de radio.
Opciones consideradas
XOR (Grupo 7): detección débil y sin ahorro medible.
Solo el CRC de capa física: no cubre RadioSim.
MIC criptográfico, que también detecta corrupción: descartado por KISS (ADR 0005).
ADR 0005 — Sin autenticación (MIC) ni cifrado en el enlace LoRa collar ↔ unidad
Decidimos no autenticar ni cifrar las tramas LoRa (KISS). Es un collar para mascotas: el peor caso de una trama
falsificada es un buzzer que suena, un intervalo cambiado o una posición falsa transitoria. Agregar un MIC
obligaría a definir entre los 8 grupos un procedimiento común para repartir claves entre collar y unidad, que no
entra en dos semanas de trabajo. El requisito de "identidad y claves propias por dispositivo" se cumple en el
tramo unidad ↔ nube: cada unidad obtiene su propio bridgeToken al emparejarse con Ovenbird. Las entradas
de radio se siguen tratando como no confiables: se validan sync, versión, largo, CRC, rangos y Device ID.
Consecuencias
Cualquiera con un módulo de 433 MHz puede inyectar tramas. Es un riesgo aceptado y documentado en el
README. Si se quisiera agregar autenticación más adelante, se puede hacer con un TLV común en una versión
nueva del protocolo.
ADR 0006 — Bit REINICIO en lugar de contador de arranques persistente
La secuencia vive en RAM y vuelve a 0 en cada encendido. Para que la unidad no confunda un reinicio con
duplicados, el collar pone REINICIO = 1 en sus 3 primeras telemetrías después de encender, y la unidad vacía su
historial de secuencias al verlo. Elegimos esto por simplicidad (KISS) frente a un contador de arranques en
EEPROM. El costo es que la marca podría reproducirse para alterar el historial, lo cual es irrelevante sin
autenticación (ADR 0005).
ADR 0007 — La autonomía esperada se calcula en nuestro backend, no en el collar
El catálogo de puntos de datos de ob.lora.unit en Ovenbird es cerrado ( location , battery_pct , link_* ,
collar_online , fw_version ), así que un dato "horas estimadas" enviado por el collar nunca llegaría a la nube. El
backend estima la autonomía en modo normal y en modo ahorro con un modelo de consumo (corriente media
según el intervalo y el perfil de energía) aplicado a battery_pct . Por eso el Grupo 1 no define TLV propios por
ahora, a diferencia de lo que asignaba la propuesta del Grupo 7.

---

<!-- P?gina 25 -->

25 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
ADR 0008 — Contrato REST común entre frontends y backends de todos los grupos
Para que cualquier frontend funcione con cualquier backend, todos implementan un mismo openapi.yaml :
rutas bajo /api/v1 ;
autenticación con JWT Bearer emitido por el backend ( POST /api/v1/auth/register y /login , que
devuelven { accessToken, expiresIn } ), aunque internamente cada grupo use Auth0 u otro mecanismo;
errores en formato RFC 9457 ( application/problem+json );
paginación ?page=&limit= → { data, meta: { page, limit, total } } ;
IDs como string.
Un frontend no puede adaptarse a 8 mecanismos de autenticación ni a 8 formatos de error distintos.
Las variantes se descubren con GET /api/v1/capabilities y sus endpoints se marcan con x-variant . Todo
cliente ignora los campos que no conoce. Así, un frontend ajeno funciona con nuestro backend sin mostrar el
modo ahorro, y el nuestro funciona con un backend ajeno ocultándolo. Borrador del contrato:
docs/contrato/openapi.yaml .
ADR 0009 — El modo ahorro se deduce del intervalo de reporte, sin comando propio
La variante pide un modo de bajo consumo configurable por el usuario. Sin embargo, el único camino entre el
usuario y el collar pasa por Ovenbird, cuyo catálogo cerrado solo deja escribir report_interval_s y find_me :
cualquier otro dato responde 422. Por eso, por convención, un collar que implemente modo ahorro entra en él
cuando su intervalo de reporte es de 100 s o más, y sale cuando es menor. El frontend muestra un interruptor
"Modo ahorro" y el backend lo traduce a un intervalo. Eliminamos el comando 0x11 SET_POWER_MODE que el
Grupo 7 nos había asignado.
Opciones consideradas
Nuestra unidad traduce el intervalo a 0x11 : con la unidad de otro grupo, nuestro collar nunca entraría en
ahorro.
Botón físico en la unidad que envía 0x11 : no es configurable desde la web y agrega un comando que
nadie más emite.
Consecuencias
Funciona con la unidad de cualquier grupo, porque todas reenvían SET_INTERVAL .
Un intervalo corto pedido por otra variante (por ejemplo "mascota perdida", con 5 s) saca al collar del ahorro
sin ninguna regla de prioridad.
El umbral de 100 s queda en la configuración del collar y se puede ajustar.
ADR 0010 — Device ID con prefijo de grupo y vinculación collar ↔ unidad por
configuración
El DEV_ID de 16 bits se forma como (grupo << 8) | número de collar , para que los 8 grupos, que comparten
frecuencia y sync word, no colisionen. La unidad se vincula a un único collar cuyo DEV_ID se carga en su
configuración, sin un procedimiento de vinculación por radio (KISS). Una vinculación automática habría exigido
otra sub-especificación común a todos los grupos (modo de vinculación, tramas de anuncio, confirmación). Para
combinar componentes de distintos grupos alcanza con cambiar un valor de configuración.

---

<!-- P?gina 26 -->

26 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
ADR 0011 — El backend asigna dispositivos al usuario según la vigencia de su código de
emparejamiento
Un dispositivo de Ovenbird no guarda qué código de emparejamiento lo dio de alta: el tipo Device del SDK solo
tiene deviceId , uid , name , createdAt y metadata . Si se listaran todos los dispositivos del tenant, como
sugiere la consigna, un usuario vería los de otros usuarios. Por eso nuestro backend le ofrece a cada usuario solo
los dispositivos sin mascota vinculada que aparecieron mientras estaba vigente su último código (10 minutos).
Al vincular uno, guarda el dueño en nuestra base y en metadata de Ovenbird.
Opciones consideradas
Listar todos los dispositivos sin vincular del tenant: más simple, pero expone datos de otros usuarios y
viola el requisito de acceso.
Consecuencias
Si dos usuarios emparejan dispositivos en los mismos 10 minutos, cada uno ve ambos hasta que alguno los
vincule. Es un riesgo bajo y aceptado.
Una reactivación del mismo UID conserva su createdAt original y no aparecería en la ventana. En ese caso
se desvincula y se vuelve a emparejar.

---

<!-- P?gina 27 -->

27 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
8. Glosario
Términos del dominio que usamos con un único significado en todo el proyecto. La columna «Evitar» lista los
sinónimos que generan confusión.
Dispositivos
Término
Definición
Evitar
Collar
La parte que lleva la mascota (Arduino Nano, GPS y LoRa). Mide su
posición y la reporta a su Unidad.
tag, tracker, nodo
Unidad
La parte que tiene el usuario (ESP32 con LoRa y BLE). Recibe del
Collar y hace de puente hacia la app Ovenbird Smart.
gateway, base, receptor,
unidad de usuario
Device ID
El número de 16 bits que identifica a un Collar dentro del protocolo
LoRa, compuesto por el número de grupo y el número de collar. No
es el deviceId de Ovenbird.
ID del collar, UID
Vinculación
La asociación de una Unidad con el único Collar cuyas Tramas
acepta.
emparejamiento (es otra
cosa), pairing, enlace
Emparejamiento
El alta de una Unidad en Ovenbird mediante el código de un solo
uso que genera el backend y se ingresa en la app.
vinculación (es otra cosa),
registro, activación
Protocolo collar ↔ unidad
Término
Definición
Evitar
Trama
Un paquete del protocolo collar ↔ unidad. Hay tres tipos:
Telemetría, Comando y Confirmación.
paquete, mensaje, frame
Telemetría
La Trama periódica del Collar a la Unidad con posición, batería y
estado.
reporte, uplink
Comando
Una Trama de la Unidad a un Collar que le pide una acción.
orden, downlink
Confirmación
La Trama con que el Collar responde a un Comando, indicando su
resultado.
respuesta, ACK (como
nombre del concepto; se
acepta como abreviatura del
tipo de Trama)
Extensión
Un dato opcional que viaja al final de una Telemetría y que puede
ignorar quien no lo conoce.
datos de variante, bloque
extra
Intervalo de reporte
El tiempo entre dos Telemetrías consecutivas de un Collar.
cadencia, período, frecuencia
Ventana de recepción
El lapso posterior a cada Telemetría en el que un Collar que no tiene
Escucha continua puede recibir Comandos.
RX window, slot
Escucha continua
La condición de un Collar que puede recibir Comandos en cualquier
momento.
modo siempre encendido
Fix
La posición válida que calculó el GPS, de tipo 2D o 3D. "Sin fix"
significa que no hay posición válida.
lock, señal GPS
Edad del fix
El tiempo transcurrido desde que se midió la posición informada.
antigüedad, timestamp del
GPS

---

<!-- P?gina 28 -->

28 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Término
Definición
Evitar
Reinicio
Un encendido del Collar después del cual su secuencia de
Telemetrías vuelve a empezar.
reset, reboot
Energía (variante del Grupo 1)
Término
Definición
Evitar
Modo ahorro
El modo de funcionamiento del Collar que reduce el consumo, a
costa de posiciones menos frecuentes y de Comandos más
demorados. El Collar lo adopta por sí mismo cuando su Intervalo de
reporte es largo; no se ordena directamente.
bajo consumo, power save,
modo eco
Modo normal
El modo de funcionamiento del Collar fuera del Modo ahorro.
modo estándar
Autonomía
El tiempo que se espera que dure la batería del Collar en un modo
dado, a partir de su carga actual.
duración, horas estimadas
Plataforma
Término
Definición
Evitar
Variante
La funcionalidad adicional asignada a cada grupo sobre el producto
común.
feature, extensión (Extensión
es otra cosa)
Punto de datos (DP)
Un dato con nombre del catálogo cerrado de Ovenbird para un
producto, como battery_pct o report_interval_s .
atributo, propiedad
Acuerdo común
El documento, vigente para todos los grupos, que fija el protocolo
collar ↔ unidad y el contrato frontend ↔ backend.
estándar, spec compartida

---

<!-- P?gina 29 -->

29 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Anexo A Conceptos técnicos explicados desde cero
Documento de apoyo para leer el protocolo collar ↔ unidad y el contrato frontend ↔ backend sin conocimientos
previos. Cada concepto responde tres preguntas: qué es, un ejemplo, y por qué nos importa.
Radio y GPS
LoRa
Qué es: una técnica de radio para mandar pocos datos a mucha distancia con muy poco consumo. Los módulos
SX1278 / Ra-01 la implementan en 433 MHz. Cada transmisión es un paquete independiente: la radio sabe dónde
empieza y dónde termina. Por qué importa: cada byte que mandamos cuesta tiempo de aire, y el tiempo de aire
cuesta batería.
Spreading Factor (SF), ancho de banda (BW) y Coding Rate (CR)
Qué son: los tres parámetros que definen qué tan "lento y robusto" se transmite.
SF (7 a 12): cuánto se estira cada símbolo. SF7 es rápido y de menor alcance; SF12 es unas 30 veces más lento y
llega más lejos.
BW (125 kHz): cuánto espectro ocupa la señal. Más ancho de banda significa más velocidad.
CR (4/5): cuántos bits de corrección de errores se agregan. 4/5 significa 1 bit extra cada 4.
Por qué importa: los dos extremos tienen que usar exactamente los mismos valores, o no se escuchan. Por eso
están fijados en el acuerdo.
Sync word
Qué es: un byte que la radio agrega y verifica por hardware. Los paquetes con otro sync word se ignoran sin despertar
al microcontrolador. No es seguridad: todos los grupos usan 0x12 .
Tiempo en el aire (Time on Air, ToA)
Qué es: cuánto tarda en transmitirse un paquete. Con SF7 y 125 kHz, nuestra telemetría de 23 bytes tarda unos 62 ms.
La carga útil se transmite en bloques de unos 3,5 bytes, así que agregar 1 byte suma 0 o 5 ms según dónde caiga. Por
qué importa: mientras transmite, el módulo consume decenas de mA. Además, con 8 grupos en el mismo canal,
cuanto más largo es el paquete, más probable es que dos se pisen (colisión).
Recepción continua vs. radio dormida
Qué es: el SX1278 escuchando permanentemente consume unos 11–12 mA; dormido, unos 0,2 µA, unas 50 000 veces
menos. Por qué importa: es la base de nuestra variante. Un collar que escucha siempre nunca puede durar mucho,
por más que apague el resto.
Clase A de LoRaWAN (ventana de recepción)
Qué es: la forma estándar en que los dispositivos LoRaWAN a batería reciben órdenes. El dispositivo solo escucha
durante un instante después de transmitir; el resto del tiempo duerme la radio. La red guarda las órdenes y las
manda justo en esa ventana. Ejemplo: el collar manda la telemetría a las 14:00:00.000 y escucha hasta las 14:00:00.500.
Si el usuario pidió "hacé sonar el buzzer" a las 13:58, la unidad lo tenía guardado y lo manda a las 14:00:00.050. Costo:
el comando puede tardar hasta un intervalo de reporte en llegar.

---

<!-- P?gina 30 -->

30 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
CAD (Channel Activity Detection)
Qué es: el SX1278 puede despertarse unos milisegundos, mirar si "alguien está transmitiendo" y volver a dormir. Con
un preámbulo largo del lado del emisor, sirve para escuchar "a intervalos". Por qué no lo usamos: obliga a todas las
unidades a transmitir preámbulos largos, y con 8 grupos en el mismo canal puede gastar más de lo que ahorra.
GPS, NMEA y fix
Qué es NMEA: el texto que el módulo GPS (NEO-6M) manda por su puerto serie, una línea por sentencia:
$GPRMC,140000.00,A,3436.22332,S,05822.89552,W,0.5,,211126,,,A*6C
RMC trae la posición y si es válida ( A = válida, V = no).
GGA trae el tipo de fix, los satélites y el HDOP.
El *6C final es un checksum: si no coincide, la librería descarta la línea.
Qué es el fix: "tengo posición". 2D = lat/lon sin altura (3 satélites). 3D = con altura (4 o más satélites). none = no hay
posición válida.
HDOP: un número que indica qué tan buena es la geometría de los satélites. Cuanto más bajo, mejor: 1 es muy bueno,
más de 5 es dudoso.
Por qué importa: el collar interpreta NMEA con TinyGPS++ y manda por LoRa solo números binarios. En simulación,
el collar genera las líneas NMEA desde la ruta grabada y se las pasa a la misma librería. Ver ADR 0001.
Edad del fix
Qué es: cuántos segundos pasaron desde que se midió la posición que se está informando. Por qué importa: en
modo ahorro el GPS se apaga, y una telemetría puede traer una posición de hace un par de minutos. La unidad calcula
la hora real de esa posición ( ts = ahora − edad ) para Ovenbird.
Formato de la trama
Trama, encabezado y cuerpo
Qué es: una trama es el paquete de bytes que viaja por la radio. El encabezado es la parte que todas las tramas tienen
igual (sync, versión, tipo, largo, ID); el cuerpo cambia según el tipo.
Big-endian
Qué es: el orden en que se escriben los números de más de un byte. Big-endian pone primero el byte más
significativo, igual que cuando escribimos números en papel. Ejemplo: 600 = 0x0258 se transmite 02 58 . En little-
endian sería 58 02 . Por qué importa: el Nano (AVR) y el ESP32 guardan los números en memoria en little-endian. Si
alguien copia la memoria tal cual en vez de armar los bytes a mano, el otro lado lee cualquier cosa.
Enteros escalados (× 10⁶)
Qué es: en lugar de mandar -34.603722 como float , se manda el entero -34603722 . Por qué importa: el float
del Nano tiene unos 7 dígitos de precisión y su formato en bytes puede variar entre plataformas; un entero de 32 bits
se lee igual en todos lados. 10⁻⁶ grados equivale a unos 11 cm.
Bits de flags
Qué es: usar cada bit de un byte como un sí/no independiente. Un byte alcanza para 8 indicadores. Ejemplo: FLAGS =
0x1A = 0001 1010 → bits 0–1 = 10 (fix 3D), bit 3 = 1 (modo ahorro), bit 4 = 1 (reinicio). En C: bool ahorro = flags &
(1 << 3);

---

<!-- P?gina 31 -->

31 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Versión de protocolo
Qué es: un byte que indica con qué edición del formato se armó la trama. Si un día cambiamos la base, una unidad
que solo entiende la v1 descarta limpiamente una trama v2, en vez de interpretar basura.
TLV (Tipo – Longitud – Valor)
Qué es: una forma de agregar datos opcionales en la que cada dato lleva su propio tipo y su propio largo:
[T][L][V V V]  [T][L][V V]  ...
Por qué funciona para la interoperabilidad: quien no conoce un tipo igual sabe cuántos bytes saltar ( L ), y sigue
leyendo el siguiente. Una unidad del Grupo 5 que recibe un TLV del Grupo 2 lo saltea sin romperse. Ejemplo: 20 02 08
0C = tipo 0x20 (calidad GPS), largo 2, valor = 8 satélites y HDOP 1.2. Dónde se usa: opciones de TCP/IP, Cayenne LPP
(LoRaWAN), certificados X.509, BLE. Ver ADR 0003.
Integridad y seguridad
Checksum XOR
Qué es: combinar todos los bytes con XOR ( ^ ) y mandar el resultado. Es una paridad por columna: cada bit indica si
hubo una cantidad par o impar de unos en esa posición. Qué no detecta:
Error
Ejemplo
¿Lo detecta el XOR?
Dos bits cambiados en la misma posición de dos bytes distintos
0x01, 0x00 → 0x00, 0x01
No
Dos bytes intercambiados de lugar
12 34 → 34 12
No
Un byte 0x00 agregado o perdido
12 34 → 12 00 34
No
Basura aleatoria
—
Pasa 1 de cada 256 tramas
CRC (Cyclic Redundancy Check)
Qué es: un "resumen" calculado tratando los bytes como un polinomio y dividiéndolo por otro polinomio fijo. El resto
de esa división es el CRC. Qué detecta un CRC-16: todos los errores de 1 y 2 bits, toda cantidad impar de bits
erróneos, toda ráfaga de hasta 16 bits seguidos, el reordenamiento y los ceros agregados. Basura aleatoria: pasa 1 de
cada 65 536 tramas. Costo: 2 bytes en lugar de 1, y unos 0,1 ms de CPU en el Nano. Ver ADR 0004. Variante elegida:
CRC-16/CCITT-FALSE (polinomio 0x1021 , valor inicial 0xFFFF ). Cualquier implementación correcta da 0x29B1 para el
texto 123456789 ; sirve para probar la propia.
CRC de capa física LoRa
Qué es: un CRC que el propio chip LoRa agrega y verifica. En la librería arduino-LoRa viene apagado por defecto, así
que hay que llamar a LoRa.enableCrc() . Tampoco existe en RadioSim (puerto serie), por eso la trama lleva el suyo.
MIC (Message Integrity Code)
Qué es: un "CRC con contraseña": solo puede calcularlo quien conoce una clave secreta. Sirve para impedir que alguien
fabrique o modifique tramas. LoRaWAN usa uno de 4 bytes. Decisión: no lo usamos (KISS). Ver ADR 0005.
Número de secuencia
Qué es: un contador que el emisor aumenta en cada trama. Para qué sirve: si llega la 20 dos veces, es un duplicado y
se descarta. Si después de la 20 llega la 23, se perdieron dos (trazabilidad).

---

<!-- P?gina 32 -->

32 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Idempotencia (CMD_ID)
Qué es: que ejecutar algo dos veces tenga el mismo efecto que ejecutarlo una vez. Ejemplo: la unidad manda "sonar
10 s", el collar lo ejecuta, pero el ACK se pierde. La unidad reintenta con el mismo CMD_ID . El collar reconoce el ID, no
vuelve a sonar y reenvía el ACK.
ACK (confirmación)
Qué es: la respuesta del collar diciendo "recibí el comando X y el resultado fue Y". Ovenbird necesita cada
confirmación para marcar el comando como ok o error ; si no llega, el comando termina en expired .
Plataforma y API web
Punto de datos (DP)
Qué es: cada dato con nombre que Ovenbird conoce para un producto, como battery_pct o report_interval_s . La
lista es cerrada: lo que no está en el catálogo, la nube lo rechaza. Ver Ovenbird.
OpenAPI / Swagger
Qué es: un archivo ( openapi.yaml ) que describe una API REST: rutas, métodos, qué recibe y qué devuelve cada una.
Swagger es la página web que se genera a partir de ese archivo. Por qué importa: si los 8 backends cumplen el
mismo archivo, cualquier frontend funciona con cualquiera de ellos.
Versionado de la API ( /api/v1 )
Qué es: poner la versión en la ruta. Permite publicar /api/v2 sin romper a los frontends que usan v1 .
Problem Details (RFC 9457)
Qué es: un formato estándar para los errores HTTP:
{ "type": "about:blank", "title": "Not Found", "status": 404, "detail": "La mascota no existe" }
Por qué importa: cualquier frontend puede mostrar el error de cualquier backend sin conocerlo.
Paginación
Qué es: devolver una lista grande de a partes: GET /api/v1/pets?page=2&limit=20 → { "data": [...], "meta": {
"page": 2, "limit": 20, "total": 57 } } .
JWT Bearer
Qué es: un token firmado que el backend entrega al iniciar sesión. El frontend lo manda en cada pedido con el
encabezado Authorization: Bearer <token> . El backend verifica la firma y sabe quién es el usuario sin consultar la
base de datos.

---

<!-- P?gina 33 -->

33 / 33
Grupo 1 — Acuerdo de interoperabilidad (borrador)
Anexo B Fuentes
Plataforma Ovenbird IoT Cloud
Documentación de la plataforma: https://iotplatform.ovenbirdconsulting.com.ar/plataforma
Productos y puntos de datos: https://iotplatform.ovenbirdconsulting.com.ar/plataforma/productos
MQTT (formato de reportes): https://iotplatform.ovenbirdconsulting.com.ar/plataforma/mqtt
Referencia de API: https://iotplatform.ovenbirdconsulting.com.ar/plataforma/api
Contrato OpenAPI: https://iotplatform.ovenbirdconsulting.com.ar/openapi.json
SDK Node.js ( @ovenbird/node 1.0.0, tipos revisados): https://iotplatform.ovenbirdconsulting.com.ar/plataforma/no
de
LoRa y radio
Semtech — LoRaWAN Class A devices: https://lora-developers.semtech.com/library/tech-papers-and-guides/loraw
an-class-a-devices
The Things Network — Device classes: https://www.thethingsnetwork.org/docs/lorawan/classes/
Semtech — Channel Activity Detection: https://lora-developers.semtech.com/documentation/tech-papers-and-gui
des/channel-activity-detection-ensuring-your-lora-packets-are-sent/
Ai-Thinker — Ra-01 y manual Ra-01/Ra-02: https://docs.ai-thinker.com/en/Ra-01/ · https://docs.ai-thinker.com/en/l
ora/man
Datasheet SX1276/77/78 (corrientes de TX): https://cdn.sparkfun.com/assets/7/7/3/2/2/SX1276_Datasheet.pdf
arduino-LoRa — API (CRC desactivado por defecto): https://github.com/sandeepmistry/arduino-LoRa/blob/master/
API.md
Cayenne LPP (formato TLV en LoRaWAN): https://developers.mydevices.com/docs/lorawan/cayenne-lpp
GPS
u-blox NEO-6 — product summary (consumo): https://content.u-blox.com/sites/default/files/products/documents/
NEO-6V_ProductSummary_%28UBX-13003578%29.pdf
u-blox — Low power tracking white paper: https://content.u-blox.com/sites/default/files/Low-power-tracking-appli
cations_WhitePaper_UBX-21014570(1).pdf
u-blox 6 Receiver Description and Protocol Specification: https://microcontroller-course.web.cern.ch/Project_Materi
al/resources/u-blox6_ReceiverDescrProtSpec_GPS.G6-SW-10018_Public.pdf
Arduino Nano y consumo
Arduino Forum — Nano en proyectos a batería: https://forum.arduino.cc/t/guide-using-arduino-nano-for-battery-
powered-projects/402598
SparkFun — Reducing Arduino Power Consumption: https://learn.sparkfun.com/tutorials/reducing-arduino-power-
consumption/all
Estándares web
RFC 9457 — Problem Details for HTTP APIs: https://www.rfc-editor.org/rfc/rfc9457
OpenAPI 3.1: https://spec.openapis.org/oas/v3.1.0
