# Modelo de Dominio — Sistema IoT de Seguimiento de Mascotas (Grupo 6)

## 1. Objetivo
Definir las entidades, atributos conceptuales, relaciones y reglas del dominio de seguimiento de mascotas, incorporando la variante **Compartir mascota y roles** (`sharing-roles`) del **Grupo 6 (Rodríguez)**, alineado con la consigna y con el contrato interoperable vigente en [ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md](../interfaces/ESPECIFICACION_INTEROPERABILIDAD_COMPLETA.md).

## 2. Diagrama del modelo de dominio (Mermaid)

```mermaid
classDiagram
    class Usuario {
        +string id
        +string email
        +string name
        +string phone
        +string passwordHash
        +boolean activo
        +Date creadoEn
    }

    class Mascota {
        +string id
        +string duenoId
        +string name
        +string species
        +string breed
        +Date birthDate
        +string photoUrl
        +string deviceId
        +Date createdAt
        +Date updatedAt
    }

    class Dispositivo {
        +string deviceId
        +string name
        +string productId
        +number collarDevId
        +boolean online
        +number batteryPct
        +Date lastSeenAt
    }

    class CodigoEmparejamiento {
        +string id
        +string userId
        +string code
        +string label
        +Date createdAt
        +Date expiresAt
        +estaVigente(ahora: Date) boolean
    }

    class AccesoCompartido {
        +string id
        +string mascotaId
        +string usuarioId
        +RolAcceso role
        +Date otorgadoEn
        +Date expiresAt
        +boolean revocado
        +estaVigente(ahora: Date) boolean
        +tienePermiso(permiso: PermisoAccion, ahora: Date) boolean
    }

    class RolAcceso {
        <<enumeration>>
        owner
        caregiver
        viewer
    }

    class PermisoAccion {
        <<enumeration>>
        VER_MASCOTA
        VER_UBICACION
        ENVIAR_COMANDO
        EDITAR_MASCOTA
        ELIMINAR_MASCOTA
        GESTIONAR_DISPOSITIVO
        COMPARTIR_MASCOTA
    }

    class Ubicacion {
        +number latitud
        +number longitud
        +Date registradaEn
    }

    Usuario "1" --> "0..*" Mascota : posee como dueño
    Usuario "1" --> "0..*" CodigoEmparejamiento : genera
    Mascota "0..1" --> "0..1" Dispositivo : tiene vinculado
    Mascota "1" --> "0..*" AccesoCompartido : se comparte mediante
    Usuario "1" --> "0..*" AccesoCompartido : recibe acceso
    AccesoCompartido --> RolAcceso : asigna
    RolAcceso --> PermisoAccion : habilita
    Dispositivo "1" --> "0..1" Ubicacion : reporta última
```

## 3. Entidades, enumeraciones y reglas del dominio

### 3.1 `Usuario`
* Representa una cuenta registrada en el sistema (dueño o usuario invitado).
* Mantiene un identificador interno inmutable (`id: string`), correo único de acceso (`email`), nombre visible (`name`), teléfono opcional (`phone?: string | null`) y hash de contraseña (`passwordHash`); **nunca** almacena ni expone la contraseña en texto plano.

### 3.2 `Mascota`
* Entidad central del dominio gestionada mediante CRUD (`/api/v1/pets`).
* Tiene un `duenoId` que identifica a su propietario original, campos base interoperables (`id`, `name`, `species` ∈ `dog | cat | other`, `breed?`, `birthDate?`, `photoUrl?`, `deviceId: string | null`, `createdAt`, `updatedAt`).
* Puede tener asociado a lo sumo un `Dispositivo` activo a la vez (`deviceId`), o `null` si aún no se vinculó o ya se desvinculó.
* Al eliminar una mascota que posee un dispositivo vinculado, el vínculo se libera automáticamente (`petId = null`) antes de confirmar la baja.

### 3.3 `Dispositivo`
* Representa la unidad/conjunto de seguimiento registrado en Ovenbird IoT Cloud bajo el producto `ob.lora.unit` (y su enlace configurado con el collar mediante `DEV_ID` de 16 bits `(0x06 << 8) | numero_collar`).
* Expone el contrato base `deviceId`, `name`, `productId`, `online`, `lastSeenAt` (ISO 8601 UTC o `null`) y `petId` (`null` si está libre).
* La identidad y credenciales hacia Ovenbird Cloud son propias de cada unidad y del *tenant* del Grupo 6; nunca se comparten entre grupos ni se exponen en el frontend.

### 3.4 `CodigoEmparejamiento`
* Registra cada código generado por un usuario vía `POST /api/v1/pairing-codes` (`ob.pairing.createCode`) junto con `userId`, `label?`, `createdAt` y `expiresAt` (ventana de 10 minutos).
* Permite cumplir la regla de aislamiento de `GET /api/v1/devices`: el backend únicamente muestra al usuario los dispositivos ya vinculados a sus mascotas más los dispositivos libres aparecidos dentro de la vigencia de 10 minutos de uno de sus códigos de emparejamiento, evitando exponer dispositivos de otros usuarios del mismo *tenant*.

### 3.5 `AccesoCompartido` (Núcleo de la variante `sharing-roles` del Grupo 6)
* Modela la relación de compartir una `Mascota` con otro `Usuario` (`usuarioId`) bajo un `RolAcceso` (`caregiver` o `viewer`) y una vigencia opcional (`expiresAt`).
* **Vigencia temporal (requisito de consigna):** Si `revocado` es `true`, el acceso no es válido. Si `expiresAt` está definido y `ahora >= expiresAt`, el acceso expira y deja de otorgar permisos de forma automática.
* **Principio de menor privilegio:** Un usuario invitado solo accede a la información y operaciones explícitamente habilitadas por su rol vigente.

### 3.6 `RolAcceso` y `PermisoAccion`
* **`owner` (Dueño):** Control total sobre la mascota (`VER_MASCOTA`, `VER_UBICACION`, `ENVIAR_COMANDO`, `EDITAR_MASCOTA`, `ELIMINAR_MASCOTA`, `GESTIONAR_DISPOSITIVO`, `COMPARTIR_MASCOTA`).
* **`caregiver` (Familiar de confianza / Cuidador):** Puede consultar la mascota (`VER_MASCOTA`), visualizar ubicación y estado en vivo (`VER_UBICACION`) y enviar comandos habilitados al collar (`ENVIAR_COMANDO`: `find_me`, `report_interval_s`) mientras el permiso esté vigente; no puede editar ni eliminar la mascota, vincular/desvincular dispositivos ni administrar accesos compartidos.
* **`viewer` (Paseador / Invitado de solo lectura):** Puede consultar la mascota (`VER_MASCOTA`) y ver su ubicación y estado en vivo (`VER_UBICACION`) mientras el permiso esté vigente, sin poder enviar comandos, modificar datos, desvincular dispositivos ni gestionar permisos.

## 4. Invariantes del dominio
1. Una `Mascota` siempre tiene un único dueño (`duenoId`); no se puede crear un `AccesoCompartido` para el propio dueño ni otorgar el rol `owner` a un invitado.
2. Todo acceso debe verificarse en el servidor evaluando existencia, titularidad o `AccesoCompartido` vigente (`!revocado` y `expiresAt == null || expiresAt > ahora`) y el permiso asociado al `RolAcceso`.
3. Ante un `petId` inexistente o sin acceso vigente para el usuario autenticado, las rutas comunes responden `404 PET_NOT_FOUND` (formato RFC 9457) para evitar enumeración; el código `403` se reserva para intentos de acción fuera de rol de un usuario que sí posee acceso vigente, o para `deviceIds` ajenos en `POST /api/v1/embed-token`.
4. Un `Dispositivo` solo puede estar vinculado a una `Mascota` a la vez dentro del *tenant* del grupo (`409 DEVICE_ALREADY_LINKED`), y una mascota solo puede tener un dispositivo vinculado por vez (`409 PET_ALREADY_HAS_DEVICE`).
5. Toda `Ubicacion` válida del dominio debe tener `latitud` dentro de `[-90°, 90°]`, `longitud` dentro de `[-180°, 180°]` y no ser `(0°, 0°)` (*Null Island*). En la codificación binaria de transporte LoRa/`RadioSim` v1 (`LAT/LON` como `i32` de grados × `10⁶`), esto equivale a `LAT ∈ [-90000000, 90000000]` y `LON ∈ [-180000000, 180000000]` con `FIX ∈ {1 (2D), 2 (3D)}`; con `FIX = 0 (none)` ambos campos viajan en `0` sin publicar ubicación, y `FIX = 3` (reservado) o valores fuera de regla se descartan.
