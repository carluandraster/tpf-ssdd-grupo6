# Verificación de estabilidad del mapa Leaflet

El 28 de noviembre de 2026 se reprodujo y corrigió el error `Cannot read properties of undefined (reading '_leaflet_pos')` en la rama `frontend-improvements`. La comprobación se realizó con Edge, React 18, `@ovenbird/react` 1.0.0 y Leaflet 1.9.4.

## Causa reproducida

Leaflet inicia el zoom en un frame de animación y registra un temporizador de respaldo de 250 ms para finalizar la transición. `Map.remove()` eliminaba el panel del mapa sin cancelar ese temporizador. Si React desmontaba `DeviceMap` mientras se ejecutaba el zoom, `_onZoomTransitionEnd` volvía a mover la instancia y trataba de leer la posición del panel eliminado. La traza llegó a `_onZoomTransitionEnd → _move → _getNewPixelOrigin → _getMapPanePos → getPosition`. [Código de Leaflet 1.9.4](https://github.com/Leaflet/Leaflet/blob/v1.9.4/src/map/Map.js)

Antes de la corrección se observó el mismo error en cuatro reproducciones con zoom activo. Los disparadores fueron pulsar **Centrar**, seleccionar otra mascota, revocar un permiso y detectar su vencimiento en la ficha. Navegar a Mascotas durante el zoom en la primera reproducción terminó sin excepción.

## Solución

- El parche de Leaflet cancela al desmontar el frame y el temporizador del zoom, el temporizador de redimensionamiento, la inercia del arrastre y el zoom de rueda pendiente. El final del gesto táctil cancela su frame y retira los listeners del documento.
- **Centrar** vuelve a la última posición válida en el mismo mapa. Cuando hay un zoom en curso, espera a que termine y mantiene el nivel de zoom elegido.
- El SDK conserva `OvenbirdProvider`, `DeviceMap` y sus controles de Leaflet. Las consultas de estado del mapa se programan al terminar la consulta anterior. Al desmontar se abortan las lecturas pendientes y el SSE, se libera el lector de la conexión y se cancelan las esperas de reconexión. El panel también aborta la solicitud local de token al salir de su ámbito de seguimiento.
- `patch-package` aplica los parches reproducibles durante la instalación. El Dockerfile los incorpora en desarrollo y producción. Los cambios se limitan al frontend, las pruebas y la documentación.

## Resultados de la regresión

| Verificación | Resultado |
| --- | --- |
| TypeScript | `npm run typecheck` correcto. |
| Cliente HTTP | `npm test`, 8 pruebas correctas. |
| Compilación Next.js | `npm run build` correcto, 11 páginas generadas. |
| Edge con telemetría controlada | 8 escenarios correctos. Se verificaron Centrar mientras se animaba el zoom, zoom de entrada y salida, arrastre, actualización de posición y batería, cambio de mascota, rueda pendiente, navegación, revocación, vencimiento y cancelación de consultas de estado y token. |
| Edge con Ovenbird Cloud | HTTP 200 de estado y SSE. La ubicación GPS real correspondió a la zona mostrada por Leaflet y las teselas de OpenStreetMap cargaron. Centrar mantuvo la instancia y ambos controles de zoom funcionaron. |
| Edge con permisos reales en PostgreSQL | Navegar a Mascotas, seleccionar otra mascota, vencer el plazo del cuidador y revocar su acceso cancelaron el SSE correspondiente. Al volver a una mascota con acceso se abrió una suscripción nueva. La cuenta QA, su mascota y su permiso temporal se retiraron al terminar. |
| Frontend de Docker en `localhost:3000` | La imagen aplicó ambos parches durante `npm ci`. Se recreó solo el servicio frontend. Las 8 regresiones de `npm run check:map` pasaron contra el contenedor activo. |

Durante la reconstrucción en Docker se probó la compilación corregida desde un servidor local temporal. La prueba real conservó el origen `http://localhost:3000` y consultó el backend y Ovenbird Cloud. El servidor temporal se detuvo al concluir esa verificación. La primera corrida directa contra Docker agotó el tiempo durante la compilación inicial de Next. Se esperaron respuestas HTTP 200 de `/`, `/mascotas` y la ficha y luego se repitió la suite.

## Archivos

- [PetOverview.tsx](../frontend/components/PetOverview.tsx) gestiona Centrar y la cancelación de la solicitud local de token.
- [Parche de Leaflet](../frontend/patches/leaflet+1.9.4.patch) y [parche del SDK React de Ovenbird](../frontend/patches/@ovenbird+react+1.0.0.patch) corrigen el ciclo de vida y la telemetría.
- [Regresión en navegador](../frontend/test/browser/map-lifecycle.cjs) se ejecuta con `npm run check:map`.
- [package.json](../frontend/package.json), [package-lock.json](../frontend/package-lock.json) y [Dockerfile](../frontend/Dockerfile) instalan y aplican los parches.
- [Guía del frontend](FRONTEND.md) explica cómo repetir la prueba.

## Límites de la verificación

La actualización de coordenadas y batería se probó con telemetría controlada. Con el collar virtual se comprobó la lectura de las coordenadas emitidas por Ovenbird Cloud y su presentación en el mapa. Las pruebas de interacción se realizaron en Edge de escritorio. El cierre verificado corresponde a la conexión SSE abierta por el panel. La validez de un token ya entregado se trata en la [verificación de seguridad de Ovenbird](../backend/docs/verificacion-tokens-ovenbird.md).
