# Diagrama de Clases para el Backend NestJS — Grupo 6

## 1. Propósito
Definir la estructura orientada a objetos y modular del backend en **NestJS**, organizada por dominios (autenticación, mascotas, compartir y roles, dispositivos e integración con Ovenbird IoT Cloud), con DTOs validados, servicios inyectables y contratos de persistencia intercambiables.

## 2. Diagrama de clases (Mermaid)

```mermaid
classDiagram
    class AuthModule
    class PetsModule
    class SharingModule
    class DevicesModule
    class OvenbirdModule

    class AuthController {
        -AuthService authService
        +register(dto: RegisterDto) Promise~AuthResponseDto~
        +login(dto: LoginDto) Promise~AuthResponseDto~
    }

    class PetsController {
        -PetsService petsService
        +findAll(user: CurrentUser, query: PaginationQueryDto) Promise~PaginatedPetsDto~
        +findOne(petId: string, user: CurrentUser) Promise~PetResponseDto~
        +create(dto: CreatePetDto, user: CurrentUser) Promise~PetResponseDto~
        +update(petId: string, dto: UpdatePetDto, user: CurrentUser) Promise~PetResponseDto~
        +remove(petId: string, user: CurrentUser) Promise~void~
    }

    class SharingController {
        -SharingService sharingService
        +listShares(petId: string, user: CurrentUser) Promise~ShareResponseDto[]~
        +grantOrUpdateShare(petId: string, dto: SharePetDto, user: CurrentUser) Promise~ShareResponseDto~
        +revokeShare(petId: string, shareId: string, user: CurrentUser) Promise~void~
        +getSharedWithMe(user: CurrentUser, query: PaginationQueryDto) Promise~PaginatedSharedPetsDto~
    }

    class DevicesController {
        -DevicesService devicesService
        +createPairingCode(user: CurrentUser) Promise~PairingCodeResponseDto~
        +listAvailableDevices(user: CurrentUser) Promise~DeviceDto[]~
        +linkDevice(petId: string, dto: LinkDeviceDto, user: CurrentUser) Promise~PetResponseDto~
        +unlinkDevice(petId: string, user: CurrentUser) Promise~void~
        +createEmbedToken(dto: EmbedTokenRequestDto, user: CurrentUser) Promise~EmbedTokenResponseDto~
    }

    class AuthService {
        -IUserRepository userRepository
        +register(dto: RegisterDto) Promise~AuthResponseDto~
        +login(dto: LoginDto) Promise~AuthResponseDto~
        +validateUser(userId: string) Promise~User~
    }

    class PetsService {
        -IPetRepository petRepository
        -SharingService sharingService
        +findAllForUser(userId: string, query: PaginationQueryDto) Promise~PaginatedPetsDto~
        +findOneAuthorized(petId: string, userId: string) Promise~PetResponseDto~
        +create(dto: CreatePetDto, ownerId: string) Promise~PetResponseDto~
        +update(petId: string, dto: UpdatePetDto, actorId: string) Promise~PetResponseDto~
        +remove(petId: string, actorId: string) Promise~void~
    }

    class SharingService {
        -ISharingRepository sharingRepository
        -IPetRepository petRepository
        +grantOrUpdateShare(petId: string, ownerId: string, dto: SharePetDto) Promise~ShareResponseDto~
        +revokeShare(petId: string, shareId: string, ownerId: string) Promise~void~
        +listSharesForPet(petId: string, ownerId: string) Promise~ShareResponseDto[]~
        +listSharedPetsForGuest(guestUserId: string, query: PaginationQueryDto) Promise~PaginatedSharedPetsDto~
        +assertPermission(petId: string, userId: string, requiredPermission: PermisoAccion) Promise~void~
        +getAuthorizedDeviceIds(userId: string, petId?: string) Promise~string[]~
    }

    class DevicesService {
        -IPetRepository petRepository
        -SharingService sharingService
        -OvenbirdService ovenbirdService
        +createPairingCode(userId: string) Promise~PairingCodeResponseDto~
        +listAvailableDevices(userId: string) Promise~DeviceDto[]~
        +linkDevice(petId: string, dto: LinkDeviceDto, actorId: string) Promise~PetResponseDto~
        +unlinkDevice(petId: string, actorId: string) Promise~void~
        +issueEmbedToken(userId: string, petId?: string) Promise~EmbedTokenResponseDto~
    }

    class OvenbirdService {
        -OvenbirdClient sdkClient
        +createPairingCode() Promise~PairingCodeResponseDto~
        +listDevices() Promise~DeviceDto[]~
        +createEmbedToken(deviceIds: string[]) Promise~EmbedTokenResponseDto~
        -mapSdkError(err: unknown) HttpException
    }

    class IUserRepository {
        <<interface>>
        +findById(id: string) Promise~User~
        +findByEmail(email: string) Promise~User~
        +create(user: User) Promise~User~
    }

    class IPetRepository {
        <<interface>>
        +findById(id: string) Promise~Pet~
        +findManyByOwner(ownerId: string, skip: number, take: number) Promise~Pet[]~
        +countByOwner(ownerId: string) Promise~number~
        +create(pet: Pet) Promise~Pet~
        +update(pet: Pet) Promise~Pet~
        +delete(id: string) Promise~void~
    }

    class ISharingRepository {
        <<interface>>
        +findById(shareId: string) Promise~AccesoCompartido~
        +findActiveByPetAndUser(petId: string, userId: string) Promise~AccesoCompartido~
        +findAllByPet(petId: string) Promise~AccesoCompartido[]~
        +findAllByGuest(userId: string, skip: number, take: number) Promise~AccesoCompartido[]~
        +countByGuest(userId: string) Promise~number~
        +save(share: AccesoCompartido) Promise~AccesoCompartido~
        +delete(shareId: string) Promise~void~
    }

    class SharePetDto {
        +string targetUserId
        +RolAcceso role
        +string expiresAt
    }

    class ShareResponseDto {
        +string id
        +string mascotaId
        +string usuarioId
        +RolAcceso rol
        +string otorgadoEn
        +string expiraEn
        +boolean vigente
    }

    AuthModule --> AuthController
    AuthModule --> AuthService
    PetsModule --> PetsController
    PetsModule --> PetsService
    SharingModule --> SharingController
    SharingModule --> SharingService
    DevicesModule --> DevicesController
    DevicesModule --> DevicesService
    OvenbirdModule --> OvenbirdService

    AuthController --> AuthService
    PetsController --> PetsService
    SharingController --> SharingService
    DevicesController --> DevicesService

    AuthService --> IUserRepository
    PetsService --> IPetRepository
    PetsService --> SharingService
    SharingService --> ISharingRepository
    SharingService --> IPetRepository
    DevicesService --> IPetRepository
    DevicesService --> SharingService
    DevicesService --> OvenbirdService
    OvenbirdService --> OvenbirdModule

    SharingController ..> SharePetDto
    SharingController ..> ShareResponseDto
    SharingService ..> SharePetDto
    SharingService ..> ShareResponseDto
```

## 3. Notas de implementación en NestJS
* **Servicios sin estado (*stateless*):** Los servicios registrados como *providers* en los módulos son *singletons* por defecto; el contexto del usuario autenticado llega en cada petición (p. ej., extraído de la solicitud autenticada), nunca guardado en propiedades de instancia.
* **Contratos de repositorio intercambiables:** Las interfaces `IUserRepository`, `IPetRepository` e `ISharingRepository` permiten cambiar el motor de persistencia sin modificar los servicios de negocio, y facilitan pruebas unitarias con Jest inyectando implementaciones simuladas/mocks.
* **Política de roles y expiración en `SharingService`:** Centraliza la evaluación de `OWNER`, `EDITOR` y `VIEWER`, junto con la comprobación de `revocado` y `expiraEn`, reutilizándose desde `PetsService` y `DevicesService` para no duplicar reglas de autorización.