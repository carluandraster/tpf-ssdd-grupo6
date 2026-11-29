# Verificación de seguridad de los tokens de Ovenbird

El 28 de noviembre de 2026 se verificó `POST /api/v1/embed-token` en la rama `frontend-improvements` del Grupo 6. La política de `sharing-roles` conserva el TTL solicitado para el propietario y limita cada token que incluya accesos compartidos a 60 segundos y al primer vencimiento aplicable. El backend comprueba los mismos vínculos y permisos después de que Ovenbird firma el token y antes de enviarlo al cliente.

## Resultados por escenario

Las comprobaciones contra `localhost:3001` usaron el backend actualizado con PostgreSQL y cuentas temporales. Las pruebas de emisión real usaron la misma compilación de NestJS, PostgreSQL en un esquema temporal y el único collar del proyecto vinculado en la base local. Se retiraron el esquema y los datos generados para estas pruebas.

| Caso | Resultado observado | Entorno |
| --- | --- | --- |
| 2.2 Cuidador solicita 3600 s | HTTP 200. Ovenbird firmó por 60 s. | Ovenbird Cloud |
| 2.3 Permiso restante entre 30 y 60 s | HTTP 200. Token firmado por 50 s, anterior al vencimiento del permiso. La solicitud completa tardó 476 ms. | Ovenbird Cloud |
| 2.4 Permiso con menos de 30 s | HTTP 403 `FORBIDDEN_DEVICE`. | Backend local |
| 2.5 Permiso vencido | HTTP 404 `PET_NOT_FOUND` por `petId` y HTTP 403 `FORBIDDEN_DEVICE` por `deviceIds`. | Backend local |
| 2.6 Permiso revocado | HTTP 404 por `petId` y HTTP 403 por `deviceIds`. Sin filtros ni otros accesos se obtuvo HTTP 409. | Backend local y backend con Ovenbird Cloud |
| 2.7 Observador solicita 3600 s | HTTP 200. Ovenbird firmó por 60 s. | Ovenbird Cloud |
| 2.8 Propietario solicita 3600 s | HTTP 200. Ovenbird firmó por 3600 s. | Ovenbird Cloud |
| 2.9 Selector `deviceIds` | HTTP 200 con un ID permitido duplicado. Ovenbird firmó por 60 s. | Ovenbird Cloud |
| 2.10 Solicitud sin filtros | HTTP 200 y 60 s con acceso compartido vigente. HTTP 409 `NO_LINKED_DEVICES` cuando el conjunto está vacío. | Ovenbird Cloud y backend local |
| Varios IDs, incluido uno ajeno | HTTP 403 `FORBIDDEN_DEVICE` para toda la solicitud. | Backend con Ovenbird Cloud |
| Varios IDs autorizados | Un solo token para un dispositivo propio y dos compartidos. El vencimiento respeta el permiso más corto y se deduplican los IDs. | Integración HTTP con Ovenbird simulado |

## Revocación, latencia y renovación

- **Emisión en curso.** Las pruebas unitarias simularon una revocación, el traslado del collar a otra mascota y el acortamiento de un permiso mientras Ovenbird firmaba. El backend descartó el resultado en los tres casos. También rechazó una expiración posterior a la autorizada y devolvió HTTP 502 ante una fecha inválida.
- **Ventana corta.** El mínimo de 30 segundos es una política local. Ovenbird documenta un rango de 1 a 3600 segundos. El backend reserva un segundo para la llamada remota si quedan al menos 30 segundos enteros tras aplicar el margen. Cuando recibe la respuesta compara el vencimiento real con el permiso original y el vigente. Si la latencia consume el margen y el token excede ese límite, devuelve HTTP 403. [Referencia de la API de Ovenbird](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/api)
- **Token entregado antes de revocar.** La lectura de estado en Ovenbird respondió HTTP 200 inmediatamente después de revocar el permiso local. La misma consulta devolvió HTTP 401 después del vencimiento. El OpenAPI de Ovenbird publica creación y consumo de tokens embebidos, sin una operación de revocación individual. [OpenAPI de Ovenbird](https://iotplatform.ovenbirdconsulting.com.ar/openapi.json)
- **SSE abierto antes de vencer.** La conexión de Ovenbird respondió HTTP 200 y seguía abierta 19 segundos después del vencimiento, cuando finalizó la observación. En ese tramo llegaron dos comentarios SSE de mantenimiento y cero mensajes con datos. La prueba confirma que el TTL no fuerza el cierre del flujo en ese plazo.
- **Renovación del cliente.** En `@ovenbird/react` 1.0.0, una nueva solicitud reutiliza el JWT mientras tenga más de 30 segundos por delante. Un HTTP 401 fuerza la renovación. El código del SDK no programa el cierre de una conexión SSE en curso a partir de `exp`. [SDK React de Ovenbird](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/react)

## Regresión

| Verificación | Resultado |
| --- | --- |
| Backend `npm test -- --runInBand --testTimeout=90000` | 39 pruebas en 8 suites, todas correctas. |
| Frontend `npm test` | 8 pruebas del cliente HTTP correctas. |
| Frontend `npm run check:local` | 23 comprobaciones HTTP correctas a través del proxy de Next. El script eliminó su mascota y dejó tres cuentas QA. |
| Comprobaciones dirigidas en `localhost:3001` | 19 respuestas HTTP esperadas. Se retiraron las tres cuentas QA y sus datos asociados. |
| `npm run typecheck` y `npm run build` | Correctos en backend y frontend. |
| Configuración de Compose y `git diff --check` | Correctos. |

Las primeras ejecuciones de Jest y de la regresión por Next agotaron sus plazos de espera en Docker Desktop. Las repeticiones completaron con plazos de 90 segundos. Una primera ejecución contra Ovenbird usó código compilado anterior. El modo watch no había incorporado el cambio y se reinició solo el backend existente. Se comprobó que el proceso actualizado respondió al healthcheck con PostgreSQL disponible.

Se mantuvieron la ruta, los campos de la solicitud y la respuesta, el límite de 50 dispositivos, el HTTP 404 para mascotas fuera del alcance y los errores RFC 9457. La respuesta exitosa agrega `Cache-Control: no-store`. Se verificó `capabilities` desde Next con `sharing-roles`. [Especificación de interoperabilidad](../../docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md)

## Archivos modificados

- [device.service.ts](../src/devices/device.service.ts) y [sharing.service.ts](../src/sharing/sharing.service.ts) implementan el alcance, la vigencia y la revalidación.
- [device.controller.ts](../src/devices/device.controller.ts) agrega la cabecera de caché.
- [device.service.spec.ts](../src/devices/device.service.spec.ts) y [api-contract.spec.ts](../src/api-contract.spec.ts) cubren los casos de carrera, los selectores y los estados HTTP.
- [Contrato del Grupo 6](../../docs/contracts/README.md) documenta la política y los efectos de la revocación.

## Pendientes

- Validar un token con dos dispositivos autorizados en Ovenbird Cloud. El proyecto expuso un solo collar y Ovenbird admite un dispositivo virtual por proyecto. [Dispositivo virtual de Ovenbird](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/virtual)
- La revocación inmediata de un JWT ya entregado y el corte de una conexión SSE desde el backend local requieren soporte de Ovenbird Cloud o un cambio en la arquitectura de acceso a la telemetría.
