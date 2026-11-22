# Diagrama de Secuencia — Diseño Interno del Backend NestJS (Compartir Mascota y Roles)

## 1. Propósito
Detallar la interacción interna entre los componentes del backend NestJS (**JwtAuthGuard**, **ValidationPipe & DTO**, **Controller**, **Service**, **Repository**, **OvenbirdSdkAdapter** y **ProblemDetailsExceptionFilter**) al procesar operaciones protegidas por rol y vigencia temporal en la variante `sharing-roles` del **Grupo 6**, conforme a [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../../docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md).

## 2. Secuencia interna: Solicitud de Token de Embebido (`POST /api/v1/embed-token`)

```mermaid
sequenceDiagram
    autonumber
    participant Client as Cliente HTTP (Next.js)
    participant Auth as JwtAuthGuard
    participant Pipe as ValidationPipe & DTO
    participant Ctrl as DeviceController
    participant DevSvc as DeviceService
    participant ShareSvc as SharingService
    participant PetRepo as IPetRepository
    participant ObGw as IOvenbirdGateway (@ovenbird/node)
    participant Filter as ProblemDetailsExceptionFilter

    Client->>Auth: POST /api/v1/embed-token { deviceIds?, petId?, ttlS? } + Bearer JWT
    Auth->>Auth: Valida JWT y adjunta currentUser { id, email }
    Auth->>Pipe: Pasa request al handler
    Pipe->>Pipe: Valida EmbedTokenRequestDTO (whitelist, tolerante a campos extra)
    Pipe->>Ctrl: createEmbedToken(currentUser.id, dto)
    Ctrl->>DevSvc: issueEmbedToken(currentUser.id, dto)

    alt dto.petId informado
        DevSvc->>ShareSvc: resolveEffectiveRole(currentUser.id, dto.petId, now)
        alt Mascota no existe o sin acceso vigente (revocado / expirado)
            ShareSvc-->>Filter: NotFoundException (PET_NOT_FOUND)
            Filter-->>Client: 404 application/problem+json { code: "PET_NOT_FOUND" }
        else Acceso vigente (owner / caregiver / viewer)
            DevSvc->>PetRepo: findById(dto.petId)
            PetRepo-->>DevSvc: Pet (con deviceId o null)
        end
    else Sin petId (todas las mascotas accesibles o filtro dto.deviceIds)
        DevSvc->>PetRepo: findAccessibleDeviceIds(currentUser.id, now)
        PetRepo-->>DevSvc: authorizedDeviceIds[]
        opt dto.deviceIds contiene algún ID fuera de authorizedDeviceIds
            DevSvc-->>Filter: ForbiddenException (FORBIDDEN_DEVICE)
            Filter-->>Client: 403 application/problem+json { code: "FORBIDDEN_DEVICE" }
        end
    end

    alt Conjunto resultante de deviceIds está vacío
        DevSvc-->>Filter: ConflictException (NO_LINKED_DEVICES)
        Filter-->>Client: 409 application/problem+json { code: "NO_LINKED_DEVICES" }
    else Al menos 1 dispositivo autorizado (1..50)
        DevSvc->>ObGw: createEmbedToken(targetDeviceIds, ttlS ?? 900)
        ObGw-->>DevSvc: { token, expiresAt }
        DevSvc-->>Ctrl: EmbedTokenDTO
        Ctrl-->>Client: 200 OK { token, expiresAt }
    end
```

## 3. Secuencia interna: Dueño otorga un Acceso Compartido (`POST /api/v1/pets/:petId/shares`)

```mermaid
sequenceDiagram
    autonumber
    participant Client as Cliente HTTP (Next.js)
    participant Auth as JwtAuthGuard
    participant Pipe as ValidationPipe & DTO
    participant Ctrl as SharingController
    participant ShareSvc as SharingService
    participant PetRepo as IPetRepository
    participant UserRepo as IUserRepository
    participant ShareRepo as ISharingRepository
    participant Filter as ProblemDetailsExceptionFilter

    Client->>Auth: POST /api/v1/pets/:petId/shares + Bearer JWT
    Auth->>Pipe: Valida CreateShareDTO { targetEmail/targetUserId, role: caregiver|viewer, expiresAt? }
    Pipe->>Ctrl: createShare(petId, currentUser.id, dto)
    Ctrl->>ShareSvc: createShare(petId, currentUser.id, dto)
    ShareSvc->>ShareSvc: resolveEffectiveRole(currentUser.id, petId, now)

    alt Mascota no existe o usuario sin ningún acceso vigente
        ShareSvc-->>Filter: NotFoundException (PET_NOT_FOUND)
        Filter-->>Client: 404 application/problem+json { code: "PET_NOT_FOUND" }
    else Usuario tiene acceso vigente pero no es owner (caregiver / viewer)
        ShareSvc-->>Filter: ForbiddenException (FORBIDDEN_ROLE)
        Filter-->>Client: 403 application/problem+json { code: "FORBIDDEN_ROLE" }
    else Solicitante es owner
        ShareSvc->>UserRepo: findByEmail / findById(target)
        UserRepo-->>ShareSvc: targetUser (o null -> 404 USER_NOT_FOUND)
        ShareSvc->>ShareSvc: Valida target != owner y (expiresAt == null || expiresAt > now)
        ShareSvc->>ShareRepo: save({ petId, userId: targetUser.id, role: dto.role, expiresAt: dto.expiresAt, revocado: false })
        ShareRepo-->>ShareSvc: PetShare persistido
        ShareSvc-->>Ctrl: PetShareResponseDTO
        Ctrl-->>Client: 201 Created PetShareResponseDTO
    end
```

## 4. Secuencia interna: Envío de Comando al Collar con Control de Roles (`POST /api/v1/pets/:petId/commands`)

```mermaid
sequenceDiagram
    autonumber
    participant Client as Cliente HTTP (Next.js)
    participant Auth as JwtAuthGuard
    participant Pipe as ValidationPipe & DTO
    participant Ctrl as DeviceController
    participant DevSvc as DeviceService
    participant ShareSvc as SharingService
    participant PetRepo as IPetRepository
    participant ObGw as IOvenbirdGateway (@ovenbird/node)
    participant Filter as ProblemDetailsExceptionFilter

    Client->>Auth: POST /api/v1/pets/:petId/commands { command, value } + Bearer JWT
    Auth->>Pipe: Valida SendCommandDTO (find_me 0..60 | report_interval_s 5..3600)
    Pipe->>Ctrl: sendCommand(petId, currentUser.id, dto)
    Ctrl->>DevSvc: sendCommand(petId, currentUser.id, dto)
    DevSvc->>ShareSvc: assertPermission(currentUser.id, petId, [owner, caregiver])

    alt Mascota inexistente o acceso revocado/expirado
        ShareSvc-->>Filter: NotFoundException (PET_NOT_FOUND)
        Filter-->>Client: 404 application/problem+json { code: "PET_NOT_FOUND" }
    else Invitado vigente con rol viewer
        ShareSvc-->>Filter: ForbiddenException (FORBIDDEN_ROLE)
        Filter-->>Client: 403 application/problem+json { code: "FORBIDDEN_ROLE" }
    else Autorizado (owner o caregiver vigente)
        DevSvc->>PetRepo: findById(petId)
        PetRepo-->>DevSvc: Pet
        alt Pet sin deviceId vinculado
            DevSvc-->>Filter: ConflictException (PET_WITHOUT_DEVICE)
            Filter-->>Client: 409 application/problem+json { code: "PET_WITHOUT_DEVICE" }
        else Pet con deviceId vinculado
            DevSvc->>ObGw: sendCommand(pet.deviceId, dto.command, dto.value)
            ObGw-->>DevSvc: OvenbirdCommand (o error SDK traducido por Filter)
            DevSvc-->>Ctrl: CommandAcceptedDTO
            Ctrl-->>Client: 202 Accepted CommandAcceptedDTO
        end
    end
```

## 5. Puntos clave de diseño en el backend
* **Controllers delgados:** Extraen parámetros/DTOs y `currentUser.id` del JWT, delegan la lógica en los servicios y devuelven códigos HTTP acordes al estándar (`200`, `201`, `202`, `204`).
* **Autorización y anti-enumeración centralizadas en `SharingService`:** Evalúa titularidad, `revocado` y `expiresAt` en cada petición. Toda mascota ajena o con acceso vencido/revocado responde `404 PET_NOT_FOUND` para evitar enumeración; `403` se aplica cuando un invitado con acceso vigente intenta una acción fuera de su rol (`FORBIDDEN_ROLE`) o cuando en `/embed-token` se solicitan `deviceIds` ajenos (`FORBIDDEN_DEVICE`).
* **Traducción uniforme a RFC 9457:** `ProblemDetailsExceptionFilter` garantiza que tanto errores de validación, reglas de dominio como excepciones de `@ovenbird/node` respondan `application/problem+json` con códigos máquina estables en `UPPER_SNAKE_CASE`, sin filtrar detalles internos ni secretos.
