# Pendientes de entrega · Grupo 6

28 de noviembre de 2026. Esta lista parte de la [matriz de la consigna](AUDITORIA_CONSIGNA.md) y de la [auditoría de interoperabilidad](AUDITORIA_INTEROPERABILIDAD.md). Las prioridades reflejan qué falta para demostrar el TP completo y qué riesgos afectan a la autorización.

## Bloqueantes de la entrega integral

| Prioridad e ID | Responsable propuesto | Trabajo y evidencia de cierre |
| --- | --- | --- |
| Alta · E-01 · PR-02–09, PR-12–16 | Responsable de firmware | Integrar o identificar la revisión funcional de Nano y ESP32. Entregar configuración de placas/pines, RadioLoRa y RadioSim, NMEA de una ruta fija, tramas, secuencia, estado offline, LED/buzzer, comandos y ACK. Compilar ambas placas a partir de esa revisión, superar los vectores LoRa/BLE y adjuntar el enlace Wokwi. |
| Alta · E-02 · AR-01, PR-07, PR-15, BE-05–06 | Firmware e integración | Ejecutar el flujo físico con la APK: iniciar ambas placas, generar código, emparejar la unidad, ver el dispositivo del proyecto, vincularlo a la mascota y mover la ubicación al mapa. Enviar ambos comandos, correlacionar 202/ACK y observar LED/buzzer e intervalo reales. Registrar también desconexión, retorno, ausencia de fix y batería desconocida. |
| Alta · E-03 · NF-17–20 | Grupo 6 y otro grupo | Cruzar collar/unidad en ambos sentidos por LoRa o RadioSim con `DEV_ID` de prueba. Cruzar frontend/backend en ambos sentidos cambiando la URL y los orígenes permitidos. Registrar protocolos, revisiones, grupo, operaciones y errores, incluido el caso de una variante desconocida y el mapa real. |
| Alta · E-04 · PR-20, NF-09 | Equipo y cátedra | Acordar qué entiende la cátedra por retiro de acceso y si acepta el límite residual. Con un permiso controlado, emitir un JWT, abrir SSE, revocar y producir lecturas conocidas antes y después de `exp`; medir lectura HTTP y eventos de datos por separado. Guardar tiempos/estados sin copiar JWT ni ubicación personal. Si se exige corte estricto, confirmar con Ovenbird si ofrece revocación del token y cierre de flujos; si requiere cambio de arquitectura, tratarlo en una corrección posterior. |
| Alta · E-05 · NF-09, BE-06 | Backend | Reproducir y corregir con PostgreSQL real las carreras PATCH/DELETE de permisos, vinculación simultánea y atribución por ventanas de emparejamiento. La prueba debe confirmar que el permiso permanece revocado, una mascota conserva un único vínculo válido, los 409 son específicos y un usuario solo puede reclamar el dispositivo que emparejó. Acordar un mecanismo de prueba de atribución compatible con Ovenbird. |

## Pendientes de calidad y evidencia

| ID y prioridad | Responsable propuesto | Evidencia de cierre |
| --- | --- | --- |
| E-06 · Media · BE-04, BE-12, REST-01/05/07/11 | Backend | Añadir casos de contrato para null y blancos en nombre/especie, timestamps aceptados y conflictos concurrentes. Hacer que la API devuelva problemas de campo 400 para valores inválidos; alinear documentación Swagger con cuerpos, errores y tipos del contrato. |
| E-07 · Media · PR-20, BE-08 | Backend/frontend | Probar emisión para varios dispositivos autorizados en Cloud con un segundo equipo del proyecto. La plataforma documenta un único dispositivo virtual por tenant. Cubrir márgenes cerca de 30 y 60 s, reducción/revocación con latencia y renovación tras 401. Acordar orden de selección si hay más de 50 IDs y comportamiento visible cuando la vigencia local impide una emisión. |
| E-08 · Media · NF-01–06, NF-21–22 | Firmware e integración | Probar tiempo sostenido, enlace interrumpido, retransmisiones, CRC, secuencias repetidas, reinicios, reconexión BLE/Cloud y apagado automático del aviso. Registrar métricas de consumo/canal, tiempos, pérdida y comportamiento visible, con equipo real y fallas controladas. |
| E-09 · Media · NF-07, NF-10–11 | Equipo | Validar gestión de identidad por unidad, credenciales, TLS del despliegue si existe, respaldo y registros sin secretos. Revisar expiración de códigos locales, estado activo en JWT y política de orígenes/reintentos. |
| E-10 · Media · NF-15, NF-23, EN-03–04 | Equipo | Conservar compilaciones y pruebas en un entorno limpio. README raíz debe contener diagrama o referencia directa, comandos por componente, variables, justificaciones por requisito y un recorrido de demostración. CI de esta rama está configurada para eventos de la rama `local` y ejecución manual; añadir una evidencia de CI de la revisión que se entregue. |
| E-11 · Media · NF-06, FE-05–06 | Frontend | Probar estados de conexión del puente y del collar por separado con placa física y verificar móviles reales y tecnología de asistencia. Confirmar estados de sesión y de revalidación con red lenta y navegador oculto. |
| E-12 · Media · NF-13, FE-02, FE-04–05 | Frontend/backend | Medir cuenta con muchos accesos y cambios mientras recorre páginas, flujo de dispositivos y compartidas grandes. Mantener regresiones de Leaflet y SDK al actualizar. Verificar que instalación limpia aplique ambos parches y que la API común conserve su forma. |
| E-13 · Según indicación docente · EN-05 | Representante del grupo | Confirmar el canal privado y enviar las credenciales y URLs que indique la cátedra. Registrar solo que se entregaron por ese canal. |

## Información para solicitar al responsable de firmware

- Rama, commit o paquete exacto de la implementación que se demuestre; instrucciones de compilación, entorno PlatformIO, versiones y configuración de placa, pines, voltajes, componentes y alimentación.
- Enlaces a los proyectos Wokwi funcionales de collar y unidad con datos ficticios. Guía para unir `RadioSim`, configuración `DEV_ID`, ruta NMEA/GPX y prueba de cambio de posición.
- Resultado de vectores LoRa y BLE en ambos equipos, revisión del perfil BLE usada, UID de prueba publicable, captura de anuncios y operaciones GATT, y versión de la APK. El perfil, vectores y cabecera pública se localizaron durante la auditoría. [Perfil BLE y descargas](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/ble).
- Evidencia de actuación, deduplicación, ventana RX, reintentos, watchdog o recuperación que se haya implementado, y medida de consumo o estabilidad. Indicar qué parte se ejecutó en un simulador y cuál en placa real.
- Disponibilidad de un segundo dispositivo físico, horario y grupo para el cruce, y artefactos de la cátedra que tenga localmente. No incluir claves ni códigos activos en esa respuesta.

## Material externo o evidencia no localizada

| Material | Estado y responsable |
| --- | --- |
| `lora-unit --chaos`, ruta GPX de la cátedra, APK de Ovenbird Smart, ejemplos fuente `nest-backend` y `next-frontend` | No localizados en el repositorio ni en las páginas públicas consultadas. Pedir versiones/enlaces al compañero o a la cátedra. Hay SDKs instalados y referencias públicas con ejemplos. |
| Perfil BLE v1, vectores, cabecera, API OpenAPI y catálogo | Disponibles públicamente. La auditoría consultó los contratos. La ejecución de vectores sobre el firmware queda pendiente. [BLE](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/ble), [OpenAPI](https://iotplatform.ovenbirdconsulting.com.ar/openapi.json), [DPs](https://iotplatform.ovenbirdconsulting.com.ar/plataforma/productos). |
| Firmware funcional, Wokwi del Grupo 6, pruebas físicas y pruebas cruzadas | No se encontraron en el árbol auditado. Si existen en el trabajo del compañero, referenciar la revisión y repetir criterios de demo. |
| Semántica temporal de retiro de acceso, pruebas posteriores a `exp`, orígenes cruzados y canal de credenciales | Consultas y verificaciones externas abiertas. Registrar el criterio docente y la evidencia de ejecución. |

## Guion de aceptación

1. Desde una revisión identificada, mostrar arranque local, health de PostgreSQL, capacidades y Swagger. Conservar los resultados de las suites por entorno.
2. Empezar con una cuenta de prueba y un collar físico de prueba. Demostrar el camino posicionamiento→LoRa→unidad→BLE→app→Cloud→mapa y el camino de un comando hasta el ACK. Incluir el escenario de enlace caído y restablecido.
3. Mostrar el dueño, el cuidador y el observador. Verificar URL directa vigente, visibilidad y comandos por rol, expiración, revocación y alcance de tokens. Exponer por separado el comportamiento de la interfaz cooperativa y el de una conexión Cloud ya aceptada.
4. Completar el intercambio de componentes reales con otro grupo y guardar un registro con revisión, combinación, configuración pública, acción, resultado y limitación. Presentar la alternativa de demostración con collar virtual como evidencia del tramo web/Cloud.
5. Preparar enlaces y pasos de reproducción en el README, con credenciales por el canal docente. Anexar la evidencia física y de interoperabilidad antes de dar por cerrados los bloqueantes.

