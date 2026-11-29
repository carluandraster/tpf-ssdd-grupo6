# TP Final · Seguimiento de mascotas · Grupo Rodriguez

Este repositorio reúne el firmware, el backend NestJS y el frontend Next.js del TP. La variante asignada es **Compartir mascota y roles** (`sharing-roles`). El backend implementa el contrato interoperable `/api/v1`, persistencia en PostgreSQL con migraciones TypeORM, autenticación JWT, CRUD de mascotas, emparejamiento y vinculación con dispositivos mediante `@ovenbird/node`, tokens de embebido, y los endpoints propios de la variante `sharing-roles` (roles `owner`/`caregiver`/`viewer`, vigencia temporal y comandos al collar). La consigna está en [TP FINAL CONSIGNA v1.4.pdf](<TP FINAL CONSIGNA v1.4.pdf>).

## Arranque local

Requisitos: Docker Engine con Compose e Internet para descargar dependencias e imágenes. Cada integrante usa su propio `.env` y una base PostgreSQL local.

```sh
cp .env.example .env
docker compose up --build
```

Abrir <http://localhost:3000> para ingresar al portal. Ofrece cuentas, mascotas, perfil central adaptable a móvil, vinculación, mapa y accesos compartidos por rol. La vista `/preview` permite revisar el diseño con datos ilustrativos sin conectar dispositivos. Ver [guía del frontend](docs/FRONTEND.md). El backend también responde directamente en <http://localhost:3001/api/health>, expone la API bajo `/api/v1` y la documentación OpenAPI/Swagger en <http://localhost:3001/api/docs> (JSON en <http://localhost:3001/api/docs-json>). Los puertos 3000 y 3001 están publicados solo en `127.0.0.1`; PostgreSQL no publica puerto al host en Compose.

Para ejecutar el backend directamente contra una instancia local de PostgreSQL (sin Docker), crear la base de datos `sdtp` y definir `DATABASE_URL` y `JWT_SECRET` (ver `backend/docs/README.md`). Las migraciones de TypeORM se ejecutan automáticamente al iniciar (`DB_MIGRATIONS_RUN=true`) o manualmente con `npm run migration:run` dentro de `backend/`.

Para detener el entorno: `docker compose down`. El volumen de PostgreSQL se conserva entre arranques. Las contraseñas y `JWT_SECRET` del archivo `.env.example` son únicamente para desarrollo local; cambiar los valores antes de usar otro entorno. Nunca subir `.env` ni claves reales al repositorio.

## Despliegue de la rama `local`

Cada push a `local` ejecuta `.github/workflows/deploy.yml` en el runner del servidor. El workflow reconstruye el frontend y el backend y escribe `/var/www/app/.env` con permisos `600`. Ese archivo se regenera en cada despliegue: los secretos se configuran en **Settings → Secrets and variables → Actions** del repositorio. La elección para la demostración se guarda aparte en `/var/www/app/.demo.env` y se conserva entre despliegues.

| Secreto de GitHub Actions | Uso en el servidor |
| --- | --- |
| `SDTP_POSTGRES_PASSWORD` | Contraseña de PostgreSQL. |
| `SDTP_JWT_SECRET` | Firma de los tokens de la aplicación. |
| `SDTP_OVENBIRD_CLIENT_ID` | Identificador de integración con Ovenbird. |
| `SDTP_OVENBIRD_CLIENT_SECRET` | Secreto de integración con Ovenbird. |

El `clientId` y el `clientSecret` de Ovenbird se cargan en GitHub Actions, **nunca en Git**. El workflow detiene el despliegue si falta alguno. `OVENBIRD_URL` se configura con la dirección pública de la plataforma. Para que el mapa funcione desde el servidor, el proyecto de Ovenbird también debe autorizar el origen `http://10.2.111.80:3000` usado por este despliegue.

El frontend envía `/api/*` mediante una ruta de Next.js que lee `BACKEND_INTERNAL_URL` al ejecutarse. El valor predeterminado es `http://backend:3001`, el backend propio de Compose. Después de compilar, cambiar esa variable y recrear el frontend permite apuntar a otro backend sin reconstruir la imagen.

El backend lee `CORS_ORIGINS` al arrancar. En el servidor se configura por defecto con `http://10.2.111.80:3000`; para aceptar además el frontend de otro grupo, se agrega su origen (protocolo, IP y puerto) separado por coma. El frontend externo puede usar `http://10.2.111.80:3000/api/v1` para llegar al backend mediante el proxy.

La acción manual **Intercambio demo** permite elegir `propio`, `backend_externo` o `frontend_externo` e ingresar la IPv4 privada y el puerto del otro grupo en los dos últimos casos. Solo recrea los contenedores cuya configuración cambió, sin recompilar imágenes. `propio` restaura nuestro frontend y backend. El archivo [demo-switch.yml](.github/workflows/demo-switch.yml) deberá publicarse también en `main` para que GitHub muestre **Run workflow**; al ejecutarlo, seleccionar la rama `main`. Si falla el cambio, el script intenta volver a la configuración anterior. Para mostrar el mapa desde el frontend de otro grupo, también hay que autorizar su origen en el proyecto de Ovenbird.

## Qué está conectado

```text
Navegador → Next.js :3000 → /api/* → NestJS :3001 → PostgreSQL
      └───────── @ovenbird/react → Ovenbird Cloud (cuando exista token)
NestJS ───────── @ovenbird/node  → Ovenbird Cloud (con credenciales)
```

La Cloud API de Ovenbird, la app Android y el dispositivo virtual pertenecen a la cátedra y no se levantan en Compose. El backend contiene el SDK `@ovenbird/node`; el frontend contiene `@ovenbird/react`, compatible con React 18. Por esa compatibilidad el esqueleto usa NestJS 10 y Next.js 15 con Pages Router. El portal solicita tokens cortos de embebido a NestJS y muestra el mapa y la telemetría con el SDK React. Para probar esa integración se requieren credenciales y dispositivos de Ovenbird; si no están disponibles se muestran estados de error o ausencia de datos.

Cuando se reciban credenciales del tenant, completar `OVENBIRD_CLIENT_ID` y `OVENBIRD_CLIENT_SECRET` en `.env`. Para comprobar la salida del backend hacia la plataforma sin exponer dispositivos ni secretos:

```sh
docker compose exec backend npm run check:ovenbird
```

La comprobación usa `@ovenbird/node` y realiza una lectura de hasta un dispositivo. Ovenbird exige registrar el origen del navegador para el SDK React; en local será `http://localhost:3000`. Ver [documentación del proyecto](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/proyecto).

## Firmware y simulación

Los proyectos PlatformIO se encuentran en `firmware/collar` (Arduino Nano ATmega328) y `firmware/unit` (WEMOS D1 R32 ESP32). Los archivos `wokwi.toml` y `diagram.json` permiten abrirlos en Wokwi. El diagrama de la unidad usa una ESP32 DevKit simulada como sustituto del chip; no reproduce el cableado real de la WEMOS. Los programas actuales solo imprimen un mensaje para verificar compilación.

El contenedor `firmware-tools` es opcional y se ejecuta como tarea puntual:

```sh
docker compose run --rm firmware-tools pio run --project-dir collar
docker compose run --rm firmware-tools pio run --project-dir unit
```

Wokwi CLI requiere un token personal en `WOKWI_CLI_TOKEN` y ejecuta la simulación en la nube. Una vez compilado un proyecto, se puede probar con `docker compose run --rm firmware-tools wokwi-cli collar` o `... wokwi-cli unit`. Wokwi no reemplaza la prueba física de BLE; el simulador `lora-unit --chaos` de la cátedra se añadirá cuando esté disponible.

## Estructura y próximos contratos

- `backend`: NestJS y PostgreSQL; autenticación, mascotas, dispositivos y accesos compartidos.
- `frontend`: Next.js; portal adaptable, mapa Ovenbird con tokens cortos, formularios y permisos por rol.
- `firmware`: collar, unidad, código compartido y configuración de simulación.
- `docs/contracts`: referencia al acuerdo vigente entre grupos y extensión `sharing-roles`.
- `.github/workflows/ci.yml`: comprueba compilación de frontend, backend y firmware, además de validar Compose. No despliega a Proxmox.

