# Verificación de la separación de mascotas propias y compartidas

La corrección se implementó el 28 de noviembre de 2026 en `frontend-improvements`. La separación se resuelve en el frontend con las rutas y los campos vigentes del contrato del Grupo 6.

## Comportamiento por pantalla

| Pantalla | Selección y acciones |
| --- | --- |
| Panel | Presenta todas las mascotas accesibles de `GET /pets`, incluidas las propias y los accesos compartidos vigentes. El seguimiento y los comandos usan los permisos de la mascota seleccionada. |
| Mascotas | Muestra las propias. El botón Agregar mascota está disponible incluso cuando el usuario solo tiene accesos compartidos. La ficha mantiene la edición y la eliminación para el propietario. |
| Compartidas | Usa `GET /pets/shared` para mostrar los accesos vigentes. Cada tarjeta indica Cuidador u Observador, quién otorgó el permiso, su vencimiento y el enlace a la ficha de seguimiento. El listado vuelve a consultar el backend cada cinco segundos después de completar la consulta anterior y al recuperar el foco. |
| Ficha directa | `/mascotas/{petId}` consulta el permiso vigente en el backend. La ficha muestra los controles del rol correspondiente. Si el permiso vence o se revoca, el backend responde `404 PET_NOT_FOUND` y la revalidación retira el seguimiento. |

## Paginación y compatibilidad

Con `sharing-roles`, Mascotas espera la respuesta de capacidades y recorre las páginas de `GET /pets` solicitando hasta 100 registros cada vez. Los metadatos de cada respuesta indican cuántas páginas quedan. El listado conserva los registros con `role: "owner"`, deduplica por identificador y usa el tamaño del conjunto resultante para calcular las páginas de 12 tarjetas. Cambiar de página en la interfaz usa ese conjunto y conserva el orden del servidor.

Si cambia el total y la página visible queda fuera de rango, Mascotas y Compartidas vuelven a la última página disponible. En Compartidas la página corregida se pide al servidor. Si una de las solicitudes de Mascotas falla, se presenta el error y el control para reintentar la carga completa.

Cuando `/capabilities` devuelve 404 o anuncia una variante distinta, Mascotas sigue con la paginación de 12 registros del servidor y admite el modelo base de mascota sin `role`. Compartidas queda deshabilitada y se omite su consulta. El significado, el formato y la autorización de `GET /api/v1/pets` se mantienen según el acuerdo. [Contrato de interoperabilidad](interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md)

## Verificación con PostgreSQL y Edge

Se crearon dos cuentas QA nuevas y tres mascotas de prueba. La cuenta invitada era dueña de una y recibió acceso como cuidadora de otra y observadora de una tercera. Con las respuestas reales del backend se verificaron tres mascotas en el Panel, una en Mascotas y dos en Compartidas, con los nombres del titular y la vigencia correspondientes.

La edición de una mascota ajena devolvió `403 FORBIDDEN_ROLE`. La URL directa mostró la ficha mientras el permiso estaba vigente. Después de revocar el permiso por la API, el backend devolvió `404 PET_NOT_FOUND` y Edge dejó de mostrar la ficha al revalidar. Al terminar se retiraron únicamente las dos cuentas QA y sus datos asociados.

## Pruebas automatizadas

| Comando | Resultado observado |
| --- | --- |
| `npm test` | 13 pruebas correctas. Las cinco nuevas cubrieron páginas posteriores, deduplicación, roles, error de metadatos y cancelación de la carga. |
| `npm run typecheck` | Correcto. |
| `npm run build` | Correcto. Next.js generó 11 páginas. |
| `npm run check:pet-lists` | 10 escenarios correctos en Edge contra `localhost:3000`. Incluyeron los estados vacíos, CRUD de propias, cuenta mixta, 100 compartidas seguidas de 13 propias, revocación, vencimiento, ficha directa y ambos modos base. |
| `npm run check:map` | 8 escenarios correctos en Edge. Se verificaron zoom, Centrar, posición, navegación, cambio de mascota y cancelación de telemetría al perder acceso. |
| `git diff --check` | Correcto. |

La primera corrida de navegador consultó el listado inmediatamente después de guardar, antes de que terminara la recarga. Se ajustó la prueba para esperar el conjunto de tarjetas esperado y se repitió la suite. Las pruebas de navegador usaron el frontend Docker existente con sus archivos montados. La compilación de producción se ejecutó localmente.

## Archivos modificados

- [mascotas.tsx](../frontend/pages/mascotas.tsx) selecciona la fuente conforme a capacidades, muestra las propias y calcula la página visible.
- [compartidas.tsx](../frontend/pages/compartidas.tsx) muestra el rol y conserva actualizado el listado paginado de permisos.
- [owned-pets.ts](../frontend/lib/owned-pets.ts) recorre y valida la paginación del endpoint accesible.
- [use-resource.ts](../frontend/lib/use-resource.ts) admite el cargador de múltiples páginas con la misma cancelación y revalidación del resto de consultas.
- [owned-pets.test.cjs](../frontend/test/owned-pets.test.cjs) y [pet-lists.cjs](../frontend/test/browser/pet-lists.cjs) verifican el cargador y los tres listados.
- [package.json](../frontend/package.json) incorpora `npm run check:pet-lists`. La [guía del frontend](FRONTEND.md) documenta el comando y las pantallas.

## Límites de la verificación

El caso con más de 100 registros y los backends sin la variante se probaron mediante respuestas controladas en Edge. Cada actualización de Mascotas en modo `sharing-roles` hace una solicitud por página accesible. El endpoint pagina por desplazamiento, de modo que una inserción o revocación entre dos respuestas puede desplazar registros durante ese recorrido. La deduplicación y la siguiente revalidación corrigen el listado cuando los datos se estabilizan.

La prueba de Leaflet usa telemetría controlada. La verificación previa del collar virtual real está documentada en el [informe de estabilidad del mapa](verificacion-estabilidad-mapa.md).
