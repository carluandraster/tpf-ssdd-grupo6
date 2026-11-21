# Diagrama de Despliegue — Topología Física y de Ejecución (Grupo 6)

## 1. Propósito
Representar la distribución física y de red de los nodos de hardware, entornos de simulación, aplicaciones cliente/servidor y servicios en la nube que integran el sistema.

## 2. Diagrama de despliegue (Mermaid)

```mermaid
flowchart TB
    subgraph NodoCollar["Nodo Collar — Arduino Nano v3 (o Simulador Wokwi)"]
        FWCollar["Firmware Collar (C/C++)<br/>GPS + Lógica de Collar + Radio"]
        GPSMod["Módulo GPS u-blox NEO-6M<br/>(o Ruta GPX Simulada)"]
        LoRaCollar["Módulo LoRa SX1278 Ra-01<br/>433 MHz (o Puerto Serie RadioSim)"]
        ActCollar["Buzzer y LED Locales"]

        FWCollar --- GPSMod
        FWCollar --- LoRaCollar
        FWCollar --- ActCollar
    end

    subgraph NodoUnidad["Nodo Unidad de Usuario — ESP32 Wemos D1 R32 (o Wokwi / Simulador)"]
        LoRaUnit["Módulo LoRa SX1278 Ra-01<br/>433 MHz (o Puerto Serie RadioSim)"]
        FWUnit["Firmware Unidad (C/C++)<br/>Validador de Tramas + Puente BLE"]
        BLEMod["Controlador Bluetooth LE"]
        ActUnit["Buzzer, LED y OLED (opcional)"]

        LoRaUnit --- FWUnit
        FWUnit --- BLEMod
        FWUnit --- ActUnit
    end

    subgraph NodoMovil["Dispositivo Móvil — Android"]
        OvenbirdApp["App Ovenbird Smart<br/>(Modo Real o Simulado)"]
    end

    subgraph NodoCliente["Navegador / Cliente Web"]
        Browser["Cliente Web (Escritorio / Móvil)<br/>Frontend Next.js + @ovenbird/react"]
    end

    subgraph NodoServidor["Servidor de Aplicación y Datos"]
        NestServer["Proceso Backend NestJS<br/>API REST + Swagger + @ovenbird/node"]
        DBNode["Base de Datos Persistente<br/>(Usuarios, Mascotas, Vínculos, Roles)"]

        NestServer --- DBNode
    end

    subgraph NubeCatedra["Ovenbird IoT Cloud (Cátedra — Tenant Grupo 6)"]
        CloudServices["API REST, Eventos en Tiempo Real,<br/>Pairing Codes y Embed Tokens"]
    end

    LoRaCollar <== "Enlace Inalámbrico LoRa 433 MHz<br/>(o Tramas Serie en Simulación)" ==> LoRaUnit
    BLEMod <== "Bluetooth Low Energy (BLE)" ==> OvenbirdApp
    OvenbirdApp <== "HTTPS (TLS)" ==> CloudServices
    Browser <== "HTTPS / HTTP (API REST + Embed Token)" ==> NestServer
    Browser <== "HTTPS / SDK (@ovenbird/react)" ==> CloudServices
    NestServer <== "HTTPS (@ovenbird/node + clientId/clientSecret)" ==> CloudServices
```

## 3. Consideraciones de configuración, seguridad y entorno
* **Separación de configuración y secretos:** Las credenciales del integrador (`clientId` y `clientSecret`), secretos de autenticación y parámetros de entorno se cargan por variables de entorno (con `.env.example` documentado), sin subir secretos al repositorio ni exponerlos en el frontend ni en proyectos públicos de Wokwi.
* **Aislamiento por *tenant*:** Todo el tráfico hacia Ovenbird IoT Cloud opera en el *tenant* asignado al Grupo 6, impidiendo el acceso a dispositivos o datos de otros grupos.
* **Despliegue / ejecución reproducible:** El README documenta cómo ejecutar en local o desplegar el frontend y el backend, cómo probar en Wokwi o con hardware real y cómo ejecutar las pruebas automatizadas.