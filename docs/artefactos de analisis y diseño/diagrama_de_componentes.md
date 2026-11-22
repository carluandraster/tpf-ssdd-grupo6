# Diagrama de Componentes — Arquitectura General del Sistema (Grupo 6)

## 1. Propósito
Describir los componentes lógicos del sistema completo, sus interfaces provistas/requeridas y su acoplamiento, aplicando la separación entre política y mecanismo, el aislamiento de dependencias de hardware/red/plataforma y el contrato interoperable definido en [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md).

## 2. Diagrama de componentes (Mermaid)

```mermaid
flowchart TB
    subgraph CollarHW["Collar — Arduino Nano v3"]
        GpsSrc["GPS / Simulador NMEA<br/>(NEO-6M / Ruta GPX)"]
        GpsParser["Parser GPS<br/>(TinyGPS++)"]
        CollarLogic["Controlador de Collar<br/>(Trama v1 CRC-16, TLVs, Comandos, ACK, Estado Seguro)"]
        RadioIfc{{"Interfaz Radio"}}
        RadioLoRaCollar["RadioLoRa<br/>(SX1278 433.175 MHz SF7)"]
        RadioSimCollar["RadioSim<br/>(Serie 115200 8N1 / Wokwi)"]

        GpsSrc --> GpsParser --> CollarLogic
        CollarLogic --> RadioIfc
        RadioLoRaCollar -. "implementa" .-> RadioIfc
        RadioSimCollar -. "implementa" .-> RadioIfc
    end

    subgraph UnitHW["Unidad de Usuario — ESP32"]
        RadioIfcUnit{{"Interfaz Radio"}}
        RadioLoRaUnit["RadioLoRa<br/>(433.175 MHz SF7)"]
        RadioSimUnit["RadioSim<br/>(Serie 115200 8N1)"]
        UnitBridge["Puente de Enlace y Validación<br/>(CRC-16, Dedup SEQ, Cola CMD, collar_online, Filtro TLV)"]
        BleProfile["Perfil BLE v1 Ovenbird<br/>(ob.lora.unit: INFO/STATUS/CMD/ACK)"]

        RadioLoRaUnit -. "implementa" .-> RadioIfcUnit
        RadioSimUnit -. "implementa" .-> RadioIfcUnit
        RadioIfcUnit --> UnitBridge --> BleProfile
    end

    subgraph WebApp["Frontend — Next.js (NEXT_PUBLIC_API_URL)"]
        AuthUI["Módulo Auth UI<br/>(Login/Register JWT + /auth/me)"]
        CapClient["Detector de Capacidades<br/>(GET /api/v1/capabilities)"]
        PetUI["Módulo Mascotas & Vinculación UI<br/>(CRUD /pets, /pairing-codes, /devices)"]
        ShareUI["Módulo Compartir, Roles y Comandos UI<br/>(Variante sharing-roles — condicional)"]
        MapUI["Vista Mapa y Estado en Vivo<br/>(@ovenbird/react + NEXT_PUBLIC_OVENBIRD_URL)"]
    end

    subgraph BackendApp["Backend — NestJS (/api/v1 + Swagger /api/docs)"]
        HttpPipeline["Pipeline Transversal<br/>(CORS, ValidationPipe tolerante, JwtAuthGuard, ProblemDetailsFilter RFC 9457)"]
        CapabilitiesMod["CapabilitiesModule<br/>(GET /api/v1/capabilities)"]
        AuthMod["AuthModule<br/>(/auth/register, /login, /me)"]
        PetsMod["PetsModule<br/>(CRUD /pets paginado {data, meta})"]
        SharingMod["SharingRolesModule<br/>(Variante Grupo 6: owner/caregiver/viewer + expiresAt)"]
        DevicesMod["DevicesModule<br/>(/pairing-codes, /devices, /device, /embed-token, /commands)"]
        OvenbirdMod["OvenbirdModule<br/>(@ovenbird/node)"]
        PersistenceLayer["Capa de Persistencia<br/>(TypeORM + PostgreSQL: Users, Pets, Shares, PairingCodes)"]
    end

    subgraph External["Plataforma Externa"]
        Mobile["App Móvil Ovenbird Smart"]
        CloudAPI["Ovenbird IoT Cloud<br/>(REST, Eventos, Tokens, allowedOrigins)"]
    end

    RadioIfc <== "Interfaz 1: Trama binaria v1 (AA 55 + CRC-16)" ==> RadioIfcUnit
    BleProfile <== "Interfaz 1b: BLE v1" ==> Mobile
    Mobile <== "HTTPS" ==> CloudAPI

    AuthUI --> HttpPipeline
    CapClient --> HttpPipeline
    PetUI --> HttpPipeline
    ShareUI --> HttpPipeline
    MapUI -. "getToken() -> POST /api/v1/embed-token" .-> HttpPipeline
    MapUI <== "SDK @ovenbird/react" ==> CloudAPI

    HttpPipeline --> CapabilitiesMod
    HttpPipeline --> AuthMod
    HttpPipeline --> PetsMod
    HttpPipeline --> SharingMod
    HttpPipeline --> DevicesMod

    AuthMod --> PersistenceLayer
    PetsMod --> SharingMod
    PetsMod --> PersistenceLayer
    SharingMod --> PersistenceLayer
    DevicesMod --> SharingMod
    DevicesMod --> OvenbirdMod
    DevicesMod --> PersistenceLayer
    OvenbirdMod --> CloudAPI
```

## 3. Decisiones de modularidad e interoperabilidad
* **Aislamiento de hardware en collar y unidad (Interfaz 1):** El GPS (real o NMEA simulado) y la capa `Radio` (`RadioLoRa` y `RadioSim` a `115200 8N1`) quedan encapsulados detrás de interfaces comunes. La trama v1 (`AA 55`, `VER 0x01`, `DEV_ID`, `CRC-16/CCITT-FALSE` y TLVs opcionales) permite intercambiar collar y unidad entre grupos sin cambios de código; la unidad mantiene cola de comandos (≥ 4) y lógica de ventana RX para interoperar con collares en modo ahorro.
* **Contrato REST interoperable (Interfaz 2):** Todo el backend expone el prefijo `/api/v1`, CORS habilitado, `ValidationPipe` tolerante a campos extra, errores uniformes en formato **RFC 9457** (`application/problem+json`), Swagger en `/api/docs` (`/api/docs-json`) y descubrimiento dinámico en `GET /api/v1/capabilities`.
* **Encapsulación y degradación limpia de la variante `sharing-roles`:** `SharingRolesModule` y `ShareUI` concentran la gestión de roles (`owner`, `caregiver`, `viewer`), vigencia temporal (`expiresAt`) y comandos autorizados por rol. En el frontend, `CapClient` consulta `/api/v1/capabilities` y oculta automáticamente las funciones propias de `sharing-roles` si se conecta a un backend de otro grupo que no anuncie dicha variante.
* **Aislamiento de dispositivos y uso exclusivo del SDK:** `DevicesModule` persiste la vigencia de 10 minutos de los *pairing codes* para filtrar `GET /api/v1/devices` por usuario. El backend habla con Ovenbird IoT Cloud únicamente mediante `@ovenbird/node` y el frontend usa `@ovenbird/react` obteniendo tokens de corta duración desde `POST /api/v1/embed-token`.
