# AGENTS.md

## Proposito

Este repositorio contiene el Trabajo Practico Final de Sistemas Distribuidos:
seguimiento de mascotas, desarrollado por el Grupo 6 (Grupo Rodriguez).

La variante asignada es **Compartir mascota y roles** (`sharing-roles`).
Antes de modificar codigo, documentacion o contratos, leer `README.md` y la
documentacion correspondiente a la zona afectada.

## Tecnologias principales

- Backend: NestJS 10, TypeScript, PostgreSQL y TypeORM.
- Frontend: Next.js 15 con Pages Router y React 18.
- Firmware: PlatformIO, Arduino para el collar y ESP32 para la unidad.
- Infraestructura local: Docker Compose.
- Plataforma externa: SDKs `@ovenbird/node` y `@ovenbird/react`.

## Estructura del proyecto

```text
.
├── README.md                 # Introduccion, arranque y resumen general
├── compose.yaml              # Servicios db, backend, frontend y herramientas
├── .env.example              # Variables necesarias para desarrollo local
├── backend/
│   ├── src/                  # Codigo NestJS
│   ├── docs/                 # Documentacion propia del backend
│   ├── scripts/              # Utilidades, por ejemplo check-ovenbird
│   └── package.json
├── frontend/
│   ├── pages/                # Paginas y rutas de Next.js
│   ├── styles/               # Estilos globales
│   └── package.json
├── firmware/
│   ├── collar/               # Proyecto PlatformIO del collar
│   ├── unit/                 # Proyecto PlatformIO de la unidad
│   ├── shared/               # Codigo y convenciones compartidas
│   └── tools/                # Contenedor de PlatformIO y Wokwi
├── docs/
│   ├── TP FINAL CONSIGNA v1.4.md
│   ├── artefactos de analisis y diseño/
│   ├── contracts/
│   └── interfaces/
└── .github/workflows/ci.yml   # Compilacion y validacion automatizada
```

No considerar `node_modules/`, `dist/`, `.next/`, `.pio/`, `.platformio/`,
`coverage/` ni el volumen `postgres_data` como codigo fuente.

## Ubicacion de archivos Markdown

Los archivos `.md` no tienen una unica carpeta. El agente debe buscarlos en
todas estas ubicaciones segun su contenido:

- **Raiz del repositorio:** `README.md` y posibles instrucciones de operacion.
- **Consigna convertida:** `docs/TP FINAL CONSIGNA v1.4.md`.
- **Analisis y diseño:** `docs/artefactos de analisis y diseño/*.md`.
  Contiene modelo de dominio, casos de uso, componentes, despliegue,
  secuencias y casos de uso detallados.
- **Interoperabilidad:** `docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md`
  es el **unico documento vigente** dentro de `docs/interfaces/` para las
  interfaces consensuadas entre grupos (Interfaz 1: LoRa/`RadioSim`
  collar–unidad; Interfaz 1b: perfil BLE v1 unidad–Ovenbird; Interfaz 2: API
  REST frontend–backend `/api/v1`). Aunque el archivo fue redactado por el
  Grupo 7 (donde figura `*(Nosotros)*` en la fila del Grupo 7), nosotros somos
  el **Grupo 6** (`sharing-roles`), por lo que debemos implementar la base
  comun mas nuestra variante `sharing-roles`. El resto de los archivos en
  `docs/interfaces/` (`COMPATIBILIDAD_grupo4.md`, `COMPATIBILIDAD_FRONT_BACK.md`,
  `Informe_Grupo1_Interoperabilidad.md`, `Informe_Grupo1_Interoperabilidad.pdf`,
  `INTEROPERABILIDAD.md` e `INTEROPERABILIDAD_v2.1.md`) estan **deprecados** y
  no deben utilizarse como referencia ni especificacion.
- **Contratos entre componentes:** `docs/contracts/*.md`.
  Reserva los acuerdos de tramas LoRa y API backend–frontend.
- **Documentacion del backend:** `backend/docs/*.md`.
  Contiene diagramas y explicaciones propias del backend.
- **Firmware compartido:** `firmware/shared/*.md`.
- **Documentacion interna fuera de esas carpetas:** usar busqueda por nombre
  o contenido antes de asumir que no existe. Ejemplo:
  `rg --files -g "*.md"`.

Si una tarea proviene de un archivo PDF, primero buscar su equivalente `.md`
en `docs/`. Los PDFs son documentos fuente o entregables y no deben
reemplazarse automaticamente por Markdown sin conservar el PDF original.

## Flujo local

Partir de una copia local de `.env.example` llamada `.env`:

```sh
cp .env.example .env
docker compose up --build
```

Servicios esperados:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`
- PostgreSQL: solo disponible dentro de Compose

Para detener los contenedores: `docker compose down`.

## Comandos habituales

Backend:

```sh
cd backend
npm run typecheck
npm run build
npm run start:dev
```

Frontend:

```sh
cd frontend
npm run typecheck
npm run build
npm run dev
```

Firmware:

```sh
docker compose run --rm firmware-tools pio run --project-dir collar
docker compose run --rm firmware-tools pio run --project-dir unit
```

Validacion automatica completa:

```sh
docker compose config --quiet
```

La comprobacion real de CI incluye frontend, backend y firmware; revisar
`.github/workflows/ci.yml` antes de agregar o cambiar scripts.

## Convenciones

- Mantener nombres de archivos y carpetas consistentes con el contenido:
  minusculas para codigo y carpetas tecnicas, nombre descriptivo para
  documentos y diagramas.
- Mantener la documentacion en espanol, salvo identificadores, nombres de
  APIs, comandos y tecnicismos establecidos por el proyecto.
- Los documentos pueden contener diagramas Mermaid. Al editar un diagrama,
  conservar el formato usado por el archivo vecino.
- No agregar secretos, credenciales, tokens ni archivos `.env` al repositorio.
- Las variables y puertos descritos por Compose deben mantenerse alineados
  con `compose.yaml`, `.env.example` y `README.md`.
- Antes de un cambio amplio, confirmar si corresponde modificar codigo,
  contrato y documentacion como un conjunto.
- No editar `package-lock.json` manualmente. Usar npm para cambios de
  dependencias y revisar el resultado.

## Estado actual

El esqueleto prepara Docker Compose, NestJS, Next.js y proyectos PlatformIO.
Todavia no implementa autenticacion, mascotas, roles, mapa, LoRa ni BLE.
No dar por implementadas funciones ausentes solo porque aparezcan en la
consigna o en la documentacion de diseño.

Al trabajar con APIs externas:

- Usar `@ovenbird/node` desde el backend.
- Usar `@ovenbird/react` desde el frontend.
- Consultar las variables `OVENBIRD_*` antes de ejecutar integraciones.
- No ejecutar operaciones reales contra Ovenbird si la tarea solo requiere
  validar compilacion o interfaz.
