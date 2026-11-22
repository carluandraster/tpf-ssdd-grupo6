> [!WARNING]
> **DOCUMENTO DEPRECADO.** No utilizar como especificación ni referencia para implementación.
> El único documento de interfaces vigente en esta carpeta es [`ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md`](./ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) (acuerdo completo consensuado entre grupos; recordar que nosotros somos el **Grupo 6**, variante `sharing-roles`).

# Propuesta de Interoperabilidad — Grupo 4 (*Buscar y guiar*)

**Estado:** Propuesta del Grupo 4 para consensuar con el resto de los grupos.  
**Base:** Consenso de los Grupos 1 y 2 (`COMPATIBILIDAD_grupo1.md` y `COMPATIBILIDAD_grupo2.md`), completado con los requisitos de `TP FINAL CONSIGNA v1.4.md` y la especificación publicada de Ovenbird IoT Cloud (`ovenbird-cloud-docs.md`, incluido el Perfil BLE v1).  
**Alcance:** Exclusivamente las dos interfaces acordadas entre grupos:
1. **Interfaz 1:** Protocolo **LoRa** (y `RadioSim`) entre Dispositivo 1 (**Collar**) y Dispositivo 2 (**Unidad**).
2. **Interfaz 2:** API **REST** entre **Backend** (NestJS) y **Frontend** (Next.js).

> **Convención de este documento:** Todo lo que no lleve la etiqueta **`[PARTICULAR GRUPO 4]`** forma parte del **acuerdo común obligatorio para todos los grupos**. Lo propio de nuestra variante (*Buscar y guiar*, `find-and-guide`) está explícitamente aislado y no rompe la compatibilidad con ningún otro grupo.

---

# PARTE I — INTERFAZ 1: Protocolo Collar ↔ Unidad (v1)

> **Alcance:** **COMÚN PARA TODOS LOS GRUPOS.**  
> Adopta la trama binaria v1 propuesta por el Grupo 1 (100% compatible bit a bit en encabezados, telemetría base, comandos y CRC-16) y completa los puntos que habían quedado abiertos (`RadioSim`, criterio de `collar_online`, reglas de seguridad de `FIND_ME` y alineación con el Perfil BLE v1).

## 1. Parámetros físicos LoRa (433 MHz) y `RadioSim`

| Parámetro | Valor obligatorio |
| --- | --- |
| Frecuencia | `433.175 MHz` |
| Ancho de banda (BW) | `125 kHz` |
| Spreading Factor (SF) | `SF7` |
| Coding Rate (CR) | `4/5` |
| Sync word | `0x12` |
| Potencia TX | `14 dBm` |
| Preámbulo | `8` símbolos |
| CRC de capa física | **Activado obligatoriamente** (`LoRa.enableCrc()`) |

### Capa `Radio` y simulación (`RadioSim`)
La consigna exige aislar el hardware detrás de una capa `Radio` con dos implementaciones (`RadioLoRa` y `RadioSim`). Para que el collar simulado de un grupo pueda probarse con la unidad simulada de otro:
- **Transporte serie en `RadioSim`:** `115200 bps`, `8N1`, envío de los bytes **crudos** de la trama (sin envoltorio extra).
- **Re-sincronización en flujo serie:** el receptor busca `SYNC = AA 55`, lee `LEN` (byte 4), valida `12 ≤ LEN ≤ 64`, lee hasta completar `LEN` bytes y verifica `CRC-16`. Si falla el CRC, descarta el primer byte y vuelve a buscar `AA 55` (evita desincronización si `AA 55` aparece dentro del payload).

---

## 2. Reglas generales y validación obligatoria

- **Orden de bytes:** **big-endian** en todos los campos multibyte.
- **Tamaño máximo de trama:** `64` bytes.
- **GPS / NMEA:** el collar procesa NMEA internamente (con `TinyGPS++` u equivalente) y transmite únicamente posición binaria escalada. Nunca viaja texto NMEA por LoRa.
- **Entradas no confiables (orden de validación estricto):** todo receptor valida en este orden y descarta al primer fallo sin leer fuera de límites:
  1. `SYNC == 0xAA 0x55`
  2. `VER == 0x01`
  3. `LEN == bytes_recibidos` y `12 ≤ LEN ≤ 64`
  4. `CRC-16/CCITT-FALSE` válido sobre los bytes `[2 .. LEN-3]`
  5. `TYPE` conocido (`0x01`, `0x02` o `0x03`)
  6. `DEV_ID` coincide con el collar vinculado (en Unidad) o con el ID propio (en Collar)
  7. Largo mínimo del cuerpo válido para `TYPE` y todos los TLV (o `PLEN`) estrictamente dentro de `LEN - 2`.
- **Campos/bits reservados:** se transmiten en `0` y se ignoran al recibir.

### Esquema de `DEV_ID` y vinculación collar ↔ unidad
- **Formato:** `DEV_ID (u16) = (numero_grupo << 8) | numero_collar`.
  - Ejemplo Grupo 4, collar 1: `0x0401`.
  - Valores con byte alto `0x00` o `> 0x08` quedan reservados. No existe broadcast (`0xFFFF`).
- **Vinculación:** el `DEV_ID` del collar y el `DEV_ID` esperado por la unidad se configuran por parámetro/configuración (nunca hardcodeados en la lógica). Para pruebas cruzadas basta configurar en la unidad el `DEV_ID` del collar de otro grupo.

---

## 3. Encabezado común (7 bytes) y CRC final (2 bytes)

| Offset | Campo | Tipo | Descripción |
| --- | --- | --- | --- |
| `0–1` | `SYNC` | `u8[2]` | `AA 55` (marca de inicio, imprescindible para `RadioSim`). |
| `2` | `VER` | `u8` | Versión del protocolo: `0x01`. |
| `3` | `TYPE` | `u8` | `0x01` Telemetría · `0x02` Comando · `0x03` Confirmación (`ACK`). |
| `4` | `LEN` | `u8` | Largo total de la trama en bytes (incluye `SYNC` y `CRC`). |
| `5–6` | `DEV_ID` | `u16` | ID del collar (origen en `0x01`/`0x03`, destino en `0x02`). |
| `7 .. LEN-3` | `BODY` | — | Cuerpo específico según `TYPE`. |
| `LEN-2 .. LEN-1` | `CRC` | `u16` | `CRC-16/CCITT-FALSE` (polinomio `0x1021`, init `0xFFFF`, sin reflexión ni XOR final) sobre los bytes `2 .. LEN-3`. Vector de verificación: `CRC("123456789") = 0x29B1`. |

---

## 4. Telemetría — `TYPE 0x01` (Collar → Unidad)

**Largo base:** `23` bytes (`7` header + `14` cuerpo + `2` CRC) + `0..N` extensiones TLV.

| Offset | Campo | Tipo | Descripción |
| --- | --- | --- | --- |
| `7–8` | `SEQ` | `u16` | Secuencia del collar. Inicia en `0` al encender e incrementa en `1` por telemetría (wrap en `65535`). |
| `9` | `FLAGS` | `u8` | Bits de estado (ver tabla abajo). |
| `10–13` | `LAT` | `i32` | Latitud en grados × `10⁶`. Debe ser `0` si `FIX = 0 (none)`. |
| `14–17` | `LON` | `i32` | Longitud en grados × `10⁶`. Debe ser `0` si `FIX = 0 (none)`. |
| `18` | `BAT` | `u8` | Batería `0–100` %. `0xFF` = desconocida. |
| `19–20` | `FIX_AGE` | `u16` | Segundos transcurridos desde que el collar obtuvo la posición informada. `0xFFFF` = nunca hubo fix (o `≥ 65535 s`). |
| `21 .. LEN-3` | `TLV...` | — | Cero o más extensiones opcionales (§4.2). |

### 4.1 Bits de `FLAGS`

| Bits | Nombre | Significado |
| --- | --- | --- |
| `0–1` | `FIX` | `0` = `none` · `1` = `2D` · `2` = `3D` · `3` = reservado. |
| `2` | `ESCUCHA_CONTINUA` | `1` = radio siempre en RX (acepta comandos en cualquier momento). `0` = solo recibe en ventana RX post-telemetría (§6.1). |
| `3` | `MODO_AHORRO` | `1` = collar operando en modo ahorro. `0` = modo normal. |
| `4` | `REINICIO` | `1` en las primeras `3` telemetrías tras un encendido/reset del collar; luego `0`. |
| `5–7` | `—` | Reservados (`0`). |

### 4.2 Extensiones TLV

Formato secuencial: `[T: u8][L: u8][V: u8 × L]`.  
Si un receptor desconoce `T`, **salta `L` bytes** y continúa. Si `offset + 2 + L > LEN - 2`, la trama entera se descarta por malformada.

**Rangos de `T`:** `0x00` reservado · `0x01–0x0F` comunes · `0xN0–0xNF` exclusivos del Grupo `N` (`0x40–0x4F` Grupo 4) · `0x90–0xFF` reservados.

| `T` | Nombre | `L` | Valor | Alcance | Descripción |
| --- | --- | --- | --- | --- | --- |
| `0x01` | `FW_VERSION` | `3` | `major: u8, minor: u8, patch: u8` | **Común** | Se incluye cuando `REINICIO = 1` y en respuesta a `REQUEST_TELEMETRY`. Se mapea al DP `fw_version` (`"major.minor.patch"`). |
| `0x20` | `GPS_QUALITY` *(sugerencia a confirmar con G2)* | `3` | `sats: u8, hdop_x100: u16` | Grupo 2 | *Nota:* G1 sugirió `hdop×10 (u8)`. Proponemos `hdop_x100 (u16, 0xFFFF=desconocido)` para coincidir sin pérdida con `ob_location_t.hdop_x100` del Perfil BLE v1. |

---

## 5. Comando (`TYPE 0x02`) y Confirmación (`TYPE 0x03`)

### 5.1 Comando — `TYPE 0x02` (Unidad → Collar)

| Offset | Campo | Tipo | Descripción |
| --- | --- | --- | --- |
| `7` | `CMD_ID` | `u8` | Identificador secuencial asignado por la Unidad (`+1` por comando nuevo; las retransmisiones repiten el mismo `CMD_ID`). |
| `8` | `CMD_CODE` | `u8` | Código del comando (§5.3). |
| `9` | `PLEN` | `u8` | Largo de `PARAMS` en bytes (`LEN == 12 + PLEN`). |
| `10 .. 10+PLEN-1` | `PARAMS` | `u8[PLEN]` | Parámetros en big-endian. |

### 5.2 Confirmación (`ACK`) — `TYPE 0x03` (Collar → Unidad)

**Largo fijo:** `12` bytes. Todo comando dirigido al collar **debe** responderse con un `ACK` (incluso códigos desconocidos → `UNSUPPORTED`).

| Offset | Campo | Tipo | Descripción |
| --- | --- | --- | --- |
| `7` | `CMD_ID` | `u8` | `CMD_ID` del comando confirmado. |
| `8` | `CMD_CODE` | `u8` | `CMD_CODE` del comando confirmado. |
| `9` | `RESULT` | `u8` | Código de resultado (tabla abajo). |

| `RESULT` | Nombre | Significado |
| --- | --- | --- |
| `0x00` | `OK` | Ejecutado / iniciado correctamente. |
| `0x01` | `UNSUPPORTED` | `CMD_CODE` desconocido por el collar. |
| `0x02` | `INVALID_PARAM` | `PLEN` incorrecto o valor fuera de rango. |
| `0x03` | `FAILED` | Comando conocido y válido, pero falló al ejecutarse. |

### 5.3 Catálogo común de comandos

**Rangos de `CMD_CODE`:** `0x00` reservado · `0x01–0x0F` comunes · `0xN0–0xNF` del Grupo `N` · `0x90–0xFF` reservados.

| Código | Nombre | Origen Ovenbird (DP) | `PLEN` | Parámetros | Obligatorio | Comportamiento requerido |
| --- | --- | --- | --- | --- | --- | --- |
| `0x01` | `SET_INTERVAL` | `report_interval_s` | `2` | `u16` segundos (`5–3600`) | **Sí** | Cambia el intervalo de reporte. Si `< 5` o `> 3600` → `INVALID_PARAM`. |
| `0x02` | `FIND_ME` | `find_me` | `1` | `u8` segundos (`0–60`) | **Sí** | Activa buzzer y LED durante `N` s (`0` = apaga de inmediato). Si `> 60` → `INVALID_PARAM`. Responde `ACK OK` **al iniciar**, no al terminar. Si llega otro `FIND_ME` mientras suena, actualiza el temporizador restante y responde `OK`. Por **estado seguro**, el temporizador local siempre apaga buzzer/LED al vencer `N` s. |
| `0x03` | `REQUEST_TELEMETRY` | Unidad (arranque / reconexión BLE) | `0` | — | **Sí** | Responde `ACK OK` y envía enseguida una telemetría (incluyendo TLV `0x01 FW_VERSION`). |

> **Nota sobre Ovenbird Cloud:** El catálogo de escritura de `ob.lora.unit` es cerrado (`report_interval_s` y `find_me`). Ningún comando propietario de grupo puede originarse desde la nube hacia la unidad por BLE.

---

## 6. Comportamiento temporal e interoperabilidad

### 6.1 Ventana de recepción y cola de comandos
- **Collar con `ESCUCHA_CONTINUA = 1`:** puede recibir comandos en cualquier instante.
- **Collar con `ESCUCHA_CONTINUA = 0` (ej. modo ahorro del Grupo 1):** inmediatamente tras transmitir una telemetría, abre una ventana RX de **`500 ms`**. Si recibe un comando válido, envía el `ACK` y extiende la ventana otros `500 ms` para recibir el siguiente comando en cola; luego vuelve a dormir la radio.
- **Unidad (obligatorio para todos los grupos):** mantiene una cola de comandos pendientes (capacidad mínima recomendada: **4 comandos**).
  - Si el último `FLAGS.ESCUCHA_CONTINUA` conocido es `1`, transmite de inmediato.
  - Si es `0`, espera la próxima telemetría válida y transmite el primer comando en cola dentro de los **`100 ms`** posteriores a recibirla.

### 6.2 Reintentos e idempotencia
- Si la Unidad no recibe `ACK`, reintenta con el **mismo `CMD_ID`**:
  - Con `ESCUCHA_CONTINUA = 1`: hasta `3` intentos espaciados cada `1 s`.
  - Con `ESCUCHA_CONTINUA = 0`: en cada ventana RX siguiente hasta agotar el tiempo de espera del comando (ver `CONSIDERACIONES_BLE.md`).
- El Collar memoriza al menos el último `(CMD_ID, CMD_CODE, RESULT)` ejecutado. Si recibe nuevamente el mismo `CMD_ID`, **no re-ejecuta** la acción y reenvía el `ACK` con el resultado guardado.

### 6.3 Secuencia, duplicados y reinicios
- La Unidad descarta telemetrías cuyo `SEQ` coincida con alguno de los últimos `4` `SEQ` válidos recibidos.
- Si llega `REINICIO = 1`, la Unidad limpia su historial de `SEQ` recientes y registra el reinicio en logs de diagnóstico.
- Si `SEQ` salta más de `1` (módulo `65536`), la Unidad contabiliza paquetes perdidos para diagnóstico.
- **Hacia BLE / Ovenbird:** la Unidad **no** reenvía el `SEQ` crudo del collar directamente a `STATUS.seq` (evita que Ovenbird descarte datos tras un reinicio del collar); mantiene su propio contador monotónico (ver `CONSIDERACIONES_BLE.md`).

### 6.4 Criterio común de `collar_online` (pérdida de enlace)
Para evitar falsos "desconectado" al interoperar con collares en modo ahorro (ej. reporte cada `150 s` del Grupo 1):
- La Unidad marca `collar_online = true` al recibir una telemetría o `ACK` válido.
- La Unidad marca `collar_online = false` si transcurre `T_offline` sin recibir tramas válidas del collar:
  - Si la Unidad conoce el intervalo activo `I` (por último `SET_INTERVAL` confirmado): `T_offline = max(2 × I + 30 s, 60 s)`.
  - Si no conoce `I` (recién encendida): `60 s` si el último `MODO_AHORRO == 0`, o `360 s` si `MODO_AHORRO == 1`.

### 6.5 Convención de modo ahorro (compatibilidad con Grupo 1)
- Un collar que implemente modo ahorro lo activa cuando recibe `SET_INTERVAL ≥ 100 s` y lo desactiva con `< 100 s`. Los collares sin modo ahorro simplemente aplican el intervalo pedido y mantienen `MODO_AHORRO = 0` y `ESCUCHA_CONTINUA = 1`.

---

## 7. Vectores de prueba verificados (`CRC-16/CCITT-FALSE`)

Coordenadas de ejemplo: `lat = -34.603722` (`-34603722 = FD EF FD 36`), `lon = -58.381592` (`-58381592 = FC 85 2A E8`). Todos los CRC fueron verificados por script contra `CRC("123456789") = 0x29B1`.

| ID | Caso | Trama hexadecimal |
| --- | --- | --- |
| `T1` | Telemetría base (`DEV_ID 0x0401`, `SEQ 1`, fix 3D + escucha continua `0x06`, bat `85%`, `FIX_AGE 2 s`) | `AA 55 01 01 17 04 01 00 01 06 FD EF FD 36 FC 85 2A E8 55 00 02 CD 69` |
| `T2` | Telemetría sin fix (`DEV_ID 0x0401`, `SEQ 2`, fix none + escucha continua `0x04`, bat `84%`, `FIX_AGE 0xFFFF`) | `AA 55 01 01 17 04 01 00 02 04 00 00 00 00 00 00 00 00 54 FF FF C7 DD` |
| `T3` | Primera telemetría tras reinicio + TLV `FW_VERSION 1.0.0` (`DEV_ID 0x0401`, `SEQ 0`, `FLAGS 0x16`, bat `100%`, `FIX_AGE 0 s`) | `AA 55 01 01 1C 04 01 00 00 16 FD EF FD 36 FC 85 2A E8 64 00 00 01 03 01 00 00 32 6E` |
| `C1` | `SET_INTERVAL 15 s` (`DEV_ID 0x0401`, `CMD_ID 1`) | `AA 55 01 02 0E 04 01 01 01 02 00 0F 11 06` |
| `C2` | `FIND_ME 10 s` (`DEV_ID 0x0401`, `CMD_ID 2`) | `AA 55 01 02 0D 04 01 02 02 01 0A 2B 7E` |
| `C3` | `FIND_ME 0 s` — apagar (`DEV_ID 0x0401`, `CMD_ID 3`) | `AA 55 01 02 0D 04 01 03 02 01 00 FC 80` |
| `C4` | `REQUEST_TELEMETRY` (`DEV_ID 0x0401`, `CMD_ID 4`) | `AA 55 01 02 0C 04 01 04 03 00 6B CC` |
| `A1` | `ACK OK` de `C2` (`FIND_ME`) | `AA 55 01 03 0C 04 01 02 02 00 52 3C` |
| `A2` | `ACK INVALID_PARAM` (`CMD_ID 5`, `FIND_ME` fuera de rango) | `AA 55 01 03 0C 04 01 05 02 02 F7 EE` |
| `A3` | `ACK UNSUPPORTED` (`CMD_ID 6`, comando ajeno `0x71`) | `AA 55 01 03 0C 04 01 06 71 01 C3 D7` |

---

## 8. `[PARTICULAR GRUPO 4]` — Variante *Buscar y guiar* (`find-and-guide`) en Interfaz 1

> **Solo aplica a la implementación interna del Grupo 4. El resto de los grupos NO necesita implementar nada de esta sección.**

- **Cero extensiones propietarias en LoRa:** nuestra variante **no define comandos ni TLVs propios** en la trama LoRa. Opera 100% sobre los comandos y campos comunes (`FIND_ME 0x02`, `ACK 0x03`, `FIX`, `FIX_AGE`, `BAT`, `SEQ`).
- **Collar del Grupo 4 (`Disp 1`):** opera con `ESCUCHA_CONTINUA = 1` y `MODO_AHORRO = 0`; al recibir `FIND_ME(N)`, activa buzzer + LED con patrón audible/visible de búsqueda, responde `ACK OK` inmediatamente y garantiza apagado automático al cumplirse `N` s (o antes si recibe `FIND_ME(0)`).
- **Unidad del Grupo 4 (`Disp 2`):** utiliza únicamente información del protocolo común + mediciones locales del chip LoRa (`RSSI`, `SNR`, reloj local de recepción) para mostrar con claridad en pantalla OLED y/o LEDs + buzzer locales:
  1. **Estado del collar:** `ONLINE` / `SIN SEÑAL` (según §6.4), batería (`BAT`) y calidad de señal (`RSSI`/`SNR`).
  2. **Frescura de la última posición:** `edad_total_s = FIX_AGE + segundos_desde_ultima_telemetria`, indicando además si el fix es `3D`, `2D` o `SIN FIX`.
  3. **Confirmación de `FIND_ME`:** feedback local inmediato del ciclo `Enviado / En cola` → `Confirmado (sonando)` → `Error / Sin respuesta`.
- **Interoperabilidad garantizada:** nuestra Unidad puede guiar y hacer sonar cualquier collar de otro grupo (incluyendo collares con `ESCUCHA_CONTINUA = 0`), y nuestro Collar responde a cualquier Unidad ajena.

---

# PARTE II — INTERFAZ 2: Contrato REST Frontend ↔ Backend (v1)

> **Alcance:** **COMÚN PARA TODOS LOS GRUPOS** (salvo §13 marcada explícitamente como `[PARTICULAR GRUPO 4]`).  
> Unifica el contrato `/api/v1` + RFC 9457 + `/capabilities` de los Grupos 1 y 2, sumando reglas de bordes y requisitos de Ovenbird IoT Cloud que habían quedado sin definir.

## 9. Reglas globales obligatorias

| Regla | Estándar acordado |
| --- | --- |
| **Prefijo** | `/api/v1` |
| **Formato** | `application/json`, nombres en inglés `camelCase`. |
| **IDs y fechas** | IDs siempre `string` · Fechas ISO 8601 en UTC (`Z`). |
| **Autenticación** | `Authorization: Bearer <accessToken>` (JWT emitido por el backend). |
| **Paginación** | Query `?page=1&limit=20` (`limit` 1..100) → `{ data: [...], meta: { page, limit, total } }`. |
| **Errores (RFC 9457)** | `Content-Type: application/problem+json` con `{ type, title, status, detail, code, errors? }`. Nunca exponer detalles internos, stack traces ni secretos. |
| **CORS y validación (NestJS)** | `app.enableCors()` obligatorio y `ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true })` para ignorar campos extra de otros frontends sin tirar `400`. |
| **Documentación Swagger** | Expuesta en `/api/docs` y JSON exportable en `/api/docs-json`, basada en el `openapi.yaml` común con `x-variant` en rutas de variante. |
| **Configuración Frontend** | URL del backend vía `NEXT_PUBLIC_API_URL` (ej. `http://localhost:3000/api/v1`) y plataforma vía `NEXT_PUBLIC_OVENBIRD_URL`. Nunca hardcodear URLs ni incluir `clientSecret`. |
| **Descubrimiento de variantes** | `GET /api/v1/capabilities`. Si un backend ajeno no lo implementa (`404`), el frontend asume `variants = []` y trabaja en modo base limpio. |

### Requisito crítico de Ovenbird Cloud para pruebas cruzadas (`allowedOrigins`)
En Ovenbird IoT Cloud (`ovenbird-cloud-docs.md`), las llamadas desde el navegador (`@ovenbird/react`) son validadas contra los **`allowedOrigins`** del proyecto/tenant que emitió el `embed-token` (máximo 10 orígenes por proyecto).  
- **Acuerdo operativo:** para probar el Frontend del Grupo A contra el Backend del Grupo B sin que Ovenbird bloquee el mapa, cada grupo debe incluir en los `allowedOrigins` de su tenant de Ovenbird tanto los orígenes locales estándar (`http://localhost:3000`, `http://localhost:3001`) como las URLs desplegadas que se acuerden para la demostración cruzada.

---

## 10. Modelos base unificados

**Regla de compatibilidad:** los backends pueden agregar campos propios, pero **nunca quitar ni renombrar** los campos base. Los frontends ignoran cualquier campo desconocido.

```typescript
// AuthToken
{
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number; // segundos
}

// User
{
  id: string;
  email: string;
  name: string;
  phone?: string; // Opcional
}

// Pet
{
  id: string;
  name: string;                     // Obligatorio al crear
  species: "dog" | "cat" | "other"; // Obligatorio al crear
  breed?: string;                   // Opcional
  birthDate?: string;               // Opcional (ISO 8601 UTC o YYYY-MM-DD)
  photoUrl?: string;                // Opcional
  deviceId: string | null;          // ID de dispositivo en Ovenbird o null
  createdAt: string;                // ISO 8601 UTC
  updatedAt: string;                // ISO 8601 UTC
}

// Device
{
  deviceId: string;
  name: string;
  productId: string;                // "ob.lora.unit"
  online: boolean;
  lastSeenAt: string | null;        // ISO 8601 UTC o null si nunca reportó
  petId: string | null;             // null si está libre para vincular
}

// Problem (RFC 9457 — Content-Type: application/problem+json)
{
  type: string;                     // ej. "about:blank"
  title: string;
  status: number;
  detail: string;
  code: string;                     // Código máquina estable en UPPER_SNAKE_CASE
  errors?: Array<{ field: string; message: string }>; // Solo en 400 de validación
}
```

---

## 11. Endpoints comunes obligatorios (todos los grupos)

| Módulo | Método y ruta | Auth | Request / Query | Response | Errores esperados |
| --- | --- | :---: | --- | --- | --- |
| **Auth** | `POST /api/v1/auth/register` | — | `{ email, password (≥8), name, phone? }` | `201 AuthToken` | `400`, `409 EMAIL_TAKEN` |
| **Auth** | `POST /api/v1/auth/login` | — | `{ email, password }` | `200 AuthToken` | `400`, `401 INVALID_CREDENTIALS` |
| **Auth** | `GET /api/v1/auth/me` | ✔ | — | `200 User` | `401` |
| **Mascotas** | `GET /api/v1/pets` | ✔ | `?page=1&limit=20` | `200 { data: Pet[], meta }` | `401` |
| **Mascotas** | `POST /api/v1/pets` | ✔ | `{ name, species, breed?, birthDate?, photoUrl? }` | `201 Pet` | `400`, `401` |
| **Mascotas** | `GET /api/v1/pets/{petId}` | ✔ | — | `200 Pet` | `401`, `404 PET_NOT_FOUND` |
| **Mascotas** | `PATCH /api/v1/pets/{petId}` | ✔ | Campos parciales de `Pet` | `200 Pet` | `400`, `401`, `404 PET_NOT_FOUND` |
| **Mascotas** | `DELETE /api/v1/pets/{petId}` | ✔ | — | `204 No Content` | `401`, `404 PET_NOT_FOUND` |
| **Dispositivos** | `POST /api/v1/pairing-codes` | ✔ | `{ label? }` *(opcional)* | `201 { code, expiresAt }` | `401`, `502`/`503` |
| **Dispositivos** | `GET /api/v1/devices` | ✔ | — | `200 { data: Device[] }` | `401`, `502`/`503` |
| **Dispositivos** | `PUT /api/v1/pets/{petId}/device` | ✔ | `{ deviceId }` | `200 Pet` | `400`, `401`, `404`, `409` |
| **Dispositivos** | `DELETE /api/v1/pets/{petId}/device` | ✔ | — | `204 No Content` | `401`, `404` |
| **Mapa** | `POST /api/v1/embed-token` | ✔ | `{ deviceIds?: string[] }` *(opcional)* | `200 { token, expiresAt }` | `401`, `403`, `409 NO_LINKED_DEVICES` |
| **Variantes** | `GET /api/v1/capabilities` | — | — | `200 { apiVersion: "1", variants: string[] }` | — |

### Reglas de comportamiento obligatorias en los endpoints comunes
1. **Aislamiento por usuario:** toda operación sobre `petId` o `deviceId` verifica pertenencia en el servidor. Un `petId` ajeno responde `404 PET_NOT_FOUND` (evita enumeración).
2. **`DELETE /api/v1/pets/{petId}` con dispositivo vinculado:** desvincula automáticamente el dispositivo (dejándolo libre con `petId = null`) antes de eliminar la mascota.
3. **`GET /api/v1/devices` (privacidad en tenant compartido):** llama a `ob.devices.list()` y devuelve **únicamente** los dispositivos ya vinculados a mascotas del usuario + los dispositivos sin vincular aparecidos dentro de la vigencia de 10 minutos de su último código de emparejamiento. Nunca expone dispositivos de otros usuarios.
4. **`PUT /api/v1/pets/{petId}/device`:**
   - Si el `deviceId` ya está asociado a otra mascota → `409 DEVICE_ALREADY_LINKED`.
   - Si la mascota ya tiene otro `deviceId` distinto → `409 PET_ALREADY_HAS_DEVICE` (se debe desvincular primero). Si es el mismo `deviceId`, es idempotente (`200 Pet`).
   - Si el `deviceId` no existe en Ovenbird o no está autorizado para el usuario → `404 DEVICE_NOT_FOUND`.
5. **`POST /api/v1/embed-token`:**
   - Calcula los `deviceId` vinculados a mascotas del usuario. Si el body incluye `deviceIds`, verifica que todos pertenezcan al usuario (`403 FORBIDDEN_DEVICE` si alguno no le pertenece).
   - `@ovenbird/node` admite entre **1 y 50 dispositivos** por token (`ttlS` por defecto `900`, máx. `3600`). Si el conjunto resultante está vacío, devuelve `409 NO_LINKED_DEVICES`.
   - **Frontend:** solo debe montar/invocar `getToken` en `OvenbirdProvider` cuando el usuario tiene al menos una mascota con `deviceId != null` (evita loops de `409` en usuarios nuevos).
6. **Traducción de errores de `@ovenbird/node`:**
   - `OvenbirdNotFoundError` → `404` (`DEVICE_NOT_FOUND` / `COMMAND_NOT_FOUND`)
   - `OvenbirdValidationError` → `422` (`PLATFORM_VALIDATION_ERROR`)
   - `OvenbirdRateLimitError` → `429` (`PLATFORM_RATE_LIMITED`, propagando `Retry-After`)
   - `OvenbirdAuthError` / errores `5xx` o de red → `502` o `503` (`PLATFORM_UNAVAILABLE`) sin filtrar credenciales ni mensajes internos.

---

## 12. Descubrimiento de variantes (`GET /api/v1/capabilities`)

Identificadores oficiales para `variants`:
- `power-saving` (Grupo 1)
- `gps-quality` (Grupo 2)
- `link-loss-zones` (Grupo 3)
- `find-and-guide` (Grupo 4)
- `history-routes` (Grupo 5)
- `sharing-roles` (Grupo 6)
- `lost-pet` (Grupo 7)
- `notifications` (Grupo 8)

---

## 13. `[PARTICULAR GRUPO 4]` — Endpoints de la variante `find-and-guide`

> **Solo aplica al Grupo 4 (`x-variant: "find-and-guide"`). Ningún otro grupo necesita implementar ni conocer estos endpoints.**

**Motivación técnica:** en Ovenbird IoT Cloud, la App API que usa `@ovenbird/react` (`/v1/embed/*`) es **exclusivamente de lectura** (`devices`, `status`, `history`, `stream`). Por lo tanto, disparar el comando `find_me` y saber si el collar lo recibió **debe** pasar por el Backend vía `@ovenbird/node` (`ob.commands.send` y `ob.commands.get`), mientras que la posición y el estado en vivo siguen leyéndose con `@ovenbird/react` (`useDeviceStatus`, `DeviceMap`, `OnlineBadge`, `BatteryIndicator`).

En nuestro Backend, `GET /api/v1/capabilities` responde:
```json
{ "apiVersion": "1", "variants": ["find-and-guide"] }
```

### Endpoints propios (`x-variant: "find-and-guide"`)

| Método y ruta | Auth | Request | Response | Errores |
| --- | :---: | --- | --- | --- |
| `POST /api/v1/pets/{petId}/find-me` | ✔ | `{ durationS?: number }` *(int `0–60`, default `10`; `0` = detener)* | `202 Accepted` (`FindMeCommand`) | `400`, `401`, `404 PET_NOT_FOUND`, `409 PET_WITHOUT_DEVICE`, `502`/`503` |
| `GET /api/v1/pets/{petId}/commands/{commandId}` | ✔ | — | `200 OK` (`CommandStatus`) | `401`, `404 PET_NOT_FOUND \| COMMAND_NOT_FOUND`, `502`/`503` |

### Modelos propios de `find-and-guide`

```typescript
// Respuesta de POST /api/v1/pets/{petId}/find-me (202 Accepted)
{
  commandId: string;        // ID devuelto por Ovenbird
  petId: string;
  deviceId: string;
  durationS: number;        // 0..60
  status: "pending";
  createdAt: string;        // ISO 8601 UTC
  expiresAt: string;        // ISO 8601 UTC (createdAt + ttlS)
}

// Respuesta de GET /api/v1/pets/{petId}/commands/{commandId} (200 OK)
{
  commandId: string;
  petId: string;
  deviceId: string;
  status: "pending" | "acked" | "failed" | "expired";
  detail: string | null;    // ej. "no_response", "busy", "unsupported", "invalid_param"
  updatedAt: string;        // ISO 8601 UTC
}
```

### Detalles de diseño de `find-and-guide`
- **¿Por qué `202 Accepted` + consulta de estado en vez de bloquear el `POST`?** Porque si nuestra app se conecta con un collar del Grupo 1 en modo ahorro (`150 s`), el ACK del collar puede demorar hasta ~2,5 minutos. Responder `202` inmediato y consultar estado evita timeouts HTTP y permite mostrar en la UI el progreso real: *"Orden enviada → Esperando confirmación del collar → ¡Confirmada! Collar sonando"* (o *"Sin respuesta / Expirada"*).
- **`ttlS` enviado a Ovenbird:** `330 s` por defecto (configurable por variable de entorno), garantizando interoperabilidad incluso cuando el collar vinculado esté en modo ahorro (`2 × 150 s + 30 s`).
- **Degradación limpia en nuestro Frontend:** si el Backend conectado no anuncia `"find-and-guide"` en `/capabilities` (o si `/capabilities` responde `404`), ocultamos los controles de *"Hacer sonar collar"* y el portal funciona completamente como aplicación base compatible.

---

# Puntos abiertos para cerrar en reunión entre grupos

1. **Seguridad LoRa (sin MIC/cifrado):** ratificar con la cátedra si el enfoque KISS de G1 (identidad y claves por dispositivo cumplidas vía `bridgeToken` en Unidad ↔ Ovenbird, sin MIC en LoRa) es suficiente para el requisito de seguridad.
2. **TLV `0x20 GPS_QUALITY` (con Grupo 2):** confirmar si prefieren `hdop_x100 (u16)` (alineado con BLE v1) en lugar de `hdop×10 (u8)`.
3. **Auth0 vs `POST /api/v1/auth/login`:** confirmar si algún grupo usará Auth0 con Universal Login (redirect OAuth2), ya que el contrato interoperable requiere login con credenciales devolviendo JWT Bearer.
4. **Lista de `allowedOrigins`:** intercambiar URLs desplegadas entre grupos para registrarlas en los tenants de Ovenbird Cloud antes de la demo cruzada.
