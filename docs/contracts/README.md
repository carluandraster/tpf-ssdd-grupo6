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
| `DELETE /api/v1/pets/{petId}/shares/{shareId}` | Bearer (`owner`) | Revoca inmediatamente un acceso compartido. | `204` |
| `POST /api/v1/pets/{petId}/commands` | Bearer (`owner` \| `caregiver`) | Envía un comando al collar (`find_me` o `report_interval_s`) vía `@ovenbird/node`, validando rol y vigencia. | `202` |

### Reglas de compatibilidad de la variante
- `GET /api/v1/pets` incluye tanto mascotas propias como compartidas vigentes (agregando `role` como campo extra tolerado por frontends ajenos), permitiendo que un invitado visualice mascotas compartidas incluso desde el frontend de otro grupo.
- `POST /api/v1/embed-token` autoriza dispositivos de mascotas propias y de mascotas compartidas vigentes (`owner`, `caregiver`, `viewer`).
- Los roles válidos son `owner`, `caregiver` y `viewer`, y todos los errores se devuelven en formato **RFC 9457** (`application/problem+json`).
