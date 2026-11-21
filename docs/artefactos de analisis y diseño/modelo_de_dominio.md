# Modelo de Dominio — Sistema IoT de Seguimiento de Mascotas (Grupo 6)

## 1. Objetivo
Definir las entidades, atributos conceptuales, relaciones y reglas del dominio de seguimiento de mascotas, incorporando la variante **Compartir mascota y roles** del **Grupo 6 (Rodríguez)** y asegurando desacoplamiento respecto a detalles específicos de persistencia o frameworks.

## 2. Diagrama del modelo de dominio (Mermaid)

```mermaid
classDiagram
    class Usuario {
        +string id
        +string email
        +string nombre
        +string passwordHash
        +boolean activo
        +Date creadoEn
    }

    class Mascota {
        +string id
        +string duenoId
        +string nombre
        +string especie
        +string raza
        +Date fechaNacimiento
        +Date creadaEn
        +Date actualizadaEn
    }

    class Dispositivo {
        +string id
        +string externalDeviceId
        +string nombre
        +string productoId
        +string collarLoRaId
        +EstadoConexion estadoConexion
        +number bateriaPct
        +Date ultimaVezVisto
    }

    class AccesoCompartido {
        +string id
        +string mascotaId
        +string usuarioId
        +RolAcceso rol
        +Date otorgadoEn
        +Date expiraEn
        +boolean revocado
        +estaVigente(ahora: Date) boolean
        +tienePermiso(permiso: PermisoAccion, ahora: Date) boolean
    }

    class RolAcceso {
        <<enumeration>>
        OWNER
        EDITOR
        VIEWER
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
* Mantiene un identificador interno inmutable (`id`), su correo/identificador de acceso y el hash de contraseña (`passwordHash`); **nunca** almacena ni expone la contraseña en texto plano.

### 3.2 `Mascota`
* Entidad central del dominio gestionada mediante CRUD.
* Tiene un `duenoId` que identifica a su propietario original.
* Puede tener asociado a lo sumo un `Dispositivo` activo a la vez (o ninguno si aún no se vinculó o ya se desvinculó).

### 3.3 `Dispositivo`
* Representa la unidad/conjunto de seguimiento asociado en Ovenbird IoT Cloud (y su referencia de enlace con el collar).
* Conserva el identificador del dispositivo en la plataforma (`externalDeviceId`), el estado de conexión, nivel de batería y marca temporal de última comunicación (`ultimaVezVisto`).
* La identidad y claves de cada dispositivo son propias y nunca se comparten entre grupos ni se exponen en el frontend.

### 3.4 `AccesoCompartido` (Núcleo de la variante del Grupo 6)
* Modela la relación de compartir una `Mascota` con otro `Usuario` (`usuarioId`) bajo un `RolAcceso` y una vigencia opcional (`expiraEn`).
* **Vigencia temporal:** Si `revocado` es `true`, el acceso no es válido. Si `expiraEn` está definido y `ahora >= expiraEn`, el acceso ha expirado y deja de otorgar permisos de forma automática.
* **Principio de menor privilegio:** Un usuario invitado solo accede a la información y operaciones explícitamente habilitadas por su rol vigente.

### 3.5 `RolAcceso` y `PermisoAccion`
* **`OWNER` (Dueño):** Control total sobre la mascota, su dispositivo vinculado, comandos y gestión de `AccesoCompartido` (otorgar, modificar, revocar).
* **`EDITOR` (p. ej., familiar de confianza):** Puede consultar ubicación/estado de la mascota compartida y, si corresponde, operar comandos básicos habilitados sin poder eliminar la mascota ni administrar roles de otros usuarios.
* **`VIEWER` (p. ej., paseador o invitado de consulta):** Puede consultar la mascota y ver su ubicación/estado en vivo mientras el permiso esté vigente, sin poder modificar datos sensibles, desvincular dispositivos ni administrar permisos.

## 4. Invariantes del dominio
1. Una `Mascota` siempre tiene un único dueño (`duenoId`); no se puede crear un `AccesoCompartido` para el propio dueño como si fuera invitado.
2. Todo acceso de un invitado debe verificarse en el servidor evaluando existencia, no revocación, vigencia temporal (`expiraEn`) y permiso asociado al `RolAcceso`.
3. Un `Dispositivo` solo puede estar vinculado a una `Mascota` a la vez dentro del *tenant* del grupo.