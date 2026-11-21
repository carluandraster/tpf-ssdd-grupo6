# Diagrama de Secuencia del Sistema — Flujos Clave (Grupo 6)

## 1. Propósito
Mostrar las interacciones externas en caja negra entre los actores/sistemas participantes (**Dueño / Invitado**, **Frontend Next.js**, **Backend NestJS**, **Ovenbird IoT Cloud**, **App Móvil Ovenbird Smart**, **Unidad ESP32** y **Collar Arduino Nano**) para los flujos principales y los de la variante **Compartir mascota y roles**.

## 2. Secuencia 1: Compartir Mascota con Rol y Vigencia + Consulta de Invitado

```mermaid
sequenceDiagram
    autonumber
    actor Owner as Dueño de Mascota
    actor Guest as Usuario Invitado
    participant FE as Frontend (Next.js)
    participant BE as Backend (NestJS)
    participant Cloud as Ovenbird IoT Cloud

    Owner->>FE: Comparte mascota X con Invitado (rol VIEWER/EDITOR, expiraEn)
    FE->>BE: POST /pets/:petId/shares (auth, { targetUserId, role, expiresAt })
    BE->>BE: Valida DTO, propiedad de mascota y vigencia
    BE-->>FE: 201 Created (AccesoCompartido)
    FE-->>Owner: Muestra acceso compartido activo

    Guest->>FE: Ingresa y solicita mascotas compartidas
    FE->>BE: GET /pets/shared (auth)
    BE->>BE: Filtra accesos activos y no expirados para Guest
    BE-->>FE: 200 OK (Mascotas compartidas + rol vigente)
    FE-->>Guest: Muestra mascota X según permisos del rol

    Guest->>FE: Abre vista de mapa y estado en vivo de mascota X
    FE->>BE: POST /embed-token (auth, { petId })
    BE->>BE: Verifica rol VIEWER/EDITOR y vigencia de acceso
    BE->>Cloud: ob.embed.createToken(dispositivosAutorizados)
    Cloud-->>BE: EmbedToken (corta duración)
    BE-->>FE: 200 OK ({ token, expiresAt })
    FE->>Cloud: Renderiza DeviceMap y useDeviceStatus (@ovenbird/react)
    Cloud-->>FE: Ubicación y estado en vivo
```

## 3. Secuencia 2: Telemetría del Collar (Arduino Nano) hasta el Mapa

```mermaid
sequenceDiagram
    autonumber
    participant Collar as Collar (Arduino Nano)
    participant Unit as Unidad Usuario (ESP32)
    participant App as App Ovenbird Smart
    participant Cloud as Ovenbird IoT Cloud
    participant FE as Frontend (Next.js)

    Collar->>Collar: Obtiene posición GPS (real o NMEA simulado) y arma trama
    Collar->>Unit: Transmite trama por Radio (LoRa / RadioSim)
    Unit->>Unit: Valida integridad/secuencia; ignora extensiones ajenas
    Unit->>App: Expone datos mediante perfil BLE
    App->>Cloud: Publica telemetría en tenant del grupo
    Cloud-->>FE: Actualiza posición y estado en vivo en SDK React
```

## 4. Secuencia 3: Verificación de Autorización al Expirar o Revocar un Acceso

```mermaid
sequenceDiagram
    autonumber
    actor Owner as Dueño de Mascota
    actor Guest as Usuario Invitado
    participant FE as Frontend (Next.js)
    participant BE as Backend (NestJS)

    Owner->>FE: Revoca acceso de Invitado sobre mascota X
    FE->>BE: DELETE /pets/:petId/shares/:shareId (auth)
    BE->>BE: Valida propiedad y marca acceso como revocado
    BE-->>FE: 204 No Content

    Guest->>FE: Intenta solicitar token de embebido o comando para mascota X
    FE->>BE: POST /embed-token (auth, { petId })
    BE->>BE: Evalúa permiso -> revocado o expirado
    BE-->>FE: 403 Forbidden (acceso denegado)
    FE-->>Guest: Muestra mensaje de error claro sin exponer internos
```