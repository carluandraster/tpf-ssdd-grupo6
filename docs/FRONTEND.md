# Portal de seguimiento de mascotas

Implementación sobre `main` (`1355122` como base), sin incorporar la rama `local`.
Next.js 15, Pages Router, React 18 y el SDK `@ovenbird/react`.

## Pantallas

| Ruta | Función |
| --- | --- |
| `/login`, `/registro` | Acceso y creación de cuenta. |
| `/` | Selector paginado de todas las mascotas accesibles, perfil central, telemetría, mapa y accesos. |
| `/mascotas` | Listado paginado de mascotas propias y alta. |
| `/mascotas/[petId]` | Ficha, edición, baja confirmada y comandos según rol. |
| `/dispositivos` | Código temporal, instrucciones para Ovenbird Smart, dispositivos, vinculación y desvinculación. |
| `/compartidas` | Mascotas con acceso recibido vigente. |
| `/cuenta` | Perfil de la sesión y cierre de sesión. |
| `/preview` | Demostración visual sin API de dispositivos; datos y mapa explícitamente ilustrativos. |

El perfil dispone la foto sobre un círculo celeste, con tres indicadores a la izquierda y acciones a la derecha. En celular, la foto precede a dos filas de controles. La navegación inferior deja acceso a Panel, Mascotas, Compartidas y Cuenta; Dispositivos también está disponible desde Panel y Cuenta. Las fotos ausentes o que no cargan muestran una huella y no se sustituyen por una mascota ficticia.

## Contrato y permisos

- `NEXT_PUBLIC_API_URL` configura la API (por defecto `/api/v1`). Una ruta de Next transmite `/api/*` al origen indicado por `BACKEND_INTERNAL_URL` en tiempo de ejecución; si no está definido, usa `http://backend:3001`. El destino no se recibe desde el navegador y puede cambiarse recreando el frontend, sin recompilar. Solo el SDK React se comunica con Ovenbird.
- La sesión conserva el Bearer y su vencimiento en `sessionStorage`, separados por URL de API. Al vencer o recibir 401 de una petición autenticada se elimina la sesión y se vuelve al login. Un login fallido no dispara ese evento.
- Se consulta `/capabilities`. Un 404 activa únicamente las funciones base. Compartir y enviar comandos aparecen solo con `sharing-roles`.
- Con `sharing-roles`, Mascotas recorre `/pets` de a 100 registros, conserva el rol `owner` y pagina las propias de a 12. En modo base lee directamente del servidor cada página de 12 registros. El Panel consulta `/pets` con su paginación habitual y Compartidas usa `/pets/shared`.
- El propietario edita, elimina, vincula y administra accesos. El cuidador consulta y envía comandos; el observador consulta. El backend sigue siendo la autoridad y valida cada petición.
- Compartir usa el correo de una cuenta ya registrada. No envía invitaciones por email. Incluye rol, vencimiento opcional mediante días, horas y minutos, edición y revocación. El frontend convierte la duración elegida al `expiresAt` ISO 8601 del contrato; al editar solo el rol conserva el vencimiento existente.
- Las listas y fichas se revalidan periódicamente mientras la pestaña está visible y al volver a ella. Los accesos revocados dejan de verse al revalidar; el token de embebido se solicita con 60 segundos de vigencia. La invalidación de una conexión SSE ya abierta depende además de Ovenbird.
- `OvenbirdProvider`, `DeviceMap`, `useDeviceStatus`, `OnlineBadge` y `BatteryIndicator` manejan mapa y telemetría. Seleccionar una mascota centra su dispositivo. Batería desconocida y ausencia de ubicación se indican sin inventar mediciones.
- Los parches de `frontend/patches/` se aplican al instalar `leaflet` 1.9.4 y `@ovenbird/react` 1.0.0. La instalación falla si un parche deja de aplicar. Al cambiar esas versiones, revisar los parches y volver a ejecutar la regresión del mapa.
- El 202 de comandos se muestra como solicitud aceptada pendiente de ejecución, no como confirmación de que el collar sonó.
- Las mutaciones no se reintentan automáticamente. Si un alta pierde la respuesta, se pide revisar la lista antes de volver a crearla.

## Levantar localmente

Desde la raíz de este repositorio, con un `.env` configurado:

```sh
docker compose up -d --build
```

En la disposición actual del workspace, `.env` está un nivel arriba. Para conservar una base independiente de la otra copia:

```sh
cd /home/nivek/Desktop/SDTP/.entrega-github
sudo docker compose -p sdtp-main --env-file ../.env up -d --build db backend frontend
```

Abrir `http://localhost:3000/preview` para la propuesta visual o `/registro` para usar la API real. Los montajes de Compose incluyen `components`, `lib` y `public` para recargar cambios del frontend. La imagen de desarrollo del backend instala `procps`: Nest necesita `ps` para reiniciar su proceso al detectar cambios.

La cuenta real comienza sin mascotas. Crear una con nombre y especie; opcionalmente se puede usar `http://localhost:3000/images/pet-dog.png` como URL de foto para una demostración local.

Para mapa, emparejamiento y comandos reales hacen falta credenciales válidas de Ovenbird, el origen del navegador autorizado y un dispositivo accesible. La preview no demuestra esas integraciones.

## Verificación

```sh
cd frontend
npm ci
npm test
npm run typecheck
npm run build
# Con los servicios locales levantados:
npm run check:local
npm run check:map
npm run check:pet-lists
npm run check:ui
```

`check:local` verifica la API a través de Next con PostgreSQL real: crea tres cuentas QA de nombres únicos, prueba alta/listado/paginación/edición, aislamiento, roles y revocación; elimina únicamente su propia mascota de prueba. Las tres cuentas quedan identificadas por el sufijo que imprime. No vincula dispositivos ni envía solicitudes a Ovenbird. Solo admite un servidor loopback.

`check:map` se verificó con Node 22 y usa Edge en modo headless en Windows contra `http://localhost:3000`. Intercepta la API y la telemetría en el navegador y ejecuta el código real de React, Ovenbird y Leaflet. Cubre zoom, Centrar, cambios de ubicación y desmontajes por navegación, selección y pérdida de permisos. En otros entornos se puede indicar un Chromium instalado con `MAP_TEST_BROWSER_PATH`.

`check:pet-lists` usa el mismo navegador y comprueba los tres listados, la paginación, el CRUD de propias, el acceso directo y la revalidación de permisos. Las respuestas simuladas incluyen el contrato del Grupo 6, un backend de otra variante y un backend donde `/capabilities` responde 404.

`check:ui` comprueba en Edge las pantallas, los diálogos, el favicon, el foco por teclado y la lectura de la telemetría. Usa respuestas controladas para propietario, cuidador y observador. Los anchos son 320, 375, 390, 430, 600, 768, 820, 1024, 1280, 1440 y 1920 px. También prueba vistas horizontales y la navegación inferior a 667 × 375 px.

En `backend`, ejecutar `npm test -- --runInBand` y `npm run build`. Se agregó una regresión del QueryBuilder de TypeORM: el orden de una consulta paginada con joins debe usar `pet.createdAt` (propiedad de entidad) y desempatar por `pet.id`. El nombre SQL `pet.created_at` provocaba un 500 cuando el listado dejaba de estar vacío.

Revisión manual: registro/login y cierre; alta con/sin foto, edición y cancelación, confirmación de baja; permisos de propietario/cuidador/observador; vencimiento de accesos; error de conectividad y de plataforma; navegación por teclado y diálogos; panel y formularios en móvil y escritorio.

### Resultado de la validación local (27/11/2026)

- Compilación de frontend y backend y chequeos de TypeScript correctos.
- 29 pruebas del backend, 8 del cliente HTTP y 23 comprobaciones HTTP contra los servicios locales correctas.
- En navegador se verificaron registro, ingreso, alta y edición de mascota, creación/cambio/revocación de acceso, cierre de sesión y redirección al login de rutas protegidas.
- Se revisó el panel en escritorio y móvil; a 360 px no presentó desbordamiento horizontal.
- Mapa, vinculación y comandos reales pendientes: las credenciales de Ovenbird están vacías en este entorno. La interfaz informa esa falta de configuración.
- Se dejó la cuenta local de demostración `ana.front.20261127@example.test`, con la mascota `Luna de prueba`, para revisión visual. Los cambios permanecen locales, sin push.

### Auditoría visual y de accesibilidad del 28 de noviembre de 2026

La primera auditoría en Edge abarcó 325 combinaciones de pantallas, diálogos y viewport. Los nombres largos desbordaban el encabezado, el Panel, la ficha y Dispositivos. A 320 px, una fila del diálogo Compartir podía dejar el nombre y el correo en una columna de apenas unos caracteres. El enlace móvil de cuenta se anunciaba por la inicial y `/favicon.ico` devolvía 404.

Los encabezados, fichas, tarjetas y diálogos ahora permiten el ajuste de texto en su ancho real. En tablets, el mapa y los accesos disponen de filas separadas. La navegación inferior reserva su espacio al desplazarse, incluido el margen de seguridad inferior. Se mantuvieron la paleta, la tipografía y las imágenes existentes. El favicon usa la misma huella del encabezado y responde HTTP 200 con `image/x-icon`.

Con preferencia oscura, el SDK aplicaba un texto claro a la batería sobre la tarjeta blanca, con un contraste de 1,17:1. El porcentaje alcanzó 12,86:1 y el texto Sin datos 4,94:1 tanto con preferencia clara como oscura. El Panel muestra Alta, Media o Baja según la lectura y distingue una batería real de 0 % de una lectura ausente o inválida. Las señales válidas conservan su fecha en un elemento `time`. [WCAG 2.2, contraste mínimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

La auditoría final comprueba las seis pantallas autenticadas con cada rol, el inicio de sesión, el registro y siete diálogos. También verifica el enlace para saltar al contenido, el foco al cerrar el diálogo, las etiquetas de contraseña y permisos, la asociación de errores con sus campos y la estabilidad del mapa ante una respuesta de revalidación lenta. [WCAG 2.2, foco visible ante contenido superpuesto](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)

Pasaron las 403 combinaciones de pantallas y viewport de `check:ui`, los 10 escenarios de `check:pet-lists` y los 8 de `check:map`. También pasaron las 13 pruebas unitarias, TypeScript y la compilación de Next.js. Las pruebas de navegador se ejecutaron contra el frontend existente en `localhost:3000`.

La verificación se hizo en Edge de escritorio con los viewports indicados y telemetría controlada. Las resoluciones móviles se probaron mediante emulación de tamaño.

## Imagen de la propuesta

`frontend/public/images/pet-dog.png` es un recurso generado con la herramienta integrada de imágenes a partir de la referencia visual del usuario. Se usa en el acceso y en la preview; las mascotas reales muestran su propia URL de foto. El archivo está dentro del repositorio.

Prompt utilizado:

> Extract and recreate only the full-body seated curly brown and white dog from the center of this reference as a high quality photorealistic isolated web asset. Keep the same friendly dog appearance, seated pose, frontal angle, visible paws and entire silhouette. Remove ALL text, icons, blue circle, background and UI. Truly transparent alpha background, no white rectangle, no floor, only a faint soft contact shadow if natural. Portrait composition with small padding, realistic detailed fur, no accessories. This is an illustration asset for the pet profile preview and authentication screen, not a logo.
