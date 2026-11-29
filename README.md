# TP Final · Sistema IoT de seguimiento de mascotas · Grupo 6 (Rodríguez)

## Integrantes:
- Ariel **Rodríguez**
- Juan **Bondoni**
- Bautista **Aliende**
- Carlos Andrés **Efstratiadis**
- Kevin **Zamora**

Este repositorio reúne el firmware, el backend NestJS, el frontend Next.js y la documentación de análisis, diseño e interoperabilidad del Trabajo Práctico Final de Sistemas Distribuidos. El proyecto aborda los dos roles planteados en la consigna ([TP FINAL CONSIGNA v1.4.pdf](<TP FINAL CONSIGNA v1.4.pdf>) / [versión Markdown](<docs/TP FINAL CONSIGNA v1.4.md>)): **fabricante del dispositivo** (collar LoRa + unidad ESP32 con puente BLE) e **integrador de Ovenbird IoT Cloud** (backend NestJS y portal web Next.js).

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
    subgraph Hardware["Dispositivo IoT (Grupo 6 — Firmware PlatformIO)"]
        Collar["Collar — Arduino Nano / Nano Every<br/>GPS (NEO-6M / TinyGPS++) + Buzzer/LED + Batería<br/>Capa Radio (RadioLoRa SX1278 433 MHz / RadioSim)"]
        Unit["Unidad de usuario — ESP32 (Wemos D1 R32 / DevKit)<br/>Capa Radio (RadioLoRa / RadioSim) + CRC/SEQ + Cola FIFO<br/>Servidor BLE GATT (ob.lora.unit) + Buzzer/LED"]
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

- **Collar y Unidad (`firmware/collar` y `firmware/unidad`):** el collar adquiere posición mediante `TinyGPSPlus` (GPS NEO-6M o entrada NMEA), lee batería por ADC, transmite reportes periódicos con cabecera `AA 55`, `DEV_ID`, `SEQ`, TLV `FW_VERSION` y `CRC-16/CCITT-FALSE` detrás de la capa `Radio` (`RadioLoRa` / `RadioSim`), abre una ventana RX de 500 ms post-telemetría y atiende comandos (`CMD_FIND_ME`, `CMD_SET_INTERVAL`, `CMD_REQ_TELEMETRY`) con `ACK`. La unidad valida tramas, deduplica secuencias, gestiona una cola circular FIFO de comandos con reintentos, detecta pérdida de enlace (`collar_online`) y expone estado y comandos por servidor BLE GATT (`Ovenbird-Unit-G6`) hacia la app móvil.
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

Los proyectos PlatformIO se encuentran en `firmware/collar` (Arduino Nano / Nano Every) y `firmware/unidad` (ESP32), junto con sus archivos `wokwi.toml`, `diagram.json` y el puente de simulación `firmware/unidad/radiosim_bridge.py`.

#### Entornos PlatformIO disponibles

| Proyecto | Entorno (`-e`) | Placa / modo | Uso |
| --- | --- | --- | --- |
| `firmware/collar` | `nano_wokwi` *(por defecto)* | `nanoatmega328` · `RadioSim` | Simulación en Wokwi (UART binario RFC2217 puerto `4000`) |
| `firmware/collar` | `nano_every` | `nano_every` · `RadioSim` | Pruebas por puerto serie en Arduino Nano Every |
| `firmware/collar` | `nano_every_lora` | `nano_every` · `-DUSE_RADIO_SIM=0` | Hardware real con módulo LoRa SX1278 (433.175 MHz) |
| `firmware/unidad` | `esp32dev_wokwi` | `esp32dev` · `-DWOKWI_SIMULATION` | Simulación en Wokwi con `RadioSim` (RFC2217 puerto `4001`, sin BLE) |
| `firmware/unidad` | `esp32dev` | `esp32dev` · `RadioSim` + BLE | ESP32 con BLE activo y radio simulada por serie |
| `firmware/unidad` | `esp32dev_lora` | `esp32dev` · `-DUSE_RADIO_SIM=0` | Hardware real con módulo LoRa SX1278 + BLE |

El contenedor opcional `firmware-tools` (perfil `tools` en `compose.yaml`) incluye PlatformIO y Wokwi CLI para compilar sin instalar toolchains locales:

```sh
# Compilar firmware del collar (por defecto: nano_wokwi; usar -e nano_every_lora para LoRa físico)
docker compose run --rm firmware-tools pio run --project-dir collar

# Compilar firmware de la unidad (esp32dev_wokwi para Wokwi; usar -e esp32dev_lora para LoRa físico)
docker compose run --rm firmware-tools pio run --project-dir unidad -e esp32dev_wokwi
```

#### Simulación conjunta en Wokwi con puente `RadioSim`

El proyecto Wokwi de referencia está publicado en <https://wokwi.com/projects/482044589963015169>. Para enlazar ambos simuladores localmente (ver también `firmware/unidad/src/wokwi-project.txt`):

1. Compilar y arrancar el simulador Wokwi en `firmware/collar` (expone RFC2217 en el puerto `4000`) y en `firmware/unidad` (expone RFC2217 en el puerto `4001`), ya sea desde la extensión Wokwi en VS Code o con Wokwi CLI (`WOKWI_CLI_TOKEN` definido en `.env`):

```sh
docker compose run --rm firmware-tools wokwi-cli collar
docker compose run --rm firmware-tools wokwi-cli unidad
```

2. En una terminal aparte, instalar `pyserial` y ejecutar el puente local que reenvía bytes crudos entre ambos puertos y registra tramas con `CRC-16` válido:

```sh
cd firmware/unidad
python3 -m pip install -r radiosim-requirements.txt
python3 radiosim_bridge.py
```

En el entorno `esp32dev_wokwi`, la unidad encola automáticamente `CMD_REQ_TELEMETRY` y `CMD_FIND_ME` (5 s) al iniciar para verificar el intercambio de telemetría, comandos y `ACK` de extremo a extremo.

> **Notas sobre simulación y hardware:**
> - Wokwi no simula Bluetooth Low Energy: el entorno `esp32dev_wokwi` compila con `-DWOKWI_SIMULATION` (omitiendo la pila BLE), mientras que el servidor GATT y el vínculo con Ovenbird Smart se prueban sobre ESP32 física con `esp32dev` o `esp32dev_lora`.
> - Los proyectos gratuitos de Wokwi son públicos: nunca deben contener claves ni identificadores reales.

---

### 5. Interoperabilidad y pruebas cruzadas entre grupos

Para combinar nuestro frontend con el backend de otro grupo, o exponer nuestro backend a un frontend ajeno:

- **Nuestro frontend contra backend externo:** configurar `NEXT_PUBLIC_API_URL` (o `BACKEND_INTERNAL_URL` manteniendo `/api/v1`) hacia la URL del otro grupo. El frontend consulta `GET /api/v1/capabilities` y desactiva automáticamente las pantallas de `sharing-roles` si el backend remoto no declara la variante o responde `404`.
- **Frontend externo contra nuestro backend:** incluir el origen del otro frontend en `CORS_ORIGINS` y registrarlo en `allowedOrigins` de Ovenbird Cloud.
- **Cruce de collar y unidad entre grupos:** ajustar `GROUP_ID` y `COLLAR_ID` en `firmware/collar/src/config.h` o `firmware/unidad/src/config.h` manteniendo los parámetros físicos comunes (`433.175 MHz`, BW `125 kHz`, `SF7`, CR `4/5`, Sync Word `0x12`) o conectando ambos por `RadioSim` a `115200 8N1`.

La canalización de CI (`.github/workflows/ci.yml`) valida `typecheck`, tests y `build` de backend y frontend, la sintaxis de `compose.yaml` y la compilación de firmware con PlatformIO.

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
8. **Interoperabilidad mediante contrato común y degradación limpia:** el backend utiliza `ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true })` para tolerar campos adicionales de otras variantes, expone errores uniformes en formato **RFC 9457** (`application/problem+json`), publica Swagger en `/api/docs` y permite al frontend adaptarse automáticamente según `GET /api/v1/capabilities`. En firmware (`firmware/collar` y `firmware/unidad`), la capa HAL `radio.h`/`radio.cpp` abstrae el transporte entre `RadioLoRa` (SX1278 por SPI) y `RadioSim` (UART binario a `115200 8N1` seleccionable por `-DUSE_RADIO_SIM=0/1`), y el decodificador de la unidad salta automáticamente TLVs desconocidos en la trama binaria v1.

---

## Justificación de las técnicas para cumplir los requisitos no funcionales

A continuación se detalla qué técnicas se eligieron y por qué para cada categoría de la Sección 4 de la consigna a lo largo de todo el sistema (firmware, backend y frontend).

### 1. Robustez y disponibilidad

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Recuperación** | En backend: `TypeOrmModule` configurado con `retryAttempts: 10` y `retryDelay: 1000`, `healthcheck` de PostgreSQL (`pg_isready`) con `depends_on: condition: service_healthy` en Compose y traducción de fallos transitorios de Ovenbird a `502`/`503`. En frontend: hook `useResource` con revalidación periódica y al recuperar visibilidad/foco, reconexión SSE del SDK con cancelación limpia por `AbortController` y estados explícitos de reintento. En firmware: reinicio automático del *advertising* BLE en `ServerCallbacks::onDisconnect`, reintento de comandos sin `ACK` en `queue_manager.cpp` (hasta 3 intentos con timeout de 1500 ms), resincronización por cabecera `0xAA 0x55` en `RadioSim` y detección/recuperación automática del estado `collar_online` al volver a recibir tramas válidas. | Evita caídas en cascada durante arranques desfasados de la base de datos o cortes transitorios de enlace LoRa/BLE/Cloud y permite recuperar la operación sin intervención manual. |
| **Estado seguro** | En backend: borrado de mascota en transacción atómica (desvincula dispositivo y elimina en cascada), `synchronize: false` para impedir alteraciones destructivas de esquema y rechazo de mutaciones ambiguas. En frontend: sin reintentos automáticos en mutaciones (`POST`/`PATCH`/`DELETE`), cierre inmediato de SSE/mapa al perder permisos y confirmación explícita antes de dar de baja. En firmware: `sensors_init()` arranca buzzer y LED en `LOW` en ambos dispositivos; `sensors_trigger_find_me()` y `sensors_update()` apagan automáticamente los actuadores de forma no bloqueante con aritmética segura frente al desbordamiento de `millis()`, validando además un límite máximo de 60 s en `CMD_FIND_ME`. | Previene estados inconsistentes (duplicados, permisos reactivados o actuadores encendidos indefinidamente) frente a fallos parciales, reinicios o pérdidas de conectividad. |
| **Estabilidad** | En backend: paginación acotada en API, límite de 50 dispositivos en `embed-token` y pool gestionado por TypeORM/pg. En frontend: parches en `leaflet` y `@ovenbird/react` para cancelar timers de animación, listeners y streams SSE al desmontar (`check:map`). En firmware: buffers estáticos acotados de 64 bytes (`rx_buffer`, `tx_buffer`, `rx_candidate`), cola circular fija `command_queue[5]` en `queue_manager.cpp` y ventana de deduplicación fija `recent_sequences[4]` sin asignación dinámica en el bucle principal; en ESP32, `delay(10)` cede CPU periódicamente al scheduler de FreeRTOS para la pila BLE. | Garantiza operación prolongada con uso acotado de memoria y CPU tanto en sesiones largas del navegador como en microcontroladores con RAM limitada (especialmente Arduino Nano). |

### 2. Confiabilidad de los datos

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Integridad** | En backend: DTOs validados con `class-validator` (`name`/`species` no vacíos ni compuestos solo por espacios, `IsUrl` HTTP/HTTPS para `photoUrl`, validador `IsCalendarDateOrIso8601`), restricciones SQL (`FOREIGN KEY`, `UNIQUE` en `email` y `device_id`, índice único parcial en `pet_shares`) y deduplicación de `deviceIds` en `embed-token`. En firmware (`protocolo.cpp`): pipeline de validación de longitud (12–64 bytes), `SYNC` (`0xAA 0x55`), versión (`0x01`), `LEN`, `CRC-16/CCITT-FALSE` (polinomio `0x1021`, init `0xFFFF`), `DEV_ID`, `PLEN` y bits reservados de `FLAGS`, además de CRC físico habilitado en el SX1278 (`LoRa.enableCrc()`) y descarte de posiciones GPS con antigüedad ≥ 5 s (`gps_has_fix()`). | Impide que datos malformados, duplicados o alterados por ruido en radio/serie ingresen a la base de datos o corrompan el estado de seguimiento. |
| **Trazabilidad** | En backend: `CorrelationLoggerMiddleware` propaga o genera `X-Correlation-Id` en cada petición HTTP; entidades con UUID y marcas `created_at`/`updated_at`/`revoked_at`; comandos devuelven `202 Accepted`. En frontend: lecturas válidas conservan su fecha en `<time>`. En firmware: contador secuencial `packet_sequence` (`SEQ` u16) con bit de reinicio en `FLAGS` durante las primeras 3 tramas tras reset, deduplicación por `recent_sequences[4]` en la unidad (reiniciada al observar el bit de reboot), y correlación `CMD_ID` entre comandos enviados y `ACK` recibidos. | Permite ordenar tramas, detectar pérdidas o duplicados, distinguir un reinicio real del collar de una repetición y reconstruir eventos entre cliente, backend y dispositivo. |
| **Tolerancia a fallas de enlace** | En frontend: `lib/api.ts` distingue timeouts y fallas de red de errores HTTP; `useResource` conserva el último dato conocido durante revalidaciones en segundo plano; `PetOverview` muestra conexión (`OnlineBadge`), batería (`BatteryIndicator`, diferenciando `0 %` real de lectura ausente/desconocida) y última vez visto; los comandos `202` se informan como «pendientes de ejecución». En firmware: la unidad encola comandos en FIFO y los despacha dentro de la ventana RX post-telemetría del collar (con reintentos tras `ACK_TIMEOUT_MS = 1500 ms`), y marca `collar_online = false` tras superar `max(60 s, 2 * report_interval_s + 30 s)`, notificando por BLE y alerta local. | Tolera pérdidas o demoras de radio/red sin bloquear el sistema y comunica con precisión al usuario el estado real del enlace y de los comandos. |

### 3. Seguridad

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Secretos** | Variables de entorno fuera del código fuente, `.env` ignorado por `.gitignore`, plantilla sin valores reales (`.env.example`), `OVENBIRD_CLIENT_ID`/`OVENBIRD_CLIENT_SECRET` accesibles únicamente en el backend y rechazo de `JWT_SECRET` por defecto cuando `NODE_ENV=production`. Respuestas de `embed-token` con `Cache-Control: no-store`. Los archivos de firmware y Wokwi no contienen credenciales ni claves reales. | Elimina la exposición accidental de credenciales en el repositorio, en proyectos públicos de Wokwi, en el bundle del navegador o en cachés intermedios. |
| **Entradas no confiables** | En backend: `ValidationPipe` global (`whitelist: true`, `transform: true`), verificación de UUIDs antes de consultar PostgreSQL, validación de fechas, roles y comandos, y consultas parametrizadas con TypeORM. En firmware: validación estricta de tramas entrantes (longitud, `SYNC`, `VER`, `LEN`, `CRC-16`, `DEV_ID`, `PLEN`), rechazo con `ACK_INVALID_PARAM` ante rangos inválidos (`report_interval_s` fuera de 5–3600 s o `find_me` > 60 s) y acotación de parámetros BLE (`<= 8` bytes). | Mitiga inyección SQL, manipulación de parámetros, desbordamientos de buffer y tramas corruptas o ajenas desde red, BLE o radio. |
| **Acceso** | Autenticación JWT propia verificada por `JwtAuthGuard` en rutas protegidas; autorización en servidor por recurso, rol y vigencia mediante `PetRoleGuard` y `SharingService`; ocultamiento de existencia de mascotas ajenas (`404`); política de TTL acotado (≤ 60 s) y revalidación post-emisión en `embed-token`; aislamiento de dispositivos libres por ventana de `pairing_codes`. | Aplica el principio de mínimo privilegio en el servidor independientemente del cliente web utilizado, cumpliendo el núcleo de la variante `sharing-roles`. |
| **Identidad de los dispositivos** | En firmware, cada collar se identifica mediante `DEV_ID = (GROUP_ID << 8) | COLLAR_ID` (`0x0601` por defecto en Grupo 6) y la unidad filtra tramas cuyo `DEV_ID` no coincida, además de anunciarse como `Ovenbird-Unit-G6` (`ob.lora.unit`). En el tramo Unidad ↔ Ovenbird, cada unidad opera con credenciales propias y código de emparejamiento temporal dentro del tenant exclusivo del Grupo 6. En backend, `UNIQUE(device_id)` impide vincular un dispositivo a más de una mascota. | Evita interferencias entre grupos en radio/simulación, impide acceso cruzado entre tenants y garantiza asociación unívoca dispositivo–mascota. |
| **Protección de la información** | Contraseñas almacenadas con `scrypt` (`KEY_LENGTH = 64`), sal criptográfica aleatoria de 16 bytes por usuario (`randomBytes`) y verificación en tiempo constante (`timingSafeEqual`) en `PasswordHasher`. Comunicación hacia Ovenbird IoT Cloud siempre sobre HTTPS/TLS; en Compose local los puertos 3000 y 3001 se publican únicamente en `127.0.0.1` y PostgreSQL permanece en la red privada interna. *(Para despliegues públicos se habilita TLS/HTTPS en el proxy inverso).* | Protege credenciales ante compromisos de base de datos y ataques de temporización, y restringe la superficie de exposición de los servicios locales. |

### 4. Mantenibilidad y calidad

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Modularidad** | Módulos NestJS por dominio (`Auth`, `Pets`, `Sharing`, `Devices`, `Capabilities`, `Ovenbird`), componentes y hooks desacoplados en Next.js (`lib/api.ts`, `lib/session.tsx`, `lib/use-resource.ts`, `lib/owned-pets.ts`, `components/*`), y separación modular en firmware (`main`, `protocolo`, `radio`, `gps`, `sensores`, `queue_manager`, `ble_service`, `config.h`). | Facilita localizar cambios, mantener aislada la variante `sharing-roles` y trabajar en paralelo entre integrantes. |
| **Independencia** | Adaptador `OvenbirdSdkAdapter` detrás de `IOvenbirdGateway`, repositorios detrás de interfaces, proxy configurable en Next.js, capa HAL `radio.h`/`radio.cpp` con `RadioLoRa` y `RadioSim` conmutables por compilación, y desacople BLE en `ble_service.cpp` bajo `-DWOKWI_SIMULATION`. | Permite probar backend, frontend y firmware sin hardware físico ni llamadas reales a Cloud, sustituyendo LoRa por puerto serie/RFC2217 en Wokwi. |
| **Configurabilidad** | Parámetros de backend, frontend y herramientas separados en variables de entorno (`.env.example`, `compose.yaml`); parámetros de hardware, pines SPI/UART, frecuencia LoRa, `GROUP_ID`, `COLLAR_ID`, timeouts y perfiles de compilación centralizados en `config.h` y `platformio.ini`. | Permite cambiar de entorno (local, Docker, Wokwi, placa física o pruebas cruzadas entre grupos) sin reescribir la lógica de negocio. |
| **Verificabilidad** | Pruebas unitarias e integración HTTP con Jest en backend (`auth`, `pets`, `devices`, `sharing`, repositorios, filtro RFC 9457 y contrato API con SDK simulado), tests unitarios del cliente HTTP en frontend (`node --test`), smoke E2E contra PostgreSQL real (`check:local`), pruebas de navegador headless (`check:map`, `check:pet-lists`, `check:ui`), puente `radiosim_bridge.py` con inspección CRC-16 en Wokwi, y CI en `.github/workflows/ci.yml`. | Detecta regresiones de contrato, permisos, mapa, responsive y protocolo binario de forma repetible. |
| **Manejo de errores** | `ProblemDetailsExceptionFilter` unifica todas las respuestas de error del backend en **RFC 9457** (`application/problem+json` con `type`, `title`, `status`, `detail`, `code` y `errors` por campo) y traduce errores de `@ovenbird/node` (`404`, `422`, `429`, `502`, `503`) sin filtrar stack traces ni secretos. El frontend presenta mensajes claros por campo y alertas visibles; el collar responde códigos explícitos (`ACK_OK`, `ACK_INVALID_PARAM`, `ACK_UNSUPPORTED`). | Ofrece diagnóstico claro para usuarios e integradores de otros grupos sin exponer detalles internos del sistema. |

### 5. Interoperabilidad entre grupos

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Intercambiabilidad** | Adopción estricta de las 14 rutas comunes en `/api/v1`, configuración externa de `NEXT_PUBLIC_API_URL`/`CORS_ORIGINS`, parámetros RF comunes (`433.175 MHz`, BW `125 kHz`, `SF7`, CR `4/5`, Sync Word `0x12`), trama binaria v1 (`0xAA 0x55` + `CRC-16/CCITT-FALSE`) y `RadioSim` a `115200 8N1`. | Permite combinar nuestro frontend/backend y collar/unidad con los de otros grupos con cambios mínimos de configuración. |
| **Contratos acordados** | Adherencia al documento común vigente ([ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md)), documentación de la extensión propia en [docs/contracts/README.md](docs/contracts/README.md) y publicación automática de OpenAPI/Swagger en `/api/docs`. | Reduce ambigüedades durante las integraciones cruzadas y brinda una especificación verificable en ejecución. |
| **Compatibilidad de las variantes** | Descubrimiento mediante `GET /api/v1/capabilities` (con degradación limpia ante `404` o ausencia de `sharing-roles`), `ValidationPipe` tolerante a campos adicionales (`forbidNonWhitelisted: false`), `role` como campo extra ignorable en `/api/v1/pets`, y recorrido de TLVs en `firmware/unidad/src/protocolo.cpp` que ignora tipos desconocidos avanzando `tlv_len` bytes. | Garantiza que las extensiones del Grupo 6 no rompan clientes de otros grupos y que tanto el portal como la unidad interoperen con variantes ajenas. |
| **Comprobación** | Pruebas automatizadas en `check:pet-lists` simulando un backend base (sin `/capabilities`) y un backend con variante ajena, flujo dedicado de intercambio en `.github/workflows/demo-switch.yml`, y puente `radiosim_bridge.py` para verificar intercambio binario entre collar y unidad con registro de tramas y CRC. | Verifica de forma repetible la degradación limpia del portal y agiliza el intercambio real durante la demostración. |

### 6. Eficiencia, observabilidad y documentación

| Requisito | Técnicas empleadas | Justificación |
| --- | --- | --- |
| **Eficiencia** | En web: telemetría en tiempo real vía SSE (`@ovenbird/react`) evitando polling pesado de posiciones, paginación `{ data, meta }` y alcance mínimo por `petId`. En firmware: trama binaria compacta (23–28 bytes en telemetría, 12 bytes en `ACK`), intervalo de reporte configurable (`DEFAULT_REPORT_INTERVAL_S = 15 s`, rango 5–3600 s), ventana RX acotada de `500 ms` tras cada transmisión en el collar y payload BLE compacto de 12 bytes (`STATUS`). | Minimiza tráfico redundante en red/radio y respeta las restricciones energéticas y de tiempo en aire del enlace LoRa 433 MHz. |
| **Diagnóstico** | En backend: `CorrelationLoggerMiddleware` registra método, ruta sin query string, código HTTP, latencia y `X-Correlation-Id` sin volcar tokens ni encabezados `Authorization`; `npm run check:ovenbird` valida conectividad Cloud sin exponer secretos; `GET /api/health` confirma estado de PostgreSQL. En firmware: logs condicionales por consola serie (`#if !USE_RADIO_SIM`, sin interferir con el flujo binario de `RadioSim`), alertas locales de LED/buzzer en la unidad y registro estructurado de tramas/CRC en `radiosim_bridge.py`. | Permite diagnosticar fallas de punta a punta sin filtrar información confidencial ni corromper tramas binarias en modo simulación. |
| **Reproducibilidad** | Entorno contenerizado completo en `compose.yaml` (incluyendo `firmware-tools` para PlatformIO/Wokwi), migraciones versionadas en repositorio, `.env.example` alineado, entornos reproducibles en `platformio.ini`, CI automatizada y documentación estructurada en este README y en `docs/`. | Cualquier integrante o docente puede construir, configurar, simular y ejecutar cada componente desde cero siguiendo pasos deterministas. |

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
│   ├── collar/                # Firmware Arduino Nano / Nano Every (GPS, RadioLoRa/RadioSim, protocolo v1, actuadores)
│   ├── unidad/                # Firmware ESP32 (RadioLoRa/RadioSim, cola FIFO, BLE GATT, puente radiosim_bridge.py)
│   ├── shared/                # Convenciones compartidas de firmware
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
