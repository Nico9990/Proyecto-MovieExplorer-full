# Cinéverso — Explorador de Películas y Series

Aplicación web full stack para explorar un catálogo de películas y series, buscar por título, filtrar por tipo o género, consultar detalles, administrar favoritos, registrar usuarios, iniciar sesión, realizar compras simuladas (individuales o por membresía mensual/anual) y consultar el historial de compras.

---

## 1. Requisitos previos

- **Node.js** (`v22.18+` o `v24.12+`, con soporte nativo para `--env-file` y `--watch`)
- **PostgreSQL** (`v15` o superior)
- **npm** (incluido con Node.js)

> Para una guía detallada paso a paso (incluyendo pasos para `psql`, pgAdmin y verificación de tablas), consulta [`docs/instalacion-y-ejecucion.md`](./docs/instalacion-y-ejecucion.md).

---

## 2. Configuración de la base de datos (PostgreSQL)

1. Inicia tu servidor PostgreSQL y crea la base de datos `movie`:

```sql
CREATE DATABASE movie;
```

2. Conéctate a la base de datos `movie` y ejecuta el script completo de creación de tablas y datos iniciales incluido en [`database.sql`](./database.sql) (también documentado por secciones en [`database.md`](./database.md)):

```bash
psql -U postgres -d movie -f database.sql
```

### Tablas creadas

- `usuarios`: cuentas registradas (con contraseña hasheada con SHA-256).
- `generos`: catálogo de géneros.
- `peliculas`: catálogo de películas y series (`genero_id` → `generos.id`).
- `favoritos`: relación `N:M` entre `usuarios` y `peliculas`.
- `compras`: compras simuladas individuales (`pelicula_id` obligatorio) o membresías (`mensual` / `anual` con `fecha_expiracion`).

El diagrama Entidad-Relación se encuentra en [`docs/diagrama-bd.png`](./docs/diagrama-bd.png) y [`docs/diagrama-bd.md`](./docs/diagrama-bd.md).

---

## 3. Instalación de dependencias, archivo `.env` y ejecución

### 3.1. Backend (`backend/`)

1. Instala las dependencias:

```bash
cd backend
npm install
```

2. Crea el archivo `backend/.env` con tus credenciales de PostgreSQL y el secreto de sesión:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=movie
DB_USER=postgres
DB_PASSWORD=tu_password
SESSION_SECRET=cine2026
```

3. Inicia el servidor en modo desarrollo:

```bash
npm run dev
```

El backend quedará escuchando en `http://localhost:3000`.

### 3.2. Frontend (`frontend/`)

1. En otra terminal, instala las dependencias y ejecuta Vite:

```bash
cd frontend
npm install
npm run dev
```

Vite incluye un proxy (`/api` → `http://localhost:3000`) configurado en [`frontend/vite.config.js`](./frontend/vite.config.js). Abre la URL mostrada por Vite en el navegador (por defecto `http://localhost:5173`).

---

## 4. Principales rutas HTTP

| Método | Ruta | Autenticación | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/registro` | Pública | Registra un usuario nuevo (`nombre`, `correo`, `contrasena`), cifra la contraseña con SHA-256 e inicia sesión. |
| `POST` | `/api/auth/login` | Pública | Verifica credenciales (`correo`, `contrasena`) y crea la sesión con cookie `HttpOnly`. |
| `POST` | `/api/auth/logout` | Pública | Destruye la sesión actual y limpia la cookie `connect.sid`. |
| `GET` | `/api/auth/me` | Sesión activa | Devuelve los datos del usuario autenticado o `401` si no hay sesión. |
| `GET` | `/api/peliculas` | Pública | Lista películas y series. Admite filtros por query params: `?buscar=`, `tipo=`, `genero=`. |
| `GET` | `/api/peliculas/:id` | Pública | Obtiene el detalle de una película o serie por su `id`. |
| `GET` | `/api/generos` | Pública | Lista todos los géneros ordenados alfabéticamente. |
| `GET` | `/api/favoritos` | Protegida (`401`) | Lista las películas y series favoritas del usuario autenticado. |
| `POST` | `/api/favoritos/:peliculaId` | Protegida (`401`) | Agrega un título a los favoritos del usuario autenticado. |
| `DELETE` | `/api/favoritos/:peliculaId` | Protegida (`401`) | Elimina un título de los favoritos del usuario autenticado. |
| `GET` | `/api/compras` | Protegida (`401`) | Devuelve el historial de compras simuladas y membresías del usuario autenticado. |
| `GET` | `/api/compras/historial` | Protegida (`401`) | Alias del historial de compras con detalle de títulos (`LEFT JOIN`) y estado de suscripción activa. |
| `POST` | `/api/compras` | Protegida (`401`) | Registra una compra simulada (`tipoCompra`: `'individual'`, `'mensual'` o `'anual'`; y `peliculaId` para compras individuales). |

---

## 5. Validaciones y seguridad

- **Consultas SQL parametrizadas:** todas las consultas a PostgreSQL utilizan marcadores (`$1`, `$2`, ...) mediante `pg` para evitar inyección SQL.
- **Protección de contraseñas:** las contraseñas se almacenan como hash SHA-256 (`node:crypto`) y nunca se devuelven en las respuestas HTTP.
- **Aislamiento por sesión:** las rutas privadas (`/api/favoritos`, `/api/compras`, `/api/compras/historial`) pasan por el middleware `verificarSesion`, tomando siempre el usuario desde `req.session.usuarioId` en lugar de confiar en datos enviados por el cliente.
- **Precios calculados en el servidor:** en `POST /api/compras`, los montos (`Película: $49`, `Serie: $79`, `Mensual: $99`, `Anual: $999`) y las fechas de expiración (`+1 month` / `+1 year`) se calculan exclusivamente en el backend.
