# Portal de seguimiento de mascotas

Implementación sobre `main` (`1355122` como base), sin incorporar la rama `local`.
Next.js 15, Pages Router, React 18 y el SDK `@ovenbird/react` existente. No se incorporaron dependencias de ejecución.

## Pantallas

| Ruta | Función |
| --- | --- |
| `/login`, `/registro` | Acceso y creación de cuenta. |
| `/` | Selector paginado, perfil central, telemetría, mapa y accesos. |
| `/mascotas` | Listado paginado y alta. |
| `/mascotas/[petId]` | Ficha, edición, baja confirmada y comandos según rol. |
| `/dispositivos` | Código temporal, instrucciones para Ovenbird Smart, dispositivos, vinculación y desvinculación. |
| `/compartidas` | Mascotas con acceso recibido vigente. |
| `/cuenta` | Perfil de la sesión y cierre de sesión. |
| `/preview` | Demostración visual sin API de dispositivos; datos y mapa explícitamente ilustrativos. |

El perfil dispone la foto sobre un círculo celeste, con tres indicadores a la izquierda y acciones a la derecha. En celular, la foto precede a dos filas de controles. La navegación inferior deja acceso a Panel, Mascotas, Compartidas y Cuenta; Dispositivos también está disponible desde Panel y Cuenta. Las fotos ausentes o que no cargan muestran una huella y no se sustituyen por una mascota ficticia.

## Contrato y permisos

- `NEXT_PUBLIC_API_URL` configura la API (por defecto `/api/v1`, mediante el proxy Next → Nest). Solo el SDK React se comunica con Ovenbird.
- La sesión conserva el Bearer y su vencimiento en `sessionStorage`, separados por URL de API. Al vencer o recibir 401 de una petición autenticada se elimina la sesión y se vuelve al login. Un login fallido no dispara ese evento.
- Se consulta `/capabilities`. Un 404 activa únicamente las funciones base. Compartir y enviar comandos aparecen solo con `sharing-roles`.
- El propietario edita, elimina, vincula y administra accesos. El cuidador consulta y envía comandos; el observador consulta. El backend sigue siendo la autoridad y valida cada petición.
- Compartir usa el correo de una cuenta ya registrada. No envía invitaciones por email. Incluye rol, vencimiento opcional, edición y revocación.
- Las listas y fichas se revalidan periódicamente mientras la pestaña está visible y al volver a ella. Los accesos revocados dejan de verse al revalidar; el token de embebido se solicita con 60 segundos de vigencia. La invalidación de una conexión SSE ya abierta depende además de Ovenbird.
- `OvenbirdProvider`, `DeviceMap`, `useDeviceStatus`, `OnlineBadge` y `BatteryIndicator` manejan mapa y telemetría. Seleccionar una mascota centra su dispositivo. Batería desconocida y ausencia de ubicación se indican sin inventar mediciones.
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
```

`check:local` verifica la API a través de Next con PostgreSQL real: crea tres cuentas QA de nombres únicos, prueba alta/listado/paginación/edición, aislamiento, roles y revocación; elimina únicamente su propia mascota de prueba. Las tres cuentas quedan identificadas por el sufijo que imprime. No vincula dispositivos ni envía solicitudes a Ovenbird. Solo admite un servidor loopback.

En `backend`, ejecutar `npm test -- --runInBand` y `npm run build`. Se agregó una regresión del QueryBuilder de TypeORM: el orden de una consulta paginada con joins debe usar `pet.createdAt` (propiedad de entidad) y desempatar por `pet.id`. El nombre SQL `pet.created_at` provocaba un 500 cuando el listado dejaba de estar vacío.

Revisión manual: registro/login y cierre; alta con/sin foto, edición y cancelación, confirmación de baja; permisos de propietario/cuidador/observador; vencimiento de accesos; error de conectividad y de plataforma; navegación por teclado y diálogos; panel y formularios en móvil y escritorio.

### Resultado de la validación local (27/11/2026)

- Compilación de frontend y backend y chequeos de TypeScript correctos.
- 29 pruebas del backend, 8 del cliente HTTP y 23 comprobaciones HTTP contra los servicios locales correctas.
- En navegador se verificaron registro, ingreso, alta y edición de mascota, creación/cambio/revocación de acceso, cierre de sesión y redirección al login de rutas protegidas.
- Se revisó el panel en escritorio y móvil; a 360 px no presentó desbordamiento horizontal.
- Mapa, vinculación y comandos reales pendientes: las credenciales de Ovenbird están vacías en este entorno. La interfaz informa esa falta de configuración.
- Se dejó la cuenta local de demostración `ana.front.20261127@example.test`, con la mascota `Luna de prueba`, para revisión visual. Los cambios permanecen locales, sin push.

## Imagen de la propuesta

`frontend/public/images/pet-dog.png` es un recurso generado con la herramienta integrada de imágenes a partir de la referencia visual del usuario. Se usa en el acceso y en la preview; las mascotas reales muestran su propia URL de foto. El archivo está dentro del repositorio.

Prompt utilizado:

> Extract and recreate only the full-body seated curly brown and white dog from the center of this reference as a high quality photorealistic isolated web asset. Keep the same friendly dog appearance, seated pose, frontal angle, visible paws and entire silhouette. Remove ALL text, icons, blue circle, background and UI. Truly transparent alpha background, no white rectangle, no floor, only a faint soft contact shadow if natural. Portrait composition with small padding, realistic detailed fur, no accessories. This is an illustration asset for the pet profile preview and authentication screen, not a logo.
