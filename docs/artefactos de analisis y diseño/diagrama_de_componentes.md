# Diagrama de Componentes — Arquitectura General del Sistema (Grupo 6)

## 1. Propósito
Describir los componentes lógicos del sistema completo, sus interfaces provistas/requeridas y su acoplamiento, aplicando la separación entre política y mecanismo y el aislamiento de dependencias de hardware, red y plataforma.

## 2. Diagrama de componentes (Mermaid)

```mermaid
flowchart TB
    subgraph CollarHW["Collar — Arduino Nano v3"]
        GpsSrc["GPS / Simulador NMEA<br/>(NEO-6M / Ruta GPX)"]
        GpsParser["Parser GPS<br/>(TinyGPS++)"]
        CollarLogic["Controlador de Collar<br/>(Telemetría, Comandos, Estado Seguro)"]
        RadioIfc{{"Interfaz Radio"}}
        RadioLoRaCollar["RadioLoRa<br/>(SX1278 433 MHz)"]
        RadioSimCollar["RadioSim<br/>(Puerto Serie / Wokwi)"]

        GpsSrc --> GpsParser --> CollarLogic
        CollarLogic --> RadioIfc
        RadioLoRaCollar -. "implementa" .-> RadioIfc
        RadioSimCollar -. "implementa" .-> RadioIfc
    end

    subgraph UnitHW["Unidad de Usuario — ESP32"]
        RadioIfcUnit{{"Interfaz Radio"}}
        RadioLoRaUnit["RadioLoRa"]
        RadioSimUnit["RadioSim"]
        UnitBridge["Puente de Enlace y Validación<br/>(Integridad, Duplicados, Filtro Variantes)"]
        BleProfile["Perfil BLE Ovenbird"]

        RadioLoRaUnit -. "implementa" .-> RadioIfcUnit
        RadioSimUnit -. "implementa" .-> RadioIfcUnit
        RadioIfcUnit --> UnitBridge --> BleProfile
    end

    subgraph WebApp["Frontend — Next.js"]
        AuthUI["Módulo Auth UI"]
        PetUI["Módulo Mascotas & Vinculación UI"]
        ShareUI["Módulo Compartir y Roles UI<br/>(Variante Grupo 6)"]
        MapUI["Vista Mapa y Estado en Vivo<br/>(@ovenbird/react)"]
    end

    subgraph BackendApp["Backend — NestJS"]
        AuthMod["AuthModule"]
        PetsMod["PetsModule"]
        SharingMod["SharingRolesModule<br/>(Variante Grupo 6)"]
        DevicesMod["DevicesModule"]
        OvenbirdMod["OvenbirdModule<br/>(@ovenbird/node)"]
        PersistenceLayer["Capa de Persistencia<br/>(Repositorios + BD)"]
    end

    subgraph External["Plataforma Externa"]
        Mobile["App Móvil Ovenbird Smart"]
        CloudAPI["Ovenbird IoT Cloud<br/>(REST, Eventos, Tokens)"]
    end

    RadioIfc <== "Trama LoRa / Serie acordada" ==> RadioIfcUnit
    BleProfile <== "BLE" ==> Mobile
    Mobile <== "HTTPS" ==> CloudAPI

    AuthUI --> AuthMod
    PetUI --> PetsMod
    PetUI --> DevicesMod
    ShareUI --> SharingMod
    MapUI --> DevicesMod
    MapUI -. "getToken() -> /embed-token" .-> DevicesMod
    MapUI <== "SDK @ovenbird/react" ==> CloudAPI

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
* **Aislamiento de hardware en el collar:** Tanto el GPS (real o NMEA simulado) como la capa `Radio` (`RadioLoRa` y `RadioSim`) quedan encapsulados detrás de interfaces para permitir pruebas en simulación sin depender del hardware físico ni filtrar secretos en Wokwi.
* **Compatibilidad entre grupos:** Cualquier collar con la trama acordada puede comunicarse con cualquier unidad de otro grupo, y cualquier extensión desconocida se ignora sin interrumpir el flujo base.
* **Encapsulación de la variante en el backend y frontend:** `SharingRolesModule` y `ShareUI` concentran la gestión de roles, permisos y vigencias temporales sin alterar los contratos básicos de mascotas y dispositivos compartidos con otros grupos.
* **Uso exclusivo del SDK para la nube:** El backend habla con Ovenbird IoT Cloud únicamente mediante `@ovenbird/node` y el frontend usa `@ovenbird/react` obteniendo tokens de corta duración desde el backend.