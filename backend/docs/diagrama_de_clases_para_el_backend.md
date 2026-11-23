# Diagrama de Clases para el Backend NestJS — Grupo 6

## 1. Propósito
Definir la estructura orientada a objetos y modular del backend en **NestJS**, organizada por dominios (autenticación JWT, capacidades, mascotas, compartir y roles, dispositivos/comandos e integración con Ovenbird IoT Cloud), alineada al 100% con el contrato interoperable `/api/v1` de [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../../docs/interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md) y con la variante **`sharing-roles`** del Grupo 6.

## 2. Diagrama de clases (Mermaid)

```mermaid
classDiagram
    direction TB

    %% --- PIPELINE TRANSVERSAL ---
    class CorrelationLoggerMiddleware {
        +use(req: Request, res: Response, next: NextFunction) void
    }

    class JwtAuthGuard {
        +canActivate(context: ExecutionContext) Promise~boolean~
    }

    class PetRoleGuard {
        -SharingService sharingService
        -Reflector reflector
        +canActivate(context: ExecutionContext) Promise~boolean~
    }

    class ProblemDetailsExceptionFilter {
        +catch(exception: unknown, host: ArgumentsHost) void
    }

    %% --- CONTROLLERS (prefijo global /api/v1) ---
    class CapabilitiesController {
        +getCapabilities() CapabilitiesResponseDTO
    }

    class AuthController {
        -AuthService authService
        +register(dto: RegisterDTO) Promise~AuthTokenDTO~
        +login(dto: LoginDTO) Promise~AuthTokenDTO~
        +me(user: AuthenticatedUser) Promise~UserResponseDTO~
    }

    class PetController {
        -PetService petService
        +listPets(userId: string, query: PaginationDTO) Promise~PaginatedResponseDTO~
        +listSharedPets(userId: string, query: PaginationDTO) Promise~PaginatedResponseDTO~
        +getPet(petId: string, userId: string) Promise~PetResponseDTO~
        +createPet(userId: string, dto: CreatePetDTO) Promise~PetResponseDTO~
        +updatePet(petId: string, userId: string, dto: UpdatePetDTO) Promise~PetResponseDTO~
        +deletePet(petId: string, userId: string) Promise~void~
    }

    class SharingController {
        -SharingService sharingService
        +listShares(petId: string, ownerId: string) Promise~PetShareResponseDTO[]~
        +createShare(petId: string, ownerId: string, dto: CreateShareDTO) Promise~PetShareResponseDTO~
        +updateShare(petId: string, shareId: string, ownerId: string, dto: UpdateShareDTO) Promise~PetShareResponseDTO~
        +revokeShare(petId: string, shareId: string, ownerId: string) Promise~void~
    }

    class DeviceController {
        -DeviceService deviceService
        +createPairingCode(userId: string, dto: CreatePairingCodeDTO) Promise~PairingCodeDTO~
        +listDevices(userId: string, query: PaginationDTO) Promise~PaginatedDeviceDTO~
        +linkDevice(petId: string, userId: string, dto: LinkDeviceDTO) Promise~PetResponseDTO~
        +unlinkDevice(petId: string, userId: string) Promise~void~
        +createEmbedToken(userId: string, dto: EmbedTokenRequestDTO) Promise~EmbedTokenDTO~
        +sendCommand(petId: string, userId: string, dto: SendCommandDTO) Promise~CommandAcceptedDTO~
    }

    %% --- SERVICES ---
    class AuthService {
        -IUserRepository userRepo
        -JwtService jwtService
        +register(dto: RegisterDTO) Promise~AuthTokenDTO~
        +login(dto: LoginDTO) Promise~AuthTokenDTO~
        +getProfile(userId: string) Promise~UserResponseDTO~
    }

    class PetService {
        -IPetRepository petRepo
        -ISharingRepository sharingRepo
        -SharingService sharingService
        +findAccessibleByUser(userId: string, page: number, limit: number) Promise~PaginatedResponseDTO~
        +findSharedWithUser(userId: string, page: number, limit: number) Promise~PaginatedResponseDTO~
        +findByIdForUser(petId: string, userId: string) Promise~PetResponseDTO~
        +create(ownerId: string, dto: CreatePetDTO) Promise~PetResponseDTO~
        +update(petId: string, userId: string, dto: UpdatePetDTO) Promise~PetResponseDTO~
        +delete(petId: string, userId: string) Promise~void~
    }

    class SharingService {
        -ISharingRepository sharingRepo
        -IPetRepository petRepo
        -IUserRepository userRepo
        +listShares(petId: string, ownerId: string) Promise~PetShareResponseDTO[]~
        +createShare(petId: string, ownerId: string, dto: CreateShareDTO) Promise~PetShareResponseDTO~
        +updateShare(petId: string, shareId: string, ownerId: string, dto: UpdateShareDTO) Promise~PetShareResponseDTO~
        +revokeShare(petId: string, shareId: string, ownerId: string) Promise~void~
        +resolveEffectiveRole(userId: string, petId: string, now: Date) Promise~PetRole~
        +assertPermission(userId: string, petId: string, allowedRoles: PetRole[]) Promise~PetRole~
    }

    class DeviceService {
        -IPetRepository petRepo
        -IPairingCodeRepository pairingRepo
        -IOvenbirdGateway ovenbirdGateway
        -SharingService sharingService
        +createPairingCode(userId: string, dto: CreatePairingCodeDTO) Promise~PairingCodeDTO~
        +listUserDevices(userId: string, page: number, limit: number) Promise~PaginatedDeviceDTO~
        +linkToPet(petId: string, userId: string, deviceId: string) Promise~PetResponseDTO~
        +unlinkFromPet(petId: string, userId: string) Promise~void~
        +issueEmbedToken(userId: string, dto: EmbedTokenRequestDTO) Promise~EmbedTokenDTO~
        +sendCommand(petId: string, userId: string, dto: SendCommandDTO) Promise~CommandAcceptedDTO~
    }

    %% --- ENUMS & DTOS ---
    class PetRole {
        <<enumeration>>
        owner
        caregiver
        viewer
    }

    class CapabilitiesResponseDTO {
        +string apiVersion
        +string[] variants
    }

    class RegisterDTO {
        +string email
        +string password
        +string name
        +string phone
    }

    class LoginDTO {
        +string email
        +string password
    }

    class AuthTokenDTO {
        +string accessToken
        +string tokenType
        +number expiresIn
    }

    class UserResponseDTO {
        +string id
        +string email
        +string name
        +string phone
    }

    class PaginationDTO {
        +number page
        +number limit
    }

    class PaginationMetaDTO {
        +number page
        +number limit
        +number total
    }

    class CreatePetDTO {
        +string name
        +string species
        +string breed
        +string birthDate
        +string photoUrl
    }

    class UpdatePetDTO {
        +string name
        +string species
        +string breed
        +string birthDate
        +string photoUrl
    }

    class PetResponseDTO {
        +string id
        +string name
        +string species
        +string breed
        +string birthDate
        +string photoUrl
        +string deviceId
        +string createdAt
        +string updatedAt
        +PetRole role
    }

    class PaginatedResponseDTO {
        +PetResponseDTO[] data
        +PaginationMetaDTO meta
    }

    class CreateShareDTO {
        +string targetEmail
        +string targetUserId
        +PetRole role
        +string expiresAt
    }

    class UpdateShareDTO {
        +PetRole role
        +string expiresAt
    }

    class PetShareResponseDTO {
        +string id
        +string petId
        +string userId
        +string userEmail
        +PetRole role
        +string expiresAt
        +string createdAt
    }

    class CreatePairingCodeDTO {
        +string label
    }

    class PairingCodeDTO {
        +string code
        +string expiresAt
    }

    class LinkDeviceDTO {
        +string deviceId
    }

    class DeviceDTO {
        +string deviceId
        +string name
        +string productId
        +boolean online
        +string lastSeenAt
        +string petId
    }

    class PaginatedDeviceDTO {
        +DeviceDTO[] data
        +PaginationMetaDTO meta
    }

    class EmbedTokenRequestDTO {
        +string[] deviceIds
        +string petId
        +number ttlS
    }

    class EmbedTokenDTO {
        +string token
        +string expiresAt
    }

    class SendCommandDTO {
        +string command
        +number value
    }

    class CommandAcceptedDTO {
        +string commandId
        +string petId
        +string deviceId
        +string command
        +number value
        +string status
        +string createdAt
        +string expiresAt
    }

    %% --- INTERFACES Y ADAPTADORES ---
    class IUserRepository {
        <<interface>>
        +findById(id: string) Promise~User~
        +findByEmail(email: string) Promise~User~
        +create(user: User) Promise~User~
    }

    class IPetRepository {
        <<interface>>
        +findById(id: string) Promise~Pet~
        +findByDeviceId(deviceId: string) Promise~Pet~
        +findAllLinked() Promise~Pet[]~
        +findAccessibleByUser(userId: string, page: number, limit: number, now: Date) Promise~AccessiblePetPage~
        +findAccessibleDeviceIds(userId: string, now: Date) Promise~string[]~
        +create(pet: CreatePetInput) Promise~Pet~
        +update(id: string, data: UpdatePetInput) Promise~Pet~
        +unlinkAndDelete(id: string) Promise~void~
    }

    class ISharingRepository {
        <<interface>>
        +findById(shareId: string) Promise~PetShare~
        +findActiveByPetAndUser(petId: string, userId: string, now: Date) Promise~PetShare~
        +findNonRevokedByPetAndUser(petId: string, userId: string) Promise~PetShare~
        +findByPet(petId: string) Promise~PetShare[]~
        +findActiveForUser(userId: string, now: Date) Promise~PetShare[]~
        +save(share: SavePetShareInput) Promise~PetShare~
        +revoke(shareId: string, revokedAt: Date) Promise~void~
    }

    class IPairingCodeRepository {
        <<interface>>
        +create(input: CreatePairingCodeRecordInput) Promise~PairingCodeRecord~
        +findActiveByUser(userId: string, now: Date) Promise~PairingCodeRecord[]~
    }

    class IOvenbirdGateway {
        <<interface>>
        +createPairingCode(label?: string) Promise~OvenbirdPairingCodeResult~
        +listTenantDevices() Promise~OvenbirdDeviceRecord[]~
        +getDevice(deviceId: string) Promise~OvenbirdDeviceRecord~
        +createEmbedToken(deviceIds: string[], ttlS: number) Promise~OvenbirdEmbedTokenResult~
        +sendCommand(deviceId: string, dp: string, value: number, ttlS?: number) Promise~OvenbirdCommandResult~
    }

    class TypeOrmUserRepository
    class TypeOrmPetRepository
    class TypeOrmSharingRepository
    class TypeOrmPairingCodeRepository
    class OvenbirdSdkAdapter {
        -OvenbirdClient ovenbirdClient
    }

    %% --- RELACIONES ---
    CorrelationLoggerMiddleware ..> AuthController
    CorrelationLoggerMiddleware ..> PetController
    CorrelationLoggerMiddleware ..> SharingController
    CorrelationLoggerMiddleware ..> DeviceController
    CorrelationLoggerMiddleware ..> CapabilitiesController

    JwtAuthGuard ..> AuthController
    JwtAuthGuard ..> PetController
    JwtAuthGuard ..> SharingController
    JwtAuthGuard ..> DeviceController

    PetRoleGuard --> SharingService
    PetRoleGuard ..> PetController
    PetRoleGuard ..> SharingController
    PetRoleGuard ..> DeviceController

    ProblemDetailsExceptionFilter ..> AuthController
    ProblemDetailsExceptionFilter ..> PetController
    ProblemDetailsExceptionFilter ..> SharingController
    ProblemDetailsExceptionFilter ..> DeviceController

    AuthController --> AuthService
    PetController --> PetService
    SharingController --> SharingService
    DeviceController --> DeviceService

    AuthService --> IUserRepository
    PetService --> IPetRepository
    PetService --> ISharingRepository
    PetService --> SharingService
    SharingService --> ISharingRepository
    SharingService --> IPetRepository
    SharingService --> IUserRepository
    DeviceService --> IPetRepository
    DeviceService --> SharingService
    DeviceService --> IPairingCodeRepository
    DeviceService --> IOvenbirdGateway

    TypeOrmUserRepository ..|> IUserRepository
    TypeOrmPetRepository ..|> IPetRepository
    TypeOrmSharingRepository ..|> ISharingRepository
    TypeOrmPairingCodeRepository ..|> IPairingCodeRepository
    OvenbirdSdkAdapter ..|> IOvenbirdGateway
```

## 3. Notas de implementación en NestJS
* **Prefijo, CORS, validación tolerante y Swagger:** La aplicación configura `app.setGlobalPrefix('api/v1')` (manteniendo `/api/health` para healthchecks y exponiendo Swagger en `/api/docs` y `/api/docs-json` con `x-variant: "sharing-roles"` en las rutas de variante), `app.enableCors()` y `new ValidationPipe({ whitelist: true, forbidNonWhitelisted: false, transform: true })` para ignorar campos extra enviados por frontends de otros grupos.
* **Errores uniformes en RFC 9457:** `ProblemDetailsExceptionFilter` captura excepciones HTTP, errores de validación y errores de `@ovenbird/node`, respondiendo siempre `Content-Type: application/problem+json` con `{ type, title, status, detail, code, errors? }`. Traduce `OvenbirdNotFoundError` → `404`, `OvenbirdValidationError` → `422`, `OvenbirdRateLimitError` → `429` (propagando `Retry-After`) y `OvenbirdAuthError` / red / `5xx` → `502`/`503` sin filtrar secretos ni detalles internos.
* **Servicios sin estado (*stateless*) e interfaces de repositorio:** Los servicios son *singletons* que reciben `userId` extraído del JWT en cada petición. `IUserRepository`, `IPetRepository`, `ISharingRepository`, `IPairingCodeRepository` e `IOvenbirdGateway` permiten pruebas unitarias con Jest inyectando mocks.
* **Política centralizada de roles (`owner` / `caregiver` / `viewer`), vigencia y anti-enumeración:** `SharingService` evalúa titularidad, `revocado` y `expiresAt` en cada operación. Si una mascota no existe o el usuario no posee ningún acceso vigente, responde `404 PET_NOT_FOUND` (nunca `403`, cumpliendo la regla anti-enumeración del estándar); si posee acceso vigente pero su rol no habilita la acción solicitada (ej. `viewer` intentando editar o enviar comando), responde `403 FORBIDDEN_ROLE`.
* **Privacidad de dispositivos (`IPairingCodeRepository`):** `DeviceService.listUserDevices` filtra `ob.devices.list()` para retornar únicamente los dispositivos vinculados a mascotas del usuario más los dispositivos sin vincular aparecidos dentro de la ventana de 10 minutos de un código de emparejamiento generado por ese usuario.
