# Casos de Uso Detallados — Grupo 6 (Compartir Mascota y Roles)

## 1. Convenciones de especificación
* **Actor principal:** Quien inicia la interacción.
* **Precondiciones:** Estado requerido antes de iniciar.
* **Flujo normal:** Secuencia de pasos exitosa.
* **Flujos alternativos / excepciones:** Variantes válidas o condiciones de error controladas.
* **Reglas de negocio y seguridad:** Restricciones verificadas en el servidor y compatibilidad entre grupos.

---

## UC-01: Registrarse e Iniciar Sesión
* **Actor principal:** Dueño de mascota / Usuario invitado.
* **Precondiciones:** El usuario cuenta con acceso al frontend Next.js y al backend NestJS.
* **Flujo normal:**
  1. El usuario envía sus credenciales/datos de registro en el frontend.
  2. El backend valida el formato de entrada mediante DTOs y pipes.
  3. El backend verifica identidad o registra al usuario en su base de datos, protegiendo las contraseñas en almacenamiento y transmisión (o delegando en el proveedor configurado).
  4. El backend emite credenciales/token de sesión para acceder a rutas protegidas.
  5. El frontend redirige al panel principal del usuario.
* **Flujos alternativos / excepciones:**
  * *Datos inválidos o faltantes:* El backend responde error de validación (`400`) sin exponer detalles internos.
  * *Usuario/correo duplicado en registro:* El backend rechaza la operación (`409`).
  * *Credenciales incorrectas en login:* El backend rechaza el acceso (`401`).

## UC-02: Gestionar Mascotas (Alta, Edición, Baja, Listado)
* **Actor principal:** Dueño de mascota.
* **Precondiciones:** Usuario autenticado (`UC-01`).
* **Flujo normal:**
  1. El usuario solicita listar sus mascotas (con paginación), crear una nueva, editar sus datos o eliminarla.
  2. El backend valida los DTOs y parámetros de paginación.
  3. El backend verifica que el usuario sea el propietario legítimo de la mascota (en edición/baja/detalle).
  4. El backend persiste el cambio en la base de datos y devuelve la respuesta correspondiente (`200`, `201` o `204`).
* **Flujos alternativos / excepciones:**
  * *Mascota inexistente:* Devuelve `404`.
  * *Usuario no propietario (p. ej., un invitado intentando borrar o editar sin permiso):* Devuelve `403` (ver también `UC-07`).

## UC-03: Vincular y Desvincular Dispositivo a Mascota
* **Actor principal:** Dueño de mascota.
* **Precondiciones:** Usuario autenticado y propietario de la mascota (`UC-02`).
* **Flujo normal (Vinculación):**
  1. El usuario solicita vincular un dispositivo a una mascota desde el frontend.
  2. El backend genera un código de emparejamiento mediante `@ovenbird/node` (`ob.pairing.createCode`) y devuelve el código junto con su vencimiento.
  3. El usuario ingresa el código en la app móvil *Ovenbird Smart* para emparejar la unidad dentro de su *tenant*.
  4. El backend consulta los dispositivos disponibles del *tenant* mediante `@ovenbird/node`, asocia el dispositivo seleccionado a la mascota y persiste el vínculo.
  5. El frontend actualiza el estado de la mascota con su dispositivo vinculado.
* **Flujo normal (Desvinculación):**
  1. El usuario solicita desvincular el dispositivo de la mascota.
  2. El backend verifica propiedad/permisos y elimina la asociación mascota–dispositivo.
* **Flujos alternativos / excepciones:**
  * *Código vencido o dispositivo inexistente en la plataforma:* El backend traduce el error del SDK a una respuesta HTTP coherente (p. ej., `404` o `400/409`).
  * *Dispositivo ya vinculado a otra mascota:* Devuelve conflicto (`409`).

## UC-04: Visualizar Mapa y Estado en Vivo del Dispositivo
* **Actor principal:** Dueño de mascota / Usuario invitado con acceso vigente.
* **Precondiciones:** Usuario autenticado con acceso autorizado a la mascota y su dispositivo asociado.
* **Flujo normal:**
  1. El usuario selecciona una mascota en el frontend Next.js.
  2. El frontend solicita al backend un token de embebido de corta duración (`UC-08`).
  3. Con el token obtenido, `OvenbirdProvider` y `DeviceMap` (`@ovenbird/react`) muestran la posición de la mascota en el mapa y centran la vista en la mascota seleccionada.
  4. Mediante `useDeviceStatus`, el frontend muestra conexión (`OnlineBadge`), batería (`BatteryIndicator`) y última vez visto, junto con estados de carga y error.
* **Flujos alternativos / excepciones:**
  * *Sin acceso o acceso vencido:* El backend deniega el acceso (`403`) o excluye la mascota de las visibles.
  * *Falla de red o indisponibilidad temporal de Ovenbird IoT Cloud:* El frontend muestra el estado de error/degradación sin exponer secretos.

## UC-05: Compartir Mascota, Asignar Rol y Vigencia (Variante Grupo 6)
* **Actor principal:** Dueño de mascota.
* **Precondiciones:** Usuario autenticado y dueño de la mascota (`UC-02`). El usuario destinatario existe o es invitado por identificador de cuenta válido dentro del sistema.
* **Flujo normal:**
  1. El dueño selecciona una mascota de su propiedad y abre la opción de compartir.
  2. El dueño indica el usuario destinatario, selecciona el **rol/nivel de permisos** (por ejemplo: *Lectura / Seguimiento* o *Operador / Acciones permitidas*, según política definida) y, si lo desea, define una **fecha/hora de expiración** (`expiresAt`) o acceso indefinido.
  3. El backend valida los datos de entrada (DTO), verifica que el solicitante sea el **dueño** de la mascota y que no intente auto-compartirse de forma inconsistente.
  4. El backend crea o actualiza el registro de acceso compartido y devuelve la confirmación (`200`/`201`).
  5. El frontend muestra el listado actualizado de usuarios con acceso a esa mascota, su rol y su vigencia.
* **Flujos alternativos / excepciones:**
  * *Quien intenta compartir no es el dueño (p. ej., un invitado):* El backend rechaza la operación (`403`).
  * *Fecha de expiración en el pasado o rol inválido:* El backend rechaza la solicitud (`400`).
  * *Mascota o usuario destinatario inexistente:* Devuelve `404`.

## UC-06: Gestionar o Revocar Accesos Compartidos (Variante Grupo 6)
* **Actor principal:** Dueño de mascota.
* **Precondiciones:** Usuario autenticado y dueño de la mascota; existe al menos un acceso compartido registrado para la mascota.
* **Flujo normal:**
  1. El dueño consulta los accesos compartidos de su mascota y modifica el rol/permisos o la vigencia temporal, o bien **revoca** el acceso.
  2. El backend verifica la propiedad de la mascota y actualiza o elimina/invalida el permiso en la base de datos.
  3. A partir de ese instante, el usuario invitado pierde inmediatamente las facultades revocadas o modificadas en las siguientes consultas/operaciones.
* **Flujos alternativos / excepciones:**
  * *Acceso compartido inexistente o no perteneciente a la mascota:* Devuelve `404`.

## UC-07: Consultar Mascotas Compartidas Según Rol y Vigencia (Variante Grupo 6)
* **Actor principal:** Usuario invitado (Familiar / Paseador).
* **Precondiciones:** Usuario autenticado (`UC-01`) al que el dueño le compartió una o más mascotas (`UC-05`).
* **Flujo normal:**
  1. El invitado solicita el listado o detalle de mascotas compartidas.
  2. El backend filtra únicamente las mascotas donde el usuario tenga un permiso activo y **no expirado** (`expiresAt == null` o `expiresAt > ahora`).
  3. El backend informa la mascota y el rol/permisos efectivos del invitado para esa mascota.
  4. El frontend renderiza las mascotas compartidas habilitando únicamente las acciones permitidas por ese rol.
* **Flujos alternativos / excepciones:**
  * *Permiso expirado:* El backend considera el permiso vencido; el invitado no ve la mascota como activa ni puede operar sobre ella (`403` si intenta acceder directo).
  * *Intento de acción fuera de rol (p. ej., editar ficha, desvincular collar o compartir con terceros):* El backend bloquea la acción con `403`.

## UC-08: Emitir Token de Embebido Autorizado
* **Actor principal:** Dueño de mascota / Usuario invitado con acceso vigente.
* **Precondiciones:** Usuario autenticado.
* **Flujo normal:**
  1. El frontend solicita un token de embebido al backend para cargar el mapa/estado de las mascotas autorizadas.
  2. El backend calcula qué dispositivos pertenecen a mascotas del usuario **como dueño** o **como invitado con permiso vigente** que incluya visualización/seguimiento.
  3. El backend invoca `ob.embed.createToken` mediante `@ovenbird/node` con alcance restringido a esos dispositivos y corta duración.
  4. El backend devuelve el token (sin exponer jamás `clientSecret`).
* **Flujos alternativos / excepciones:**
  * *Usuario sin dispositivos accesibles:* Responde `403`/`404` o conjunto vacío según contrato acordado, sin filtrar dispositivos de otros usuarios ni de otros grupos.

## UC-09: Enviar Comando al Collar
* **Actor principal:** Dueño de mascota / Usuario invitado con rol autorizado para comandos.
* **Precondiciones:** Usuario autenticado, mascota con dispositivo vinculado y rol/permiso vigente que habilite comandos.
* **Flujo normal:**
  1. El usuario solicita una acción sobre el collar (p. ej., activar aviso local o ajustar intervalo de reporte).
  2. El backend verifica autenticación y autorización del usuario sobre la mascota/dispositivo según su rol y vigencia.
  3. El backend envía la orden a través de `@ovenbird/node` hacia Ovenbird IoT Cloud, que la entrega vía app móvil y unidad ESP32 al collar.
  4. El backend traduce el resultado/error del SDK a una respuesta HTTP coherente.
* **Flujos alternativos / excepciones:**
  * *Rol de solo lectura o permiso vencido:* El backend rechaza con `403`.
  * *Dispositivo inexistente o desconectado/error de SDK:* Traduce a error HTTP adecuado (`404` / `409` / `502`/`503`).

## UC-10: Obtener Posición y Transmitir Telemetría LoRa (Collar — Arduino Nano)
* **Actor principal:** Collar (Arduino Nano).
* **Precondiciones:** Collar alimentado, configurado con su identidad y parámetros de radio acordados (`RadioLoRa` o `RadioSim`).
* **Flujo normal:**
  1. El collar adquiere la posición GPS (real vía u-blox NEO-6M o simulada generando sentencias NMEA desde una ruta pregrabada y procesándolas con la misma librería).
  2. Valida integridad/coherencia de la lectura y arma la trama de telemetría con identificador/secuencia y datos de estado/batería, respetando el formato acordado y dejando en `0`/vacío campos de variante no aplicables para mantener compatibilidad con otros grupos.
  3. Calcula checksum/CRC y transmite la trama por la capa `Radio`.
  4. Escucha brevemente posibles comandos entrantes y mantiene un estado seguro y estable en el tiempo.
* **Flujos alternativos / excepciones:**
  * *Lectura GPS inválida o sin fix:* Descarta o marca la condición de forma segura sin bloquear el ciclo del microcontrolador ni enviar datos corruptos.
  * *Comando entrante con checksum inválido o destino distinto:* Descarta la trama y permanece en estado seguro.

## UC-11: Recepcionar Trama, Sincronizar y Publicar en Nube (Unidad ESP32 + App + Nube)
* **Actor principal:** Unidad de usuario (ESP32) / App móvil Ovenbird Smart / Ovenbird IoT Cloud.
* **Precondiciones:** Trama transmitida por el collar en el canal acordado; unidad vinculada con la app móvil y nube.
* **Flujo normal:**
  1. La unidad ESP32 recibe la trama a través de su capa `Radio`, verifica integridad y descarta paquetes inválidos, corruptos o duplicados; si hay extensiones de variantes de otros grupos que no conoce, las ignora sin romper el parseo.
  2. Expone los datos y confirmaciones de comandos mediante el perfil BLE de Ovenbird IoT Cloud.
  3. La app móvil publica los datos en Ovenbird IoT Cloud y reenvía comandos hacia la unidad/collar.
* **Flujos alternativos / excepciones:**
  * *Pérdida de enlace LoRa o desconexión BLE/nube:* Tolera la demora/pérdida, refleja el estado y permite recuperación automática al restablecerse el enlace.