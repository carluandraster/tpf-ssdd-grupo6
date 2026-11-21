# Diagrama de Secuencia — Diseño Interno del Backend NestJS (Compartir Mascota y Roles)

## 1. Propósito
Detallar la interacción interna entre los componentes del backend NestJS (**Guard/Middleware de Autenticación**, **Pipe/DTO**, **Controller**, **Service de Autorización/Compartición**, **Repository** y **Cliente/Servicio de Ovenbird**) al procesar una operación protegida por rol y vigencia temporal en la variante del **Grupo 6**.

## 2. Secuencia interna: Invitado solicita Token de Embebido para una Mascota Compartida

```mermaid
sequenceDiagram
    autonumber
    participant Client as Cliente HTTP (Next.js)
    participant Auth as AuthGuard / AuthContext
    participant Pipe as ValidationPipe & DTO
    participant Ctrl as DevicesController
    participant ShareSvc as SharingService
    participant ShareRepo as SharingRepository
    participant PetRepo as PetRepository
    participant ObSvc as OvenbirdService
    participant ObSDK as @ovenbird/node

    Client->>Auth: POST /embed-token { petId } + Credencial Auth
    Auth->>Auth: Verifica identidad y adjunta currentUser
    Auth->>Pipe: Pasa request al handler
    Pipe->>Pipe: Valida estructura de EmbedTokenRequestDTO
    Pipe->>Ctrl: createEmbedToken(dto, currentUser)

    Ctrl->>ShareSvc: resolveAuthorizedDevices(currentUser.id, dto.petId)
    ShareSvc->>PetRepo: findById(petId)
    PetRepo-->>ShareSvc: Mascota (o null)

    alt Mascota no existe
        ShareSvc-->>Ctrl: lanza NotFoundException (404)
        Ctrl-->>Client: 404 Not Found (formato error coherente)
    else Mascota existe
        alt currentUser.id == mascota.duenoId
            ShareSvc->>ShareSvc: Autorizado como OWNER
        else Usuario no es dueño
            ShareSvc->>ShareRepo: findActiveShare(petId, currentUser.id)
            ShareRepo-->>ShareSvc: AccesoCompartido (o null)
            alt Sin acceso o revocado o expiraEn <= ahora
                ShareSvc-->>Ctrl: lanza ForbiddenException (403)
                Ctrl-->>Client: 403 Forbidden
            else Acceso vigente con rol VIEWER o EDITOR
                ShareSvc->>ShareSvc: Verifica que el rol habilite VER_UBICACION
            end
        end

        ShareSvc-->>Ctrl: Lista de dispositivos autorizados
        Ctrl->>ObSvc: createEmbedTokenForDevices(devicesIds)
        ObSvc->>ObSDK: ob.embed.createToken(...)
        ObSDK-->>ObSvc: { token, expiresAt }
        ObSvc-->>Ctrl: EmbedTokenDto
        Ctrl-->>Client: 200 OK { token, expiresAt }
    end
```

## 3. Secuencia interna: Dueño otorga o actualiza un Acceso Compartido

```mermaid
sequenceDiagram
    autonumber
    participant Client as Cliente HTTP (Next.js)
    participant Auth as AuthGuard
    participant Pipe as ValidationPipe & DTO
    participant Ctrl as SharingController
    participant ShareSvc as SharingService
    participant PetRepo as PetRepository
    participant ShareRepo as SharingRepository

    Client->>Auth: PUT /pets/:petId/shares + Credencial Auth
    Auth->>Pipe: Valida SharePetDTO { targetUserId, role, expiresAt }
    Pipe->>Ctrl: upsertShare(petId, dto, currentUser)
    Ctrl->>ShareSvc: sharePet(petId, currentUser.id, dto)
    ShareSvc->>PetRepo: findById(petId)
    PetRepo-->>ShareSvc: Mascota

    alt No existe mascota
        ShareSvc-->>Ctrl: NotFoundException (404)
    else currentUser.id != mascota.duenoId
        ShareSvc-->>Ctrl: ForbiddenException (403)
    else Es dueño y datos válidos
        ShareSvc->>ShareSvc: Valida rol y vigencia temporal (expiresAt > ahora si aplica)
        ShareSvc->>ShareRepo: saveShare({ mascotaId, usuarioId: dto.targetUserId, rol: dto.role, expiraEn: dto.expiresAt, revocado: false })
        ShareRepo-->>ShareSvc: AccesoCompartido persistido
        ShareSvc-->>Ctrl: ShareResponseDto
        Ctrl-->>Client: 200 OK ShareResponseDto
    end
```

## 4. Puntos clave de diseño en el backend
* **Controles thin en `Controller`:** Extraen parámetros/DTOs, delegan en los servicios y devuelven respuestas o excepciones HTTP estándar sin lógica de negocio pesada.
* **Autorización centralizada en `Service`:** Evalúa titularidad, rol y expiración temporal (`expiresAt`) en cada petición, garantizando que un permiso vencido o revocado deje de funcionar de inmediato.
* **Traducción consistente de errores:** Tanto las reglas de dominio como los errores de `@ovenbird/node` se traducen a códigos HTTP claros sin filtrar detalles internos ni secretos.