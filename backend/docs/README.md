# Backend NestJS — Grupo 6 (`sharing-roles`)

## Resumen

El backend expone el contrato interoperable `/api/v1` definido en [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../../docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) junto con la extensión propia de la variante **`sharing-roles`** documentada en [docs/contracts/README.md](../../docs/contracts/README.md).

- **Healthcheck:** `GET /api/health`
- **Swagger / OpenAPI:** `GET /api/docs` y `GET /api/docs-json`
- **Capacidades:** `GET /api/v1/capabilities` → `{ apiVersion: "1", variants: ["sharing-roles"] }`
- **Errores:** RFC 9457 (`Content-Type: application/problem+json`) con traducción de errores de `@ovenbird/node`.

## Base de datos PostgreSQL

El esquema se gestiona mediante migraciones de TypeORM (`src/database/migrations/1700000000000-InitialSchema.ts`) con `synchronize: false`:

- `users`: cuentas de usuarios con contraseñas hasheadas con `scrypt` + sal aleatoria por usuario.
- `pets`: mascotas con `owner_id` y vínculo opcional único `device_id`.
- `pet_shares`: accesos compartidos (`caregiver` | `viewer`), fecha opcional `expires_at` y revocación lógica (`revoked`, `revoked_at`).
- `pairing_codes`: códigos de emparejamiento emitidos por usuario para aislar `GET /api/v1/devices` en la ventana de 10 minutos.

### Ejecución contra PostgreSQL local (sin Docker)

1. Crear la base de datos y usuario (o usar un usuario existente en PostgreSQL):

```sql
CREATE USER sdtp WITH PASSWORD 'change-me-local';
CREATE DATABASE sdtp OWNER sdtp;
```

2. Configurar variables de entorno (por ejemplo en PowerShell):

```powershell
$env:DATABASE_URL="postgresql://sdtp:change-me-local@localhost:5432/sdtp"
$env:JWT_SECRET="change-me-local-jwt-secret-min-32-chars"
$env:JWT_EXPIRES_IN_S="3600"
$env:OVENBIRD_URL="https://iotplatform.ovenbirdconsulting.com.ar"
$env:OVENBIRD_CLIENT_ID=""
$env:OVENBIRD_CLIENT_SECRET=""
```

3. Ejecutar compilación, migraciones y servidor:

```sh
cd backend
npm run typecheck
npm test
npm run build
npm run start:dev
```

Por defecto `DB_MIGRATIONS_RUN=true` aplica automáticamente las migraciones pendientes al iniciar el servidor. También se pueden ejecutar o revertir manualmente con:

```sh
npm run migration:run
npm run migration:revert
```
