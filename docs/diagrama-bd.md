# Diagrama de la Base de Datos — Cinéverso

![Diagrama Entidad-Relación de Cinéverso](./diagrama-bd.png)

## Diagrama Entidad-Relación (Mermaid)

```mermaid
erDiagram
    usuarios {
        SERIAL id PK
        VARCHAR_100 nombre "NOT NULL"
        VARCHAR_150 correo "UNIQUE, NOT NULL"
        VARCHAR_64 contrasena "NOT NULL (SHA-256)"
        TIMESTAMP creado_en "DEFAULT CURRENT_TIMESTAMP"
    }

    generos {
        SERIAL id PK
        VARCHAR_50 nombre "UNIQUE, NOT NULL"
    }

    peliculas {
        SERIAL id PK
        VARCHAR_150 titulo "NOT NULL"
        VARCHAR_20 tipo "CHECK ('Película', 'Serie')"
        INTEGER genero_id FK "NOT NULL -> generos(id)"
        INTEGER anio "NOT NULL"
        VARCHAR_50 duracion "NOT NULL"
        VARCHAR_255 imagen "NOT NULL"
        TEXT sinopsis "NOT NULL"
    }

    favoritos {
        INTEGER usuario_id PK, FK "-> usuarios(id) ON DELETE CASCADE"
        INTEGER pelicula_id PK, FK "-> peliculas(id) ON DELETE CASCADE"
        TIMESTAMP creado_en "DEFAULT CURRENT_TIMESTAMP"
    }

    compras {
        SERIAL id PK
        INTEGER usuario_id FK "NOT NULL -> usuarios(id) ON DELETE CASCADE"
        INTEGER pelicula_id FK "NULL -> peliculas(id)"
        VARCHAR_20 tipo_compra "CHECK ('individual', 'mensual', 'anual')"
        NUMERIC_10_2 monto "NOT NULL, CHECK (monto > 0)"
        TIMESTAMP fecha_compra "DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP fecha_expiracion "NULL (solo membresías)"
    }

    generos ||--o{ peliculas : "clasifica (1:N)"
    usuarios ||--o{ favoritos : "marca (1:N)"
    peliculas ||--o{ favoritos : "aparece en (1:N)"
    usuarios ||--o{ compras : "realiza (1:N)"
    peliculas ||--o{ compras : "compra individual (0..N)"
```

## Descripción de tablas y relaciones

| Tabla | Descripción | Llave primaria | Llaves foráneas y relaciones |
|---|---|---|---|
| `usuarios` | Almacena las cuentas registradas con contraseña cifrada en SHA-256. | `id` | Se relaciona `1:N` con `favoritos` y `1:N` con `compras`. |
| `generos` | Catálogo de géneros disponibles para filtrar películas y series. | `id` | Se relaciona `1:N` con `peliculas`. |
| `peliculas` | Catálogo de películas y series disponibles en la plataforma. | `id` | `genero_id` referencia `generos(id)` (`N:1`). |
| `favoritos` | Relación muchos a muchos (`N:M`) entre `usuarios` y `peliculas`. | `(usuario_id, pelicula_id)` | `usuario_id` → `usuarios(id)`, `pelicula_id` → `peliculas(id)` (`ON DELETE CASCADE`). |
| `compras` | Registra compras simuladas individuales (`pelicula_id` obligatorio) y membresías mensuales/anuales (`pelicula_id` nulo y `fecha_expiracion` calculada). | `id` | `usuario_id` → `usuarios(id)` (`ON DELETE CASCADE`), `pelicula_id` → `peliculas(id)` (opcional para membresías). |
