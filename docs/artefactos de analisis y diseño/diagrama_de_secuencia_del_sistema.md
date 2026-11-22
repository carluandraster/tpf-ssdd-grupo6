# Diagrama de Secuencia del Sistema — Flujos Clave (Grupo 6)

## 1. Propósito
Mostrar las interacciones externas en caja negra entre los actores/sistemas participantes (**Dueño / Invitado**, **Frontend Next.js**, **Backend NestJS**, **Ovenbird IoT Cloud**, **App Móvil Ovenbird Smart**, **Unidad ESP32** y **Collar Arduino Nano**) para los flujos principales y los de la variante **Compartir mascota y roles** (`sharing-roles`), alineados con [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md).

## 2. Secuencia 1: Compartir Mascota con Rol y Vigencia + Consulta de Invitado

```mermaid
sequenceDiagram
    autonumber
    actor Owner as Dueño de Mascota (owner)
    actor Guest as Usuario Invitado (caregiver / viewer)
    participant FE as Frontend (Next.js)
    participant BE as Backend (NestJS /api/v1)
    participant Cloud as Ovenbird IoT Cloud

    Owner->>FE: Comparte mascota X con Invitado (role: caregiver/viewer, expiresAt)
    FE->>BE: POST /api/v1/pets/:petId/shares (Bearer JWT, { targetEmail, role, expiresAt })
    BE->>BE: Valida DTO, propiedad (owner) y vigencia futura
    BE-->>FE: 201 Created (PetShareResponseDTO)
    FE-->>Owner: Muestra acceso compartido activo

    Guest->>FE: Inicia sesión y abre el portal
    FE->>BE: GET /api/v1/capabilities
    BE-->>FE: 200 OK ({ apiVersion: "1", variants: ["sharing-roles"] })
    FE->>BE: GET /api/v1/pets?page=1&limit=20 (Bearer JWT)
    BE->>BE: Filtra mascotas propias y compartidas vigentes (!revocado && expiresAt > ahora)
    BE-->>FE: 200 OK ({ data: Pet[], meta: { page, limit, total } })
    FE-->>Guest: Muestra mascota X habilitando solo acciones del rol efectivo

    Guest->>FE: Abre vista de mapa y estado en vivo de mascota X
    FE->>BE: POST /api/v1/embed-token (Bearer JWT, { petId })
    BE->>BE: Verifica rol owner/caregiver/viewer y vigencia de acceso
    BE->>Cloud: ob.embed.createToken(deviceIdsAutorizados, ttlS)
    Cloud-->>BE: { token, expiresAt }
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

    Collar->>Collar: Obtiene posición GPS (NEO-6M o NMEA simulado) y arma trama v1 (AA 55 + CRC-16)
    Collar->>Unit: Transmite Telemetría TYPE 0x01 por Radio (LoRa 433.175 MHz / RadioSim 115200 8N1)
    Unit->>Unit: Valida orden estricto (SYNC, VER, LEN, CRC-16, TYPE, DEV_ID, TLVs) y descarta duplicados SEQ
    Unit->>App: Publica DPs mediante Perfil BLE v1 (ob.lora.unit, STATUS.seq monotónico)
    App->>Cloud: Publica telemetría por HTTPS en tenant del Grupo 6
    Cloud-->>FE: Actualiza posición y estado en vivo en @ovenbird/react
```

## 4. Secuencia 3: Verificación de Autorización al Expirar o Revocar un Acceso (y Control de Comandos)

```mermaid
sequenceDiagram
    autonumber
    actor Owner as Dueño de Mascota (owner)
    actor Guest as Usuario Invitado
    participant FE as Frontend (Next.js)
    participant BE as Backend (NestJS /api/v1)

    Owner->>FE: Revoca acceso de Invitado sobre mascota X
    FE->>BE: DELETE /api/v1/pets/:petId/shares/:shareId (Bearer JWT)
    BE->>BE: Valida que solicitante es owner y marca acceso como revocado
    BE-->>FE: 204 No Content

    Guest->>FE: Intenta solicitar token de embebido o comando para mascota X
    FE->>BE: POST /api/v1/embed-token (Bearer JWT, { petId })
    BE->>BE: Evalúa permiso -> acceso revocado o expirado (sin acceso vigente)
    BE-->>FE: 404 Not Found (RFC 9457, code: PET_NOT_FOUND)
    FE-->>Guest: Muestra mensaje claro sin revelar datos ni internos

    Note over Guest,BE: Si Guest tuviera rol viewer vigente e intentara POST /api/v1/pets/:petId/commands,<br/>el backend responde 403 Forbidden (RFC 9457, code: FORBIDDEN_ROLE).
```
