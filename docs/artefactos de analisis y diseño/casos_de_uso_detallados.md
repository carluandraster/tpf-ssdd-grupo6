# Casos de Uso Detallados — Grupo 6 (Compartir Mascota y Roles)

## 1. Convenciones de especificación
* **Actor principal:** Quien inicia la interacción.
* **Precondiciones:** Estado requerido antes de iniciar.
* **Flujo normal:** Secuencia de pasos exitosa.
* **Flujos alternativos / excepciones:** Variantes válidas o condiciones de error controladas (en API REST siempre serializadas en formato **RFC 9457** `Content-Type: application/problem+json` con `{ type, title, status, detail, code, errors? }`).
* **Reglas de negocio y seguridad:** Restricciones verificadas en el servidor y compatibilidad con [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) bajo el prefijo `/api/v1`.

---

## UC-01: Registrarse, Iniciar Sesión y Consultar Perfil
* **Actor principal:** Dueño de mascota / Usuario invitado.
* **Precondiciones:** El usuario cuenta con acceso al frontend Next.js y al backend NestJS.
* **Flujo normal:**
  1. Para registrarse, el usuario envía `{ email, password (≥8), name, phone? }` a `POST /api/v1/auth/register`. Para iniciar sesión, envía `{ email, password }` a `POST /api/v1/auth/login`.
  2. El backend valida los DTOs mediante `ValidationPipe` tolerante (`whitelist: true`, `forbidNonWhitelisted: false`, `transform: true`).
  3. El backend registra al usuario (almacenando el hash de contraseña) o verifica sus credenciales.
  4. El backend emite un `AuthToken` JWT (`{ accessToken, tokenType: "Bearer", expiresIn }`) con estado `201` (registro) o `200` (login).
  5. El frontend almacena el token, consulta el perfil autenticado en `GET /api/v1/auth/me` (`200 User`), descubre las variantes soportadas en `GET /api/v1/capabilities` (`{ apiVersion: "1", variants: ["sharing-roles"] }`) y redirige al panel principal.
* **Flujos alternativos / excepciones:**
  * *Datos inválidos o faltantes:* Responde `400` (`application/problem+json`) con arreglo `errors`, sin exponer detalles internos.
  * *Correo duplicado en registro:* Responde `409` (`EMAIL_TAKEN` / `EMAIL_ALREADY_EXISTS`).
  * *Credenciales incorrectas en login o token inválido en `/auth/me`:* Responde `401` (`INVALID_CREDENTIALS` / `UNAUTHORIZED`).

## UC-02: Gestionar Mascotas (Alta, Edición, Baja, Listado)
* **Actor principal:** Dueño de mascota (`owner`).
* **Precondiciones:** Usuario autenticado con Bearer JWT (`UC-01`).
* **Flujo normal:**
  1. El usuario opera sobre el recurso común `/api/v1/pets`:
     * `GET /api/v1/pets?page=1&limit=20` → devuelve `{ data: Pet[], meta: { page, limit, total } }` con las mascotas propias y las compartidas vigentes accesibles por el usuario.
     * `POST /api/v1/pets` (`{ name, species, breed?, birthDate?, photoUrl? }`) → crea la mascota con el usuario como `owner` y responde `201 Pet`.
     * `GET /api/v1/pets/{petId}` → devuelve `200 Pet` si el usuario es `owner` o tiene acceso compartido vigente.
     * `PATCH /api/v1/pets/{petId}` → actualiza parcialmente los datos (solo `owner`) y responde `200 Pet`.
     * `DELETE /api/v1/pets/{petId}` → si la mascota tenía dispositivo vinculado, lo desvincula automáticamente (`petId = null`), elimina la mascota (solo `owner`) y responde `204 No Content`.
  2. El backend valida DTOs, parámetros de paginación (`limit` en `1..100`) y permisos en el servidor.
* **Flujos alternativos / excepciones:**
  * *Mascota inexistente o sin acceso vigente para el usuario (mascota ajena):* Devuelve `404 PET_NOT_FOUND` (nunca `403`, para evitar enumeración).
  * *Usuario invitado con acceso vigente (`caregiver` o `viewer`) intentando editar o eliminar:* Devuelve `403 FORBIDDEN_ROLE`.

## UC-03: Vincular y Desvincular Dispositivo a Mascota
* **Actor principal:** Dueño de mascota (`owner`).
* **Precondiciones:** Usuario autenticado y dueño de la mascota (`UC-02`).
* **Flujo normal (Vinculación):**
  1. El usuario solicita un código de emparejamiento mediante `POST /api/v1/pairing-codes` (`{ label? }`).
  2. El backend invoca `ob.pairing.createCode` vía `@ovenbird/node`, persiste la emisión del código asociada al usuario (con su ventana de vigencia de 10 minutos) y responde `201 { code, expiresAt }`.
  3. El usuario ingresa el código en la app móvil *Ovenbird Smart* para emparejar la unidad dentro del *tenant*.
  4. El frontend consulta `GET /api/v1/devices?page=1&limit=20`. El backend consulta `ob.devices.list()` y filtra el resultado para devolver únicamente los dispositivos ya vinculados al usuario más los dispositivos sin vincular aparecidos dentro de la vigencia de 10 minutos de un código generado por ese usuario (`200 { data: Device[], meta }`).
  5. El usuario vincula un dispositivo mediante `PUT /api/v1/pets/{petId}/device` (`{ deviceId }`). El backend valida propiedad y disponibilidad, persiste el vínculo y responde `200 Pet` (operación idempotente si ya tenía ese mismo `deviceId`).
* **Flujo normal (Desvinculación):**
  1. El usuario envía `DELETE /api/v1/pets/{petId}/device`.
  2. El backend verifica que sea `owner`, elimina la asociación dejando libre el dispositivo (`petId = null`) y responde `204 No Content`.
* **Flujos alternativos / excepciones:**
  * *Mascota inexistente o ajena:* `404 PET_NOT_FOUND`.
  * *Invitado vigente (`caregiver`/`viewer`) intentando vincular o desvincular:* `403 FORBIDDEN_ROLE`.
  * *Dispositivo inexistente en Ovenbird o no autorizado para el usuario:* `404 DEVICE_NOT_FOUND`.
  * *Dispositivo ya vinculado a otra mascota:* `409 DEVICE_ALREADY_LINKED`.
  * *Mascota ya posee otro dispositivo distinto:* `409 PET_ALREADY_HAS_DEVICE`.
  * *Error o indisponibilidad de Ovenbird:* traduce errores del SDK a RFC 9457 (`422`, `429`, `502`/`503`).

## UC-04: Visualizar Mapa y Estado en Vivo del Dispositivo
* **Actor principal:** Dueño (`owner`) / Usuario invitado vigente (`caregiver` o `viewer`).
* **Precondiciones:** Usuario autenticado con al menos una mascota accesible que tenga `deviceId != null`.
* **Flujo normal:**
  1. El frontend verifica que exista al menos una mascota con dispositivo vinculado antes de montar `OvenbirdProvider` (evitando llamadas innecesarias que devuelvan `409`).
  2. El frontend solicita un token de embebido de corta duración al backend (`UC-08`).
  3. Con el token obtenido, `OvenbirdProvider` y `DeviceMap` (`@ovenbird/react`) muestran las mascotas autorizadas en el mapa y centran la vista al seleccionar una.
  4. Mediante `useDeviceStatus`, el frontend muestra conexión (`OnlineBadge`), batería (`BatteryIndicator`) y última vez visto, junto con estados de carga y error.
* **Flujos alternativos / excepciones:**
  * *Sin dispositivos vinculados:* El backend responde `409 NO_LINKED_DEVICES` y el frontend muestra un estado vacío orientando a vincular un collar.
  * *Acceso revocado o vencido:* El backend excluye el dispositivo o rechaza la solicitud (`404 PET_NOT_FOUND` / `403 FORBIDDEN_DEVICE`).
  * *Indisponibilidad de Ovenbird IoT Cloud:* El frontend muestra degradación/error claro sin exponer secretos.

## UC-05: Compartir Mascota, Asignar Rol y Vigencia (Variante Grupo 6 — `sharing-roles`)
* **Actor principal:** Dueño de mascota (`owner`).
* **Precondiciones:** Usuario autenticado y dueño de la mascota (`UC-02`). El usuario destinatario está registrado en el sistema.
* **Flujo normal:**
  1. El dueño selecciona una mascota de su propiedad y abre la opción de compartir (visible porque `GET /api/v1/capabilities` incluye `"sharing-roles"`).
  2. El dueño indica el destinatario (`targetEmail` o `targetUserId`), selecciona el rol (`caregiver` o `viewer`) y opcionalmente define una fecha/hora de expiración (`expiresAt` en ISO 8601 UTC) o acceso indefinido (`null`).
  3. El frontend envía `POST /api/v1/pets/{petId}/shares`.
  4. El backend valida el DTO, verifica que el solicitante sea `owner` de la mascota, comprueba que el destinatario exista y no sea el propio dueño, y que `expiresAt` (si viene informado) sea posterior a la hora actual.
  5. El backend persiste el `AccesoCompartido` y responde `201 PetShareResponseDTO`.
  6. El frontend actualiza el listado de accesos (`GET /api/v1/pets/{petId}/shares`) mostrando usuario, rol y vigencia.
* **Flujos alternativos / excepciones:**
  * *Mascota inexistente o ajena:* `404 PET_NOT_FOUND`.
  * *Quien intenta compartir es un invitado vigente (`caregiver` o `viewer`):* `403 FORBIDDEN_ROLE`.
  * *Fecha de expiración en el pasado, rol inválido o intento de auto-compartirse:* `400` (RFC 9457).
  * *Usuario destinatario inexistente:* `404 USER_NOT_FOUND`.

## UC-06: Gestionar o Revocar Accesos Compartidos (Variante Grupo 6 — `sharing-roles`)
* **Actor principal:** Dueño de mascota (`owner`).
* **Precondiciones:** Usuario autenticado y dueño de la mascota; existe al menos un acceso compartido registrado.
* **Flujo normal:**
  1. El dueño consulta `GET /api/v1/pets/{petId}/shares`.
  2. Para modificar rol o vigencia, envía `PATCH /api/v1/pets/{petId}/shares/{shareId}` (`{ role?, expiresAt? }`) y recibe `200 PetShareResponseDTO`.
  3. Para revocar el acceso, envía `DELETE /api/v1/pets/{petId}/shares/{shareId}` y recibe `204 No Content`.
  4. El backend verifica que el solicitante sea `owner` y aplica el cambio o revocación de inmediato en base de datos, impidiendo nuevas consultas, emisiones de `embed-token` o comandos del invitado revocado.
* **Flujos alternativos / excepciones:**
  * *Mascota inexistente o ajena:* `404 PET_NOT_FOUND`.
  * *Invitado vigente intentando modificar/revocar shares:* `403 FORBIDDEN_ROLE`.
  * *Acceso compartido inexistente o no perteneciente a la mascota:* `404 SHARE_NOT_FOUND`.

## UC-07: Consultar Mascotas Compartidas Según Rol y Vigencia (Variante Grupo 6 — `sharing-roles`)
* **Actor principal:** Usuario invitado (`caregiver` / `viewer`).
* **Precondiciones:** Usuario autenticado (`UC-01`) con uno o más accesos compartidos vigentes (`UC-05`).
* **Flujo normal:**
  1. El invitado consulta `GET /api/v1/pets` (ruta común, devuelve propias + compartidas vigentes con su `role` efectivo) o `GET /api/v1/pets/shared` (ruta de variante que devuelve solo las compartidas vigentes junto con `role` y `expiresAt`).
  2. El backend filtra estrictamente los accesos donde `!revocado` y (`expiresAt == null` o `expiresAt > ahora`).
  3. El frontend habilita únicamente las acciones permitidas por el rol (`caregiver` puede ver mapa y enviar comandos; `viewer` solo ver mapa/estado; ninguno puede editar, borrar ni compartir).
* **Flujos alternativos / excepciones:**
  * *Permiso expirado o revocado:* La mascota deja de figurar en los listados; cualquier acceso directo a `/api/v1/pets/{petId}` responde `404 PET_NOT_FOUND` para evitar enumeración.
  * *Intento de acción fuera de rol con permiso vigente:* El backend bloquea con `403 FORBIDDEN_ROLE`.

## UC-08: Emitir Token de Embebido Autorizado
* **Actor principal:** Dueño (`owner`) / Usuario invitado con acceso vigente (`caregiver` o `viewer`).
* **Precondiciones:** Usuario autenticado con Bearer JWT.
* **Flujo normal:**
  1. El frontend solicita `POST /api/v1/embed-token` con body opcional `{ deviceIds?: string[], petId?: string, ttlS?: number }`.
  2. El backend resuelve el conjunto de `deviceId` vinculados a mascotas donde el usuario es `owner` o posee un `AccesoCompartido` vigente (`caregiver` o `viewer`).
  3. Si se envió `petId`, verifica acceso vigente sobre esa mascota y usa su `deviceId`; si se envió `deviceIds`, verifica que todos pertenezcan al conjunto autorizado del usuario; si no se envió filtro, utiliza todos los dispositivos autorizados (`1..50`).
  4. El backend invoca `ob.embed.createToken` mediante `@ovenbird/node` (con `ttlS` acotado, default `900`, máx. `3600`) y responde `200 { token, expiresAt }` sin exponer jamás `clientSecret`.
* **Flujos alternativos / excepciones:**
  * *Usuario sin dispositivos vinculados accesibles (conjunto vacío):* Devuelve `409 NO_LINKED_DEVICES`.
  * *`petId` inexistente o sin acceso vigente:* Devuelve `404 PET_NOT_FOUND`.
  * *`deviceIds` incluye algún dispositivo no autorizado para el usuario (o acceso revocado/expirado):* Devuelve `403 FORBIDDEN_DEVICE`.
  * *Error de Ovenbird SDK:* Traducido a RFC 9457 (`422`, `429`, `502`/`503`).

## UC-09: Enviar Comando al Collar Bajo Control de Roles (Variante Grupo 6 — `sharing-roles`)
* **Actor principal:** Dueño (`owner`) / Cuidador vigente (`caregiver`).
* **Precondiciones:** Usuario autenticado, mascota con dispositivo vinculado y rol vigente con permiso `ENVIAR_COMANDO` (`owner` o `caregiver`).
* **Flujo normal:**
  1. El usuario solicita una orden del catálogo soportado por `ob.lora.unit` mediante `POST /api/v1/pets/{petId}/commands` con `{ command: "find_me" | "report_interval_s", value: number }` (`find_me`: `0–60` s; `report_interval_s`: `5–3600` s).
  2. El backend valida el DTO y verifica en el servidor que el usuario sea `owner` o `caregiver` con acceso no revocado y no expirado.
  3. El backend verifica que la mascota tenga un `deviceId` vinculado y envía la orden a Ovenbird IoT Cloud vía `@ovenbird/node` (`ob.commands.send`).
  4. El backend responde `202 Accepted` con el identificador y estado inicial del comando (`{ commandId, petId, deviceId, command, value, status, createdAt, expiresAt }`).
* **Flujos alternativos / excepciones:**
  * *Mascota inexistente o sin acceso vigente:* `404 PET_NOT_FOUND`.
  * *Usuario invitado con rol `viewer`:* `403 FORBIDDEN_ROLE`.
  * *Mascota sin dispositivo vinculado:* `409 PET_WITHOUT_DEVICE`.
  * *Parámetro fuera de rango (`find_me > 60`, `report_interval_s < 5` o `> 3600`):* `400` (RFC 9457).
  * *Error de Ovenbird SDK:* Traducido a `404`/`422`/`429`/`502`/`503` (RFC 9457).

## UC-10: Obtener Posición y Transmitir Telemetría LoRa (Collar — Arduino Nano)
* **Actor principal:** Collar (Arduino Nano).
* **Precondiciones:** Collar alimentado y configurado con su `DEV_ID` (`(0x06 << 8) | numero_collar`, cargado por configuración) y parámetros de radio acordados (`RadioLoRa` 433.175 MHz / SF7 / BW 125 kHz / CR 4/5 / Sync Word `0x12` / TX 14 dBm / CRC físico activo, o `RadioSim` a `115200 bps 8N1`).
* **Flujo normal:**
  1. El collar adquiere la posición GPS (real vía u-blox NEO-6M o simulada generando sentencias NMEA desde una ruta pregrabada y procesándolas con `TinyGPS++`); nunca transmite texto NMEA por radio.
  2. Arma la trama binaria **big-endian** de Telemetría (`TYPE 0x01`, base `23` bytes: `SYNC AA 55`, `VER 0x01`, `TYPE 0x01`, `LEN`, `DEV_ID`, `SEQ u16`, `FLAGS`, `LAT/LON i32 × 10⁶`, `BAT u8`, `FIX_AGE u16`). La variante del Grupo 6 no requiere TLVs propietarios; incluye el TLV común `0x01 FW_VERSION` en las primeras 3 telemetrías tras reinicio (`REINICIO = 1`) y al responder `REQUEST_TELEMETRY`.
    * `LAT/LON` representan grados multiplicados por `10⁶` (`i32`), no grados decimales directos. En Arduino Nano (AVR, donde `double` es `float` de 32 bits), el escalado se realiza preferentemente con aritmética entera (p. ej., `rawLat()` / `rawLng()` de `TinyGPS++`) para evitar pérdida de precisión y desbordes. Si `FIX ∈ {1 (2D), 2 (3D)}`, se valida `LAT ∈ [-90000000, 90000000]`, `LON ∈ [-180000000, 180000000]` y se rechaza la combinación `(0, 0)`. Si `FIX = 0 (none)`, el collar transmite `LAT = 0`, `LON = 0` y `FIX_AGE = 0xFFFF`. Nunca se emite el valor reservado `FIX = 3`.
  3. Calcula `CRC-16/CCITT-FALSE` sobre los bytes `[2 .. LEN-3]` y transmite la trama por la capa `Radio`.
  4. Opera con `ESCUCHA_CONTINUA = 1` (o abre ventana RX de `500 ms` post-TX si se configurara en modo no continuo) para recibir comandos `TYPE 0x02` (`SET_INTERVAL 0x01`, `FIND_ME 0x02`, `REQUEST_TELEMETRY 0x03`), ejecutarlos de forma idempotente por `CMD_ID`, responder `ACK` (`TYPE 0x03`, `12` bytes) y garantizar estado seguro (auto-apagado local de buzzer/LED al vencer `FIND_ME`).
* **Flujos alternativos / excepciones:**
  * *Lectura GPS sin fix:* Envía `FIX = 0`, `LAT = 0`, `LON = 0`, `FIX_AGE = 0xFFFF` sin bloquear el bucle ni enviar basura.
  * *Lectura GPS con fix pero coordenadas fuera de rango o `(0,0)`:* Descarta la lectura como inválida y mantiene el estado seguro, sin publicarla ni transmitirla como ubicación válida.
  * *Trama recibida inválida (`SYNC`, `VER`, `LEN`, `CRC-16`, `DEV_ID` distinto):* Descarta silenciosamente en orden estricto de validación.
  * *Comando desconocido dirigido al collar:* Responde `ACK` con `RESULT = 0x01 UNSUPPORTED` sin reiniciar ni alterar estado.

## UC-11: Recepcionar Trama, Sincronizar y Publicar en Nube (Unidad ESP32 + App + Nube)
* **Actor principal:** Unidad de usuario (ESP32) / App móvil Ovenbird Smart / Ovenbird IoT Cloud.
* **Precondiciones:** Trama transmitida por un collar en el canal acordado; unidad vinculada con la app móvil mediante perfil BLE v1 (`ob.lora.unit`).
* **Flujo normal:**
  1. La unidad ESP32 recibe bytes por `Radio` (`RadioLoRa` o `RadioSim` con re-sincronización `AA 55` + `LEN` + `CRC-16`), ejecuta los 7 pasos estrictos de validación y descarta paquetes inválidos o duplicados (últimos 4 `SEQ`; limpia historial si `REINICIO = 1`). Si recibe TLVs desconocidos de otros grupos, salta `L` bytes sin fallar.
   * Además, valida `FLAGS.FIX`: si `FIX ∈ {1 (2D), 2 (3D)}`, exige `LAT ∈ [-90000000, 90000000]`, `LON ∈ [-180000000, 180000000]` y descarta si `LAT = 0` y `LON = 0`; si `FIX = 0 (none)`, exige `LAT = 0` y `LON = 0`; si `FIX = 3` (reservado) o no cumple la regla, descarta la telemetría.
  2. Mantiene una cola de comandos pendientes (capacidad ≥ `4` comandos): si el collar reporta `ESCUCHA_CONTINUA = 1`, envía de inmediato (hasta 3 reintentos cada `1 s` con mismo `CMD_ID`); si `ESCUCHA_CONTINUA = 0`, transmite dentro de los `100 ms` posteriores a la siguiente telemetría válida.
  3. Evalúa `collar_online` según el criterio común (`T_offline = max(2 × I + 30 s, 60 s)`, o `60 s` normal / `360 s` ahorro si aún desconoce `I`) y mantiene su propio contador monotónico `STATUS.seq` hacia BLE.
  4. Expone telemetría (`location`, `battery_pct`, `collar_online`, `fw_version`, `link_*`) y atiende comandos (`report_interval_s`, `find_me`) y `ACK` vía perfil BLE v1 hacia *Ovenbird Smart*, que sincroniza por HTTPS con Ovenbird IoT Cloud.
* **Flujos alternativos / excepciones:**
  * *Pérdida de enlace LoRa o desconexión BLE/nube:* Marca `collar_online = false` al vencer `T_offline`, tolera demoras/pérdidas y se recupera automáticamente al restablecerse el enlace.
