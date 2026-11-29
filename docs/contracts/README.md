# Contratos entre componentes

El acuerdo común vigente entre los 8 grupos para las interfaces interoperables (Interfaz 1: LoRa/`RadioSim` collar–unidad; Interfaz 1b: Perfil BLE v1 unidad–Ovenbird; Interfaz 2: API REST `/api/v1` backend–frontend) se encuentra definido en:

- [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md)

## Extensión propia del Grupo 6 — Variante `sharing-roles`

Además de las **14 rutas comunes obligatorias** y la **Interfaz 1 completa** del estándar, el backend del Grupo 6 anuncia `"sharing-roles"` en `GET /api/v1/capabilities` y expone las siguientes rutas propias (marcadas con `x-variant: "sharing-roles"` en Swagger `/api/docs`):

| Método y ruta | Auth | Descripción | Response |
| --- | :---: | --- | --- |
| `GET /api/v1/pets/shared` | Bearer | Lista paginada de mascotas compartidas vigentes recibidas por el usuario (`{ data, meta }`). | `200` |
| `GET /api/v1/pets/{petId}/shares` | Bearer (`owner`) | Lista los accesos compartidos configurados para una mascota. | `200` |
| `POST /api/v1/pets/{petId}/shares` | Bearer (`owner`) | Comparte una mascota con `{ targetEmail \| targetUserId, role: "caregiver" \| "viewer", expiresAt? }`. | `201` |
| `PATCH /api/v1/pets/{petId}/shares/{shareId}` | Bearer (`owner`) | Actualiza `role` y/o `expiresAt` de un acceso compartido. | `200` |
| `DELETE /api/v1/pets/{petId}/shares/{shareId}` | Bearer (`owner`) | Revoca el acceso compartido en el backend. | `204` |
| `POST /api/v1/pets/{petId}/commands` | Bearer (`owner` \| `caregiver`) | Envía un comando al collar (`find_me` o `report_interval_s`) vía `@ovenbird/node`, validando rol y vigencia. | `202` |

### Reglas de compatibilidad de la variante
- En `POST` y `PATCH /api/v1/pets`, `name` y `species` deben ser texto no vacío tras quitar espacios; en `PATCH`, omitirlos los deja intactos y enviar `null` devuelve `400 VALIDATION_ERROR`. `photoUrl` acepta una URL HTTP o HTTPS, o `null` para quitarla. Los campos opcionales `breed` y `birthDate` también admiten `null`.
- `GET /api/v1/pets` incluye tanto mascotas propias como compartidas vigentes (agregando `role` como campo extra tolerado por frontends ajenos), permitiendo que un invitado visualice mascotas compartidas incluso desde el frontend de otro grupo.
- `POST /api/v1/embed-token` autoriza dispositivos de mascotas propias y de mascotas compartidas vigentes (`owner`, `caregiver`, `viewer`).
- Un dispositivo libre solo aparece en `GET /api/v1/devices` y puede vincularse si su fecha de alta coincide con códigos de emparejamiento de un único usuario. Si coincide con códigos de usuarios distintos, se oculta y `PUT /api/v1/pets/{petId}/device` devuelve `404 DEVICE_NOT_FOUND`, incluso cuando uno de esos códigos ya venció. La API de Ovenbird no informa qué código se usó al emparejar; esta regla evita atribuciones ambiguas entre los códigos registrados por el backend, pero la prueba definitiva de procedencia requiere soporte de la plataforma.
- El propietario conserva el TTL solicitado (30 a 3600 segundos, 900 por omisión). Si la solicitud incluye acceso compartido, todo el token queda limitado a 60 segundos y al primero de los vencimientos aplicables. El backend responde `403 FORBIDDEN_DEVICE` si la vigencia compartida restante es menor a 30 segundos, y revalida el vínculo y el permiso antes de entregar el token.
- Ante un acceso revocado o vencido, solicitar por `petId` devuelve `404 PET_NOT_FOUND`; un `deviceId` explícito fuera del alcance devuelve `403 FORBIDDEN_DEVICE`. Sin filtros se toma el conjunto vigente, hasta 50 dispositivos (o `409 NO_LINKED_DEVICES` si está vacío), y cada respuesta exitosa lleva `Cache-Control: no-store`.
- La revocación impide nuevas emisiones en el backend. Ovenbird Cloud puede aceptar un token ya entregado hasta su vencimiento. Un flujo SSE abierto puede seguir conectado después del vencimiento. [Verificación de tokens de Ovenbird](../../backend/docs/verificacion-tokens-ovenbird.md)
- Los roles válidos son `owner`, `caregiver` y `viewer`, y todos los errores se devuelven en formato **RFC 9457** (`application/problem+json`).
