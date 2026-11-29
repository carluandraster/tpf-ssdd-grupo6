# TP Final · Sistema IoT de seguimiento de mascotas · Grupo 6 (Rodríguez)

## Integrantes:
- Ariel **Rodríguez**
- Juan **Bondoni**
- Bautista **Aliende**
- Carlos Andrés **Efstratiadis**
- Kevin **Zamora**

Este repositorio reúne el firmware, el backend NestJS, el frontend Next.js y la documentación de análisis, diseño e interoperabilidad del Trabajo Práctico Final de Sistemas Distribuidos. El proyecto aborda los dos roles planteados en la consigna ([TP FINAL CONSIGNA v1.4.pdf](<TP FINAL CONSIGNA v1.4.pdf>) / [versión Markdown](<docs/TP FINAL CONSIGNA v1.4.md>)): **fabricante del dispositivo** (collar LoRa + unidad ESP32 con puente BLE) e **integrador de Ovenbird IoT Cloud** (backend NestJS y portal web Next.js).

> **Estado actual del repositorio:** el backend NestJS (API interoperable `/api/v1`, PostgreSQL con migraciones TypeORM, integración con `@ovenbird/node`, tokens de embebido y variante `sharing-roles`) y el frontend Next.js (portal adaptable a móvil/escritorio, mapa y telemetría con `@ovenbird/react`, roles y pruebas automatizadas) están implementados y verificados. Los proyectos de firmware en `firmware/collar` y `firmware/unit` se encuentran preparados como esqueletos PlatformIO/Wokwi para compilación y simulación sobre el protocolo LoRa y el perfil BLE v1 ya especificados.

---

## Tabla de contenidos

1. [Variante asignada: Compartir mascota y roles (`sharing-roles`)](#variante-asignada-compartir-mascota-y-roles-sharing-roles)
2. [Arquitectura del sistema](#arquitectura-del-sistema)
3. [Cómo ejecutar cada componente](#cómo-ejecutar-cada-componente)
4. [Variables de entorno](#variables-de-entorno)
5. [Decisiones de diseño](#decisiones-de-diseño)
6. [Justificación de las técnicas para cumplir los requisitos no funcionales](#justificación-de-las-técnicas-para-cumplir-los-requisitos-no-funcionales)
7. [Estructura del repositorio y documentación relacionada](#estructura-del-repositorio-y-documentación-relacionada)

---

## Variante asignada: Compartir mascota y roles (`sharing-roles`)

La variante asignada al **Grupo 6** es **Compartir mascota y roles** (`sharing-roles`). Permite que el dueño de una mascota comparta su seguimiento con otras cuentas registradas (por ejemplo, familiares o un paseador), otorgando a cada persona un **rol diferenciado** y, opcionalmente, una **vigencia temporal limitada** (`expiresAt`), asegurando que nadie acceda a información ni operaciones que no se le hayan concedido.

### Matriz de roles y permisos

| Operación | `owner` (Dueño) | `caregiver` (Cuidador) | `viewer` (Observador) |
| --- | :---: | :---: | :---: |
| Ver perfil, telemetría en vivo y mapa de la mascota | Sí | Sí | Sí |
| Solicitar `embed-token` para el dispositivo vinculado | Sí (TTL 30–3600 s) | Sí (TTL máx. 60 s y acotado a `expiresAt`) | Sí (TTL máx. 60 s y acotado a `expiresAt`) |
| Enviar comandos al collar (`find_me`, `report_interval_s`) | Sí | Sí | No (`403`) |
| Editar o eliminar la mascota | Sí | No (`403`) | No (`403`) |
| Vincular o desvincular dispositivo | Sí | No (`403`) | No (`403`) |
| Listar, crear, modificar o revocar accesos compartidos | Sí | No (`403`) | No (`403`) |

### Comportamiento clave de la variante

- **Accesos temporales y revocación:** un acceso compartido puede ser permanente (`expiresAt: null`) o tener vencimiento explícito (en el portal se configura en días, horas y minutos y se convierte a ISO 8601). El dueño puede modificar el rol o extender/acortar la vigencia y revocar el acceso en cualquier momento. La revocación es lógica (`revoked`, `revoked_at`) y bloquea de inmediato nuevas operaciones y emisiones en el backend.
- **Límite residual documentado en Ovenbird Cloud:** los tokens de embebido compartidos se emiten con un techo de 60 segundos y nunca más allá de `expiresAt`; el portal revalida permisos periódicamente y aborta el mapa/SSE al detectar una baja o vencimiento. Como la API pública de Ovenbird no expone revocación individual de un JWT ya emitido, un cliente no cooperativo podría usar un token previamente entregado hasta su vencimiento (máximo 60 s). Ver análisis y pruebas en [backend/docs/verificacion-tokens-ovenbird.md](backend/docs/verificacion-tokens-ovenbird.md).
- **Extensión compatible e ignorable:** el backend anuncia `"sharing-roles"` en `GET /api/v1/capabilities` y expone seis rutas propias (`/api/v1/pets/shared`, `/api/v1/pets/{petId}/shares`, `/api/v1/pets/{petId}/shares/{shareId}` y `/api/v1/pets/{petId}/commands`), marcadas con `x-variant: "sharing-roles"` en Swagger (`/api/docs`). Además, `GET /api/v1/pets` incluye tanto mascotas propias como compartidas vigentes agregando el campo extra `role` (ignorable por frontends de otros grupos). El detalle contractual completo está en [docs/contracts/README.md](docs/contracts/README.md).

---

## Arquitectura del sistema

El sistema se organiza en seis nodos principales conectados a través de tres interfaces estandarizadas entre los grupos (Interfaz 1: LoRa/`RadioSim`, Interfaz 1b: Perfil BLE v1, Interfaz 2: API REST `/api/v1`) y los SDKs oficiales de la plataforma externa (`@ovenbird/node` y `@ovenbird/react`).

```mermaid
flowchart TB
    subgraph Hardware["Dispositivo IoT (Grupo 6 — Especificado / Esqueleto PlatformIO)"]
        Collar["Collar — Arduino Nano v3<br/>GPS (NEO-6M / NMEA simulado) + Buzzer/LED<br/>Capa Radio (RadioLoRa SX1278 433 MHz / RadioSim)"]
        Unit["Unidad de usuario — ESP32 Wemos D1 R32<br/>Capa Radio (RadioLoRa / RadioSim) + Validador CRC/SEQ<br/>Puente BLE v1 (ob.lora.unit) + Buzzer/LED"]
        Collar <==>|"Interfaz 1: Trama binaria v1<br/>(LoRa 433 MHz o RadioSim 115200 8N1)"| Unit
    end

    subgraph Catedra["Plataforma externa (Cátedra)"]
        App["App móvil Ovenbird Smart<br/>(Android — emparejamiento y puente)"]
        Cloud["Ovenbird IoT Cloud<br/>(REST API, SSE, Pairing Codes, Embed Tokens)"]
        App <==>|"HTTPS (TLS)"| Cloud
    end

    subgraph LocalStack["Aplicación Web e Integrador (Grupo 6 — Docker Compose)"]
        Browser["Navegador (Escritorio / Móvil)<br/>React 18 + @ovenbird/react"]
        Frontend["Frontend — Next.js 15 (Pages Router)<br/>Puerto :3000 · Proxy /api/* → Backend"]
        Backend["Backend — NestJS 10 (TypeScript)<br/>Puerto :3001 · /api/v1 + Swagger /api/docs<br/>Auth · Pets · SharingRoles · Devices · Ovenbird (@ovenbird/node)"]
        DB[("PostgreSQL 16<br/>users · pets · pet_shares · pairing_codes<br/>(Red interna Compose)")]

        Browser <-->|"HTTP :3000"| Frontend
        Frontend <-->|"Interfaz 2: REST /api/v1<br/>(Proxy interno :3001)"| Backend
        Backend <-->|"TypeORM + Migraciones"| DB
    end

    Unit <==>|"Interfaz 1b: Perfil BLE v1<br/>(INFO / STATUS / CMD / ACK)"| App
    Backend <==>|"HTTPS · @ovenbird/node<br/>(clientId / clientSecret)"| Cloud
    Browser <==>|"HTTPS / SSE · @ovenbird/react<br/>(Embed Token corto)"| Cloud
```

### Flujo de responsabilidades

- **Collar y Unidad (`firmware/`):** el collar adquiere posición (GPS real o ruta NMEA simulada), transmite reportes periódicos con cabecera `AA 55`, `DEV_ID`, `SEQ` y `CRC-16/CCITT-FALSE` detrás de una interfaz `Radio` intercambiable, y atiende comandos (`find_me`, `report_interval_s`) con `ACK`. La unidad valida tramas, deduplica secuencias, gestiona estado `collar_online` y expone telemetría/comandos por BLE v1 a la app móvil.
- **Ovenbird IoT Cloud y App móvil (Cátedra):** reciben datos por BLE/HTTPS, gestionan el catálogo de dispositivos del tenant del Grupo 6, validan códigos de emparejamiento y emiten eventos en tiempo real (SSE) y tokens de embebido. No se levantan en Docker Compose.
- **Backend NestJS (`backend/`):** es la autoridad de autenticación (JWT propio), autorización por roles (`owner`/`caregiver`/`viewer`), persistencia de dominio en PostgreSQL, emparejamiento/vinculación de dispositivos, despacho de comandos y emisión de tokens cortos de embebido consumiendo Ovenbird exclusivamente mediante `@ovenbird/node`.
- **Frontend Next.js (`frontend/`):** ofrece el portal web adaptable a escritorio y móvil (autenticación, mascotas, compartidas, dispositivos, ficha central y vista `/preview`), descubre capacidades vía `/api/v1/capabilities`, redirige `/api/*` hacia NestJS y renderiza mapa y telemetría en vivo únicamente a través de `@ovenbird/react` sin conocer secretos de Ovenbird.

Los diagramas detallados de componentes, despliegue, dominio y secuencias se encuentran en [`docs/artefactos de analisis y diseño/`](<docs/artefactos de analisis y diseño/>) y [`backend/docs/`](backend/docs/).

---

## Cómo ejecutar cada componente

### Prerrequisitos

- **Entorno integrado (recomendado):** Docker Engine con Docker Compose y conexión a Internet para descargar imágenes y dependencias.
- **Ejecución local sin Docker:** Node.js 22+, npm y PostgreSQL 16.
- **Integración con Ovenbird Cloud (opcional para vistas reales de mapa/dispositivos):** credenciales `OVENBIRD_CLIENT_ID` y `OVENBIRD_CLIENT_SECRET` del tenant del grupo y el origen local `http://localhost:3000` registrado en `allowedOrigins` de Ovenbird. Sin estas credenciales, el portal funciona completo para cuentas, mascotas, roles y la vista ilustrativa `/preview`, informando en pantalla la ausencia de configuración Cloud.

---

### 1. Stack completo con Docker Compose (PostgreSQL + Backend + Frontend)

1. Crear el archivo `.env` local a partir de la plantilla:

```sh
cp .env.example .env
```

2. Completar en `.env` las credenciales de Ovenbird (`OVENBIRD_CLIENT_ID` y `OVENBIRD_CLIENT_SECRET`) si se desea probar mapa, emparejamiento y comandos reales.

3. Construir y levantar los servicios:

```sh
docker compose up --build
```

Servicios disponibles en `127.0.0.1` (PostgreSQL no publica puerto hacia el host en Compose):

| Servicio | URL local | Descripción |
| --- | --- | --- |
| Frontend (Next.js) | <http://localhost:3000> | Portal principal (cuentas, mascotas, mapa, dispositivos, accesos compartidos) |
| Vista ilustrativa | <http://localhost:3000/preview> | Diseño y flujo de UI con datos demostrativos sin conectar dispositivos |
| Backend healthcheck | <http://localhost:3001/api/health> | Estado del servicio y conectividad con PostgreSQL |
| API REST v1 | <http://localhost:3001/api/v1> | Contrato interoperable + extensión `sharing-roles` |
| Swagger / OpenAPI | <http://localhost:3001/api/docs> | Documentación interactiva (especificación JSON en `/api/docs-json`) |

Comandos operativos útiles:

```sh
# Validar sintaxis de Compose sin iniciar contenedores
docker compose config --quiet

# Verificar conectividad backend -> Ovenbird Cloud (lee como máximo 1 dispositivo, sin exponer secretos)
docker compose exec backend npm run check:ovenbird

# Detener los contenedores (conserva el volumen postgres_data)
docker compose down
```

---

### 2. Backend NestJS (ejecución directa sin Docker)

1. Crear usuario y base de datos en PostgreSQL 16 local:

```sql
CREATE USER sdtp WITH PASSWORD 'change-me-local';
CREATE DATABASE sdtp OWNER sdtp;
```

2. Exportar al menos `DATABASE_URL` y `JWT_SECRET` (ver sección [Variables de entorno](#variables-de-entorno) y [backend/docs/README.md](backend/docs/README.md)).

3. Instalar dependencias, verificar, compilar y ejecutar:

```sh
cd backend
npm ci
npm run typecheck
npm test
npm run build
npm run start:dev
```

Las migraciones de TypeORM (`backend/src/database/migrations/1700000000000-InitialSchema.ts`) se ejecutan automáticamente al iniciar cuando `DB_MIGRATIONS_RUN=true` (por defecto). También pueden ejecutarse o revertirse manualmente:

```sh
npm run migration:run
npm run migration:revert
```

---

### 3. Frontend Next.js (ejecución directa sin Docker)

1. Asegurar que el backend esté escuchando (por defecto en `http://localhost:3001`) y definir `BACKEND_INTERNAL_URL=http://localhost:3001` (en Docker Compose apunta a `http://backend:3001`).

2. Instalar dependencias, verificar y levantar el servidor de desarrollo:

```sh
cd frontend
npm ci
npm run typecheck
npm test
npm run build
npm run dev
```

> `npm ci` ejecuta automáticamente `postinstall` (`patch-package --error-on-fail`), aplicando los parches versionados en `frontend/patches/` para `leaflet@1.9.4` y `@ovenbird/react@1.0.0`.

#### Pruebas de integración y navegador del frontend

Con el stack local corriendo en `http://localhost:3000`:

```sh
cd frontend
npm run check:local      # Smoke E2E HTTP vía proxy Next -> Nest -> PostgreSQL (sin llamadas a Ovenbird)
npm run check:map        # Regresión de ciclo de vida Leaflet/SDK y desmontaje SSE en navegador headless
npm run check:pet-lists  # Listados propias/compartidas/panel y compatibilidad con otros backends
npm run check:ui         # Auditoría visual, contraste y accesibilidad en 13 viewports móvil/escritorio
```

Ver detalles y requisitos de navegador (`MAP_TEST_BROWSER_PATH`) en [docs/FRONTEND.md](docs/FRONTEND.md).

---

### 4. Firmware (Collar y Unidad) y simulación Wokwi

Los proyectos PlatformIO están en `firmware/collar` (Arduino Nano `nanoatmega328`) y `firmware/unit` (ESP32 Wemos D1 R32 `wemos_d1_uno32`), junto con sus archivos `wokwi.toml` y `diagram.json`. El contenedor opcional `firmware-tools` (perfil `tools` en `compose.yaml`) incluye PlatformIO y Wokwi CLI para compilar sin instalar toolchains locales:

```sh
# Compilar firmware del collar (Arduino Nano ATmega328)
docker compose run --rm firmware-tools pio run --project-dir collar

# Compilar firmware de la unidad (ESP32 Wemos D1 R32)
docker compose run --rm firmware-tools pio run --project-dir unit
```

Para ejecutar la simulación en Wokwi CLI (requiere definir `WOKWI_CLI_TOKEN` en `.env`, sin subirlo al repositorio):

```sh
docker compose run --rm firmware-tools wokwi-cli collar
docker compose run --rm firmware-tools wokwi-cli unit
```

> **Notas sobre simulación y hardware:**
> - Los programas actuales en `firmware/collar/src/main.cpp` y `firmware/unit/src/main.cpp` son esqueletos de verificación de compilación; aún no incorporan `RadioLoRa`, `RadioSim`, parser NMEA ni el perfil BLE v1.
> - `firmware/unit/diagram.json` utiliza una ESP32 DevKit simulada como sustituto del chip en Wokwi (no reproduce el cableado físico de la Wemos D1 R32).
> - Wokwi no simula Bluetooth Low Energy: el perfil BLE v1 y el vínculo con la app Ovenbird Smart se validan sobre placa ESP32 física.
> - Los proyectos gratuitos de Wokwi son públicos: nunca deben incluir claves ni identificadores reales.

---

### 5. Interoperabilidad y pruebas cruzadas entre grupos

Para combinar nuestro frontend con el backend de otro grupo, o exponer nuestro backend a un frontend ajeno:

- **Nuestro frontend contra backend externo:** configurar `NEXT_PUBLIC_API_URL` (o `BACKEND_INTERNAL_URL` manteniendo `/api/v1`) hacia la URL del otro grupo. El frontend consulta `GET /api/v1/capabilities` y desactiva automáticamente las pantallas de `sharing-roles` si el backend remoto no declara la variante o responde `404`.
- **Frontend externo contra nuestro backend:** incluir el origen del otro frontend en `CORS_ORIGINS` y registrarlo en `allowedOrigins` de Ovenbird Cloud.

La canalización de CI (`.github/workflows/ci.yml`) valida automáticamente `typecheck`, tests y `build` de backend y frontend, la sintaxis de `compose.yaml` y la compilación PlatformIO de `collar` y `unit`.

---

## Variables de entorno

Las plantillas de desarrollo local están en [`.env.example`](.env.example). **Nunca subir `.env`, tokens ni credenciales reales al repositorio.** Las contraseñas y secretos de ejemplo deben reemplazarse obligatoriamente fuera del entorno local.

| Variable | Componente | Obligatoria | Valor por defecto / ejemplo (sin secretos) | Descripción |
| --- | --- | :---: | --- | --- |
| `POSTGRES_DB` | `db` / Compose | Sí | `sdtp` | Nombre de la base de datos PostgreSQL creada por Compose. |
| `POSTGRES_USER` | `db` / Compose | Sí | `sdtp` | Usuario de PostgreSQL usado por el contenedor de base de datos y para armar `DATABASE_URL`. |
| `POSTGRES_PASSWORD` | `db` / Compose | Sí | `change-me-local` | Contraseña de PostgreSQL (cambiar fuera de desarrollo local). |
| `DATABASE_URL` | `backend` | Sí | `postgresql://<user>:<pass>@db:5432/<db>` | Cadena de conexión PostgreSQL para TypeORM (armada automáticamente en `compose.yaml`). |
| `DB_MIGRATIONS_RUN` | `backend` | No | `true` | Si es distinto de `false`, ejecuta automáticamente las migraciones de TypeORM al iniciar. |
| `PORT` | `backend` / `frontend` | No | `3001` (backend) / `3000` (frontend) | Puerto HTTP interno de escucha de cada servicio. |
| `NODE_ENV` | `backend` | No | `development` | En `production`, el backend rechaza el secreto JWT por defecto y exige `JWT_SECRET` >= 16 caracteres. |
| `JWT_SECRET` | `backend` | Sí en prod | `change-me-local-jwt-secret-min-32-chars` | Clave simétrica para firmar y verificar JWT de sesión propios. |
| `JWT_EXPIRES_IN_S` | `backend` | No | `3600` | Tiempo de vida en segundos de los JWT de sesión del backend. |
| `CORS_ORIGINS` | `backend` | No | `*` (permite origen solicitante) | Lista separada por comas de orígenes CORS permitidos (p. ej. `http://localhost:3000,http://127.0.0.1:3000`). |
| `FRONTEND_ORIGIN` | `backend` (Compose) | No | `http://localhost:3000` | Origen principal del portal web documentado en Compose. |
| `OVENBIRD_URL` | `backend` | No | `https://iotplatform.ovenbirdconsulting.com.ar` | URL base de la API de Ovenbird IoT Cloud. |
| `OVENBIRD_CLIENT_ID` | `backend` | Para Cloud | *(vacío en `.env.example`)* | Identificador del integrador del tenant asignado por la cátedra. Nunca se envía al navegador. |
| `OVENBIRD_CLIENT_SECRET` | `backend` | Para Cloud | *(vacío en `.env.example`)* | Secreto del integrador del tenant asignado por la cátedra. Nunca se envía al navegador. |
| `BACKEND_INTERNAL_URL` | `frontend` | No | `http://backend:3001` | Destino del rewrite `/api/*` en `frontend/next.config.mjs` (usar `http://localhost:3001` sin Docker). |
| `NEXT_PUBLIC_API_URL` | `frontend` | No | `/api/v1` | URL base de la API consumida desde el navegador (relativa vía proxy o absoluta para pruebas cruzadas). |
| `NEXT_PUBLIC_OVENBIRD_URL` | `frontend` | No | `https://iotplatform.ovenbirdconsulting.com.ar` | URL de Ovenbird IoT Cloud utilizada por `@ovenbird/react`. |
| `WATCHPACK_POLLING` | `frontend` (Compose) | No | `true` | Habilita detección por polling para recarga en caliente en contenedores sobre Windows/macOS. |
| `WOKWI_CLI_TOKEN` | `firmware-tools` | Opcional | *(vacío en `.env.example`)* | Token personal para ejecutar simulaciones con `wokwi-cli`. |
| `LOCAL_API_URL` | Tests frontend | Opcional | `http://127.0.0.1:3000/api/v1` | Endpoint loopback contra el cual corre `npm run check:local`. |
| `MAP_TEST_BROWSER_PATH` | Tests frontend | Opcional | *(autodetección Edge/Chromium)* | Ruta a un binario Chromium/Edge para `check:map`, `check:pet-lists` y `check:ui`. |

---

## Decisiones de diseño

1. **Elección de versiones compatibles con los SDKs de la cátedra:** se adoptó **NestJS 10** + **TypeORM** + **PostgreSQL 16** en el backend y **Next.js 15 con Pages Router** + **React 18** en el frontend, garantizando compatibilidad directa con `@ovenbird/node` y `@ovenbird/react` (este último requiere React 18).
2. **Arquitectura por capas e inversión de dependencias en backend:** cada dominio (`auth`, `pets`, `sharing`, `devices`, `capabilities`, `ovenbird`) separa controladores HTTP, DTOs validados, servicios de negocio y repositorios detrás de interfaces inyectables (`IUserRepository`, `IPetRepository`, `ISharingRepository`, `IPairingCodeRepository`, `IOvenbirdGateway`). Esto permite sustituir TypeORM u Ovenbird por implementaciones en memoria/simuladas en pruebas unitarias y de contrato HTTP.
3. **Proxy interno `/api/*` y separación estricta de sesiones y secretos:** Next.js reescribe `/api/:path*` hacia `BACKEND_INTERNAL_URL`, evitando problemas de CORS en local y manteniendo `OVENBIRD_CLIENT_ID` y `OVENBIRD_CLIENT_SECRET` confinados al servidor. El navegador guarda únicamente el JWT propio en `sessionStorage` (aislado por URL de API) y recibe tokens de embebido cortos desde `POST /api/v1/embed-token` para consumir Ovenbird solo mediante `@ovenbird/react`.
4. **Control de acceso centralizado en el servidor y revocación segura (`sharing-roles`):**
   - `SharingService` y `PetRoleGuard` resuelven el rol efectivo (`owner`, `caregiver`, `viewer`) verificando revocación lógica (`revoked = false`) y vigencia (`expires_at IS NULL OR expires_at > now`) en cada petición, devolviendo `404` ante recursos inexistentes o sin acceso (para evitar enumeración) y `403` cuando el rol no autoriza la operación.
   - El esquema SQL (`1700000000000-InitialSchema.ts`) impone un índice único parcial sobre `(pet_id, user_id) WHERE revoked = false`, impidiendo duplicar accesos vigentes, y `updateIfNotRevoked` condiciona las actualizaciones a `revoked = false` para no reactivar un permiso revocado concurrentemente.
5. **Política de TTL acotado y revalidación post-emisión para `embed-token`:** mientras el dueño conserva el TTL solicitado (30 a 3600 s, 900 s por defecto), cualquier emisión que involucre una mascota compartida se limita a un máximo de 60 s y al vencimiento más próximo entre los permisos incluidos (rechazando con `403` si restan menos de 30 s). Además, `DeviceService.issueEmbedToken` vuelve a verificar vínculos y permisos *después* de recibir la respuesta de Ovenbird (descartando tokens si el acceso cambió durante la llamada remota) y marca la respuesta con `Cache-Control: no-store`.
6. **Aislamiento de dispositivos libres en un tenant compartido:** dado que Ovenbird Cloud no informa qué cuenta de nuestra aplicación canjeó un `pairing_code`, el backend registra localmente cada código emitido por usuario (`pairing_codes`, vigencia de 10 minutos). En `GET /api/v1/devices` y `PUT /api/v1/pets/{petId}/device`, un dispositivo libre solo es visible y vinculable si su fecha de creación coincide exclusivamente con la ventana de emparejamiento de un único usuario (con margen de desfasaje de reloj de 30 s); ante ventanas solapadas de usuarios distintos, el dispositivo se oculta para evitar atribución ambigua.
7. **Estabilidad del mapa embebido mediante parches versionados (`patch-package`):** durante la validación con Leaflet 1.9.4 y `@ovenbird/react` 1.0.0 se detectaron excepciones al desmontar el mapa durante animaciones de zoom (`_leaflet_pos`) y lectores SSE que permanecían activos al cambiar de mascota o revocar permisos. Se resolvieron con parches mínimos versionados en `frontend/patches/` aplicados de forma determinista en `postinstall`, evitando bifurcar dependencias y manteniendo pruebas automatizadas (`check:map`) para detectar regresiones al actualizar. Ver [docs/verificacion-estabilidad-mapa.md](docs/verificacion-estabilidad-mapa.md).
8. **Interoperabilidad mediante contrato común y degradación limpia:** el backend utiliza `ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true })` para tolerar campos adicionales de otras variantes, expone errores uniformes en formato **RFC 9457** (`application/problem+json`), publica Swagger en `/api/docs` y permite al frontend adaptarse automáticamente según `GET /api/v1/capabilities`. En firmware, el diseño acordado abstrae el transporte detrás de la interfaz `Radio` (`RadioLoRa` / `RadioSim`) y usa TLVs ignorables en la trama binaria v1.

---

## Justificación de las técnicas para cumplir los requisitos no funcionales

A continuación se detalla qué técnicas se eligieron y por qué para cada categoría de la Sección 4 de la consigna. Se distingue explícitamente lo implementado y verificado en backend/frontend de lo especificado en el contrato para el tramo de firmware (aún pendiente de integración física).

### 1. Robustez y disponibilidad

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Recuperación** | En backend: `TypeOrmModule` configurado con `retryAttempts: 10` y `retryDelay: 1000`, junto a `healthcheck` de PostgreSQL (`pg_isready`) y `depends_on: condition: service_healthy` en Compose; traductor de fallos transitorios de Ovenbird a `502`/`503`. En frontend: hook `useResource` con revalidación periódica y al recuperar visibilidad/foco, reconexión SSE del SDK con cancelación limpia por `AbortController` y estados explícitos de reintento. En firmware (diseñado): detección de enlace caído (`collar_online`), cola de comandos y reconexión BLE/LoRa. | Evita caídas en cascada durante arranques desfasados de la base de datos o cortes transitorios de red/Cloud y garantiza que el usuario recupere la vista en vivo sin recargar la aplicación. |
| **Estado seguro** | En backend: borrado de mascota en transacción atómica (desvincula dispositivo y elimina en cascada), `synchronize: false` para impedir alteraciones destructivas de esquema y rechazo de mutaciones ambiguas (p. ej. vinculación ambigua o `embed-token` con vigencia insuficiente). En frontend: sin reintentos automáticos en mutaciones (`POST`/`PATCH`/`DELETE`), cierre inmediato de SSE/mapa al perder permisos y confirmación explícita antes de dar de baja. En firmware (especificado): temporizadores de autoapagado para buzzer/LED tras `find_me` e inicialización en estado inactivo ante reinicio. | Previene estados inconsistentes (duplicados, permisos reactivados o actuadores encendidos indefinidamente) frente a fallos parciales o pérdidas de conectividad. |
| **Estabilidad** | En backend: paginación acotada en API, límite de 50 dispositivos en `embed-token` y limpieza de recursos manejada por NestJS/pg pool. En frontend: parches en `leaflet` y `@ovenbird/react` para cancelar timers de animación, listeners y streams SSE al desmontar, evitando fugas de memoria y errores de referencia desmontada (`check:map`). En firmware (especificado): buffers estáticos acotados y cola fija (≥ 4 comandos) sin asignación dinámica descontrolada en Arduino Nano. | Garantiza operación sostenida sin degradación de memoria ni bloqueos tanto en sesiones prolongadas del navegador como en microcontroladores con RAM limitada. |

### 2. Confiabilidad de los datos

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Integridad** | Validación estricta de DTOs con `class-validator` (`name`/`species` no vacíos ni compuestos solo por espacios, `IsUrl` HTTP/HTTPS para `photoUrl`, validador propio `IsCalendarDateOrIso8601` para fechas), restricciones SQL (`FOREIGN KEY`, `UNIQUE` en `email` y `device_id`, índice único parcial en `pet_shares`) y deduplicación de `deviceIds` en `embed-token`. En firmware (especificado en Interfaz 1): cabecera `AA 55`, versión `0x01`, `DEV_ID` y verificación `CRC-16/CCITT-FALSE` con descarte silencioso de tramas corruptas. | Impide que datos malformados, duplicados o alterados por ruido en radio ingresen a la base de datos o corrompan el estado de seguimiento. |
| **Trazabilidad** | `CorrelationLoggerMiddleware` propaga o genera `X-Correlation-Id` en cada petición HTTP; entidades persistidas con UUID, `created_at`/`updated_at`/`revoked_at`; comandos devuelven identificador de aceptación (`202 Accepted`) y en UI las lecturas válidas preservan marca temporal en `<time>`. En firmware (especificado): contador de secuencia `SEQ` en telemetría y `CMD_ID` en comandos/ACK para detectar pérdidas, reordenamientos y repeticiones sin reejecutar acciones. | Permite reconstruir la secuencia de eventos entre cliente, backend y dispositivo y distinguir duplicados de eventos genuinos. |
| **Tolerancia a fallas de enlace** | En frontend: `lib/api.ts` distingue timeouts y fallas de red de errores HTTP; `useResource` mantiene el último dato conocido durante revalidaciones en segundo plano para evitar parpadeos; `PetOverview` muestra claramente conexión (`OnlineBadge`), nivel de batería (`BatteryIndicator`, diferenciando `0 %` real de lectura ausente/desconocida) y última vez visto; los comandos `202` se presentan como «pendientes de ejecución» y no como confirmación física. En firmware (especificado): reintentos de comando y reporte de `collar_online = false` ante ausencia de tramas. | Hace visibles las demoras o cortes de conectividad sin engañar al usuario ni inventar mediciones inexistentes. |

### 3. Seguridad

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Secretos** | Variables de entorno fuera del código fuente, `.env` ignorado por `.gitignore`, plantilla sin valores reales (`.env.example`), `OVENBIRD_CLIENT_ID`/`OVENBIRD_CLIENT_SECRET` accesibles únicamente en el backend y rechazo de `JWT_SECRET` por defecto cuando `NODE_ENV=production`. Respuestas de `embed-token` con `Cache-Control: no-store`. | Elimina la exposición accidental de credenciales en el repositorio, en el bundle del navegador o en cachés intermedios. |
| **Entradas no confiables** | `ValidationPipe` global con `whitelist: true` y `transform: true`, verificación estricta de UUIDs en repositorios antes de consultar PostgreSQL, validación de formato de fechas, roles y parámetros de comandos (`find_me`, `report_interval_s`), y consultas parametrizadas con TypeORM (sin concatenación SQL). En firmware (especificado): validación de longitud, versión, CRC y rangos de comandos antes de actuar. | Mitiga inyección SQL, manipulación de parámetros, tipos inesperados y tramas maliciosas desde red o radio. |
| **Acceso** | Autenticación JWT propia verificada por `JwtAuthGuard` en rutas protegidas; autorización en servidor por recurso, rol y vigencia mediante `PetRoleGuard` y `SharingService`; ocultamiento de existencia de mascotas ajenas (`404`); política de TTL acotado (≤ 60 s) y revalidación post-emisión en `embed-token`; aislamiento de dispositivos libres por ventana de `pairing_codes`. | Aplica el principio de mínimo privilegio en el servidor independientemente del cliente web utilizado, cumpliendo el núcleo de la variante `sharing-roles`. |
| **Identidad de los dispositivos** | En el tramo Unidad ↔ Ovenbird, cada unidad opera con identidad propia (`UID` / `bridgeToken`) y código de emparejamiento temporal de un solo uso provisto por Ovenbird Cloud dentro del tenant exclusivo del Grupo 6. En backend, la restricción `UNIQUE(device_id)` impide vincular un mismo dispositivo a dos mascotas simultáneamente. | Evita el acceso cruzado entre tenants de distintos grupos y garantiza asociación unívoca dispositivo–mascota. |
| **Protección de la información** | Contraseñas almacenadas con `scrypt` (`KEY_LENGTH = 64`), sal criptográfica aleatoria de 16 bytes por usuario (`randomBytes`) y verificación en tiempo constante (`timingSafeEqual`) en `PasswordHasher`. Comunicación hacia Ovenbird IoT Cloud siempre sobre HTTPS/TLS; en Compose local los puertos 3000 y 3001 se publican únicamente en `127.0.0.1` y PostgreSQL permanece en la red privada interna. *(Para despliegues públicos se debe habilitar TLS/HTTPS en el proxy inverso).* | Protege credenciales ante compromisos de base de datos y ataques de temporización, y restringe la superficie de exposición de los servicios locales. |

### 4. Mantenibilidad y calidad

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Modularidad** | Módulos NestJS por dominio (`Auth`, `Pets`, `Sharing`, `Devices`, `Capabilities`, `Ovenbird`), componentes y hooks desacoplados en Next.js (`lib/api.ts`, `lib/session.tsx`, `lib/use-resource.ts`, `lib/owned-pets.ts`, `components/*`), y proyectos separados `firmware/collar`, `firmware/unit` y `firmware/shared`. | Facilita localizar cambios, incorporar la variante `sharing-roles` sin contaminar el núcleo y trabajar en paralelo entre integrantes. |
| **Independencia** | Adaptador `OvenbirdSdkAdapter` detrás de `IOvenbirdGateway`, repositorios detrás de interfaces, proxy configurable en Next.js y capa `Radio` (`RadioLoRa` / `RadioSim`) + parser NMEA compartido en el diseño de firmware. | Permite probar backend y frontend sin hardware ni llamadas reales a Cloud, y sustituir el transporte LoRa por puerto serie en Wokwi. |
| **Configurabilidad** | Toda la configuración de puertos, base de datos, JWT, CORS, URLs de API/Cloud y herramientas se inyecta por variables de entorno documentadas en `.env.example`, `compose.yaml` y este README. | Permite cambiar de entorno (local, Docker, despliegue o pruebas cruzadas entre grupos) sin recompilar ni editar código. |
| **Verificabilidad** | Pruebas unitarias e integración HTTP con Jest en backend (`auth`, `pets`, `devices`, `sharing`, repositorios, filtro RFC 9457 y contrato API con SDK simulado), tests unitarios del cliente HTTP en frontend (`node --test`), smoke E2E contra PostgreSQL real (`check:local`), pruebas de navegador headless (`check:map`, `check:pet-lists`, `check:ui`), y CI en `.github/workflows/ci.yml`. | Detecta regresiones de contrato, permisos, mapa y diseño responsive de manera automatizada antes de cada integración. |
| **Manejo de errores** | `ProblemDetailsExceptionFilter` unifica todas las respuestas de error del backend en **RFC 9457** (`application/problem+json` con `type`, `title`, `status`, `detail`, `code` y `errors` por campo) y traduce errores del SDK `@ovenbird/node` (`404`, `422`, `429`, `502`, `503`) sin filtrar stack traces ni secretos. El frontend presenta mensajes claros por campo y alertas visibles de estado. | Ofrece diagnóstico accionable para usuarios e integradores de otros grupos sin exponer detalles internos del servidor. |

### 5. Interoperabilidad entre grupos

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Intercambiabilidad** | Adopción estricta de las 14 rutas comunes en `/api/v1`, configuración externa de `NEXT_PUBLIC_API_URL`/`CORS_ORIGINS`, y especificación común de trama binaria LoRa v1 y Perfil BLE v1. | Permite combinar nuestro frontend o backend con los de otros grupos (y, una vez integrado el firmware, cruzar collar y unidad) con cambios mínimos de configuración. |
| **Contratos acordados** | Adherencia al documento común vigente ([ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md)), documentación de la extensión propia en [docs/contracts/README.md](docs/contracts/README.md) y publicación automática de OpenAPI/Swagger en `/api/docs`. | Reduce ambigüedades antes y durante las integraciones cruzadas y brinda una especificación verificable en ejecución. |
| **Compatibilidad de las variantes** | Descubrimiento mediante `GET /api/v1/capabilities` (con degradación limpia ante `404` o ausencia de `sharing-roles`), `ValidationPipe` tolerante a campos adicionales (`forbidNonWhitelisted: false`), `role` como campo extra ignorable en `/api/v1/pets`, y soporte de TLVs opcionales ignorables en la trama LoRa v1. | Garantiza que las extensiones del Grupo 6 no rompan clientes de otros grupos y que nuestro frontend funcione contra backends con variantes ajenas. |
| **Comprobación** | Pruebas automatizadas en `check:pet-lists` simulando un backend base (sin `/capabilities`) y un backend con variante ajena, además de un flujo dedicado de intercambio en `.github/workflows/demo-switch.yml` para pruebas cruzadas en demostración. *(Las pruebas cruzadas físicas LoRa y bilaterales en vivo entre grupos quedan registradas como paso de validación final en [docs/PENDIENTES_ENTREGA.md](docs/PENDIENTES_ENTREGA.md)).* | Verifica de forma repetible la degradación limpia del portal y agiliza el intercambio real durante la defensa. |

### 6. Eficiencia, observabilidad y documentación

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Eficiencia** | Telemetría en tiempo real vía SSE (`@ovenbird/react`) evitando polling pesado de posiciones; paginación `{ data, meta }` en listados REST y selección directa por `petId` para reducir alcance de tokens. En firmware (especificado en Interfaz 1): trama binaria compacta de cabecera reducida, intervalo de reporte configurable (`report_interval_s`) y ventana RX acotada tras transmisión para interoperar con collares de bajo consumo. | Minimiza tráfico redundante en red/radio y respeta las restricciones energéticas y de ancho de banda del enlace LoRa 433 MHz. |
| **Diagnóstico** | `CorrelationLoggerMiddleware` registra método, ruta sin query string, código HTTP, latencia en ms y `X-Correlation-Id`, evitando registrar tokens, encabezados `Authorization` o parámetros sensibles en query; script `npm run check:ovenbird` verifica salida Cloud sin exponer secretos; endpoint `GET /api/health` confirma conectividad con PostgreSQL. | Permite rastrear fallos de extremo a extremo en los logs sin comprometer información confidencial. |
| **Reproducibilidad** | Entorno contenerizado completo en `compose.yaml` (incluyendo `firmware-tools` para PlatformIO/Wokwi), migraciones versionadas en repositorio, `.env.example` alineado, CI reproducible y documentación viva en este README y en `docs/`. | Cualquier integrante o docente puede construir, configurar, ejecutar y verificar cada componente desde cero con instrucciones deterministas. |

---

## Estructura del repositorio y documentación relacionada

```text
.
├── README.md                  # Guía principal, arquitectura, ejecución, variables y justificación de RNF
├── compose.yaml               # Orquestación local: db (PostgreSQL 16), backend, frontend y firmware-tools
├── .env.example               # Plantilla de variables de entorno sin secretos
├── backend/                   # API NestJS 10, TypeORM, migraciones, pruebas Jest y check-ovenbird
├── frontend/                  # Portal Next.js 15 (Pages Router), @ovenbird/react, parches y suites QA
├── firmware/
│   ├── collar/                # Proyecto PlatformIO + Wokwi (Arduino Nano ATmega328)
│   ├── unit/                  # Proyecto PlatformIO + Wokwi (ESP32 Wemos D1 R32)
│   ├── shared/                # Espacio reservado para códecs y protocolo compartido
│   └── tools/                 # Imagen Docker con PlatformIO y Wokwi CLI
├── docs/
│   ├── TP FINAL CONSIGNA v1.4.md
│   ├── FRONTEND.md            # Pantallas, accesibilidad, pruebas y auditoría visual del portal
│   ├── contracts/README.md    # Extensión contractual de la variante sharing-roles
│   ├── interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md  # Contrato común vigente entre grupos
│   └── artefactos de analisis y diseño/  # Modelo de dominio, casos de uso, componentes, despliegue y secuencias
└── .github/workflows/         # CI (ci.yml) e intercambio de demo (demo-switch.yml)
```

### Enlaces de referencia rápida

- **Consigna:** [TP FINAL CONSIGNA v1.4.pdf](<TP FINAL CONSIGNA v1.4.pdf>) · [docs/TP FINAL CONSIGNA v1.4.md](<docs/TP FINAL CONSIGNA v1.4.md>)
- **Acuerdo interoperable entre grupos:** [docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md)
- **Contrato de la variante `sharing-roles`:** [docs/contracts/README.md](docs/contracts/README.md)
- **Guías por componente:** [backend/docs/README.md](backend/docs/README.md) · [docs/FRONTEND.md](docs/FRONTEND.md) · [firmware/shared/README.md](firmware/shared/README.md)
- **Verificaciones y auditorías:** [backend/docs/verificacion-tokens-ovenbird.md](backend/docs/verificacion-tokens-ovenbird.md) · [docs/verificacion-estabilidad-mapa.md](docs/verificacion-estabilidad-mapa.md) · [docs/verificacion-separacion-mascotas.md](docs/verificacion-separacion-mascotas.md) · [docs/AUDITORIA_CONSIGNA.md](docs/AUDITORIA_CONSIGNA.md) · [docs/PENDIENTES_ENTREGA.md](docs/PENDIENTES_ENTREGA.md)
- **Documentación oficial de Ovenbird IoT Cloud:** <https://iotplatform.ovenbirdconsulting.com.ar/plataforma/proyecto>
