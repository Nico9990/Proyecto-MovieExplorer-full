# Guía de instalación, configuración y ejecución — Cinéverso

Documentación técnica para instalar dependencias, configurar la base de datos PostgreSQL, definir las variables de entorno y ejecutar el proyecto **Cinéverso** en un entorno local de desarrollo.

---

## 1. Requisitos previos

Antes de comenzar, asegúrate de contar con las siguientes herramientas instaladas:

| Herramienta | Versión recomendada | Notas |
|---|---|---|
| **Node.js** | `v22.18+` o `v24.12+` | Necesario para ejecutar el backend con soporte nativo de `--env-file` y `--watch`, y compatible con Vite 8 en el frontend. |
| **npm** | Incluido con Node.js | Gestor de paquetes utilizado para instalar dependencias de `backend/` y `frontend/`. |
| **PostgreSQL** | `v15` o superior | Motor de base de datos relacional (puede administrarse mediante `psql` o **pgAdmin**). |

Puedes comprobar las versiones instaladas desde tu terminal con:

```bash
node -v
npm -v
psql --version
```

---

## 2. Instalación de dependencias

Desde la raíz del repositorio (`Proyecto-MovieExplorer-full/`), instala las dependencias de ambos proyectos en carpetas separadas:

### 2.1. Dependencias del backend (`backend/`)

```bash
cd backend
npm install
```

Instala `express`, `express-session` y `pg` (el backend utiliza módulos ES y variables de entorno nativas de Node.js, por lo que no requiere `dotenv` ni `nodemon`).

### 2.2. Dependencias del frontend (`frontend/`)

Abre otra terminal (o regresa a la raíz del proyecto) y ejecuta:

```bash
cd frontend
npm install
```

Instala `vue` y las herramientas de desarrollo de Vite (`vite`, `@vitejs/plugin-vue`).

---

## 3. Configuración de PostgreSQL y ejecución del script SQL

### 3.1. Crear la base de datos

Inicia el servicio de PostgreSQL y crea la base de datos llamada `movie`.

**Opción A — Desde la terminal (`psql`):**

```bash
psql -U postgres -c "CREATE DATABASE movie;"
```

*(Ingresa la contraseña de tu usuario `postgres` cuando se solicite.)*

**Opción B — Desde pgAdmin:**

1. Abre **pgAdmin** y conéctate a tu servidor PostgreSQL local.
2. Haz clic derecho sobre **Databases** → **Create** → **Database...**
3. En el campo **Database**, escribe `movie` y guarda los cambios.

### 3.2. Ejecutar el script SQL de tablas y datos iniciales

El proyecto incluye el script completo en [`database.sql`](../database.sql) (también documentado por bloques en [`database.md`](../database.md)).

**Opción A — Desde la terminal (`psql`), situado en la raíz del proyecto:**

```bash
psql -U postgres -d movie -f database.sql
```

**Opción B — Desde pgAdmin:**

1. Selecciona la base de datos `movie` y abre **Query Tool**.
2. Abre o pega el contenido completo de [`database.sql`](../database.sql).
3. Ejecuta el script completo (**Execute / F5**).

### 3.3. Verificar las tablas creadas

Confirma que se crearon las 5 tablas y se insertaron los datos iniciales (8 géneros y 20 películas/series):

```bash
psql -U postgres -d movie -c "\dt"
psql -U postgres -d movie -c "SELECT COUNT(*) AS total_generos FROM generos; SELECT COUNT(*) AS total_peliculas FROM peliculas;"
```

Tablas del esquema (ver también [`docs/diagrama-bd.md`](./diagrama-bd.md)):

- `usuarios`: cuentas registradas (contraseña almacenada como hash SHA-256).
- `generos`: catálogo de géneros disponibles.
- `peliculas`: catálogo de películas y series (`genero_id` referencia a `generos.id`).
- `favoritos`: relación `N:M` entre `usuarios` y `peliculas`.
- `compras`: historial de compras simuladas individuales (`pelicula_id` obligatorio y `fecha_expiracion` nula) y membresías (`mensual` / `anual`, con `pelicula_id` nulo y `fecha_expiracion` obligatoria).

---

## 4. Configuración del archivo `.env`

El backend carga sus variables de entorno desde el archivo `backend/.env` mediante el comando `node --env-file=.env`.

1. Dentro de la carpeta `backend/`, crea un archivo llamado `.env`.
2. Copia la siguiente plantilla y reemplaza los valores según tu instalación de PostgreSQL:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=movie
DB_USER=postgres
DB_PASSWORD=tu_contrasena_postgres
SESSION_SECRET=cine2026_secreto_seguro
```

### Descripción de variables

| Variable | Valor por defecto / ejemplo | Descripción |
|---|---|---|
| `PORT` | `3000` | Puerto donde escuchará el servidor Express. |
| `DB_HOST` | `localhost` | Dirección del servidor PostgreSQL. |
| `DB_PORT` | `5432` | Puerto de PostgreSQL. |
| `DB_NAME` | `movie` | Nombre de la base de datos creada en el paso anterior. |
| `DB_USER` | `postgres` | Usuario de PostgreSQL con permisos sobre la base de datos. |
| `DB_PASSWORD` | `tu_contrasena_postgres` | Contraseña del usuario de PostgreSQL. |
| `SESSION_SECRET` | `cine2026_secreto_seguro` | Clave secreta para firmar la cookie de sesión de `express-session`. |

> **Importante:** El archivo `backend/.env` está excluido en `backend/.gitignore` para evitar subir credenciales al repositorio.

---

## 5. Arranque de Backend y Frontend

Para ejecutar la aplicación completa en desarrollo necesitas **dos terminales** abiertas simultáneamente:

### 5.1. Arrancar el Backend

En la primera terminal, dentro de `backend/`:

```bash
cd backend
npm run dev
```

Este comando ejecuta `node --env-file=.env --watch src/index.js`. Si la configuración es correcta, verás en consola:

```text
Servidor escuchando en http://localhost:3000
```

### 5.2. Arrancar el Frontend

En la segunda terminal, dentro de `frontend/`:

```bash
cd frontend
npm run dev
```

Vite levantará la interfaz web (normalmente en `http://localhost:5173`) y redirigirá automáticamente todas las peticiones `/api/*` hacia `http://localhost:3000` gracias al proxy configurado en [`frontend/vite.config.js`](../frontend/vite.config.js).

Abre `http://localhost:5173` en tu navegador para utilizar la aplicación.

*(Opcional) Para generar la compilación de producción del frontend:*

```bash
cd frontend
npm run build
```

---

## 6. Principales rutas HTTP y seguridad de sesión

| Método | Ruta | Autenticación | Descripción |
|---|---|---|---|
| `POST` | `/api/auth/registro` | Pública | Registra un nuevo usuario, cifra la contraseña con SHA-256 e inicia sesión. |
| `POST` | `/api/auth/login` | Pública | Valida correo y contraseña, creando la sesión con cookie `HttpOnly`. |
| `POST` | `/api/auth/logout` | Pública | Destruye la sesión actual y elimina la cookie `connect.sid`. |
| `GET` | `/api/auth/me` | Sesión activa | Devuelve el usuario autenticado o responde `401` si no existe sesión. |
| `GET` | `/api/peliculas` | Pública | Lista el catálogo con filtros opcionales (`?buscar=`, `tipo=`, `genero=`). |
| `GET` | `/api/peliculas/:id` | Pública | Devuelve el detalle de una película o serie específica. |
| `GET` | `/api/generos` | Pública | Lista los géneros ordenados alfabéticamente. |
| `GET` | `/api/favoritos` | Protegida (`401`) | Obtiene los títulos favoritos del usuario en sesión. |
| `POST` | `/api/favoritos/:peliculaId` | Protegida (`401`) | Agrega un título a los favoritos del usuario en sesión. |
| `DELETE` | `/api/favoritos/:peliculaId` | Protegida (`401`) | Quita un título de los favoritos del usuario en sesión. |
| `GET` | `/api/compras` | Protegida (`401`) | Devuelve el historial de compras y membresías del usuario en sesión. |
| `GET` | `/api/compras/historial` | Protegida (`401`) | Alias de historial de compras con `LEFT JOIN` a `peliculas` y estado de suscripción. |
| `POST` | `/api/compras` | Protegida (`401`) | Registra una compra simulada (`individual`, `mensual` o `anual`). |

### Medidas de seguridad aplicadas

- **Sesiones mediante cookies (`express-session`):** el navegador únicamente almacena la cookie `connect.sid` (`httpOnly: true`, `sameSite: 'lax'`, duración de 7 días).
- **Aislamiento por usuario:** el middleware `verificarSesion` protege `/api/favoritos` y `/api/compras`, obteniendo siempre `req.session.usuarioId` en el servidor y filtrando con consultas SQL parametrizadas (`$1`, `$2`, ...).
- **Contraseñas cifradas:** se almacenan con hash SHA-256 mediante el módulo nativo `node:crypto`.
