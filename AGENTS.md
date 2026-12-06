# AGENTS.md

## 1. Explorador de películas y series 

Aplicación web full stack para explorar un catálogo de películas y series, buscar por título, filtrar por tipo o género, consultar el detalle de cada una y marcar títulos como favoritos. Los usuarios pueden registrarse, iniciar sesión, hacer compras simuladas (individuales o por membresía mensual o anual) y consultar su historial.

## 2. Reglas

**Realiza solo lo solicitado por el usuario para ir construyendo paso a paso y no cometer faltas de ortografía**

- El frontend ya está terminado (Parte I). Conserva su interfaz y funcionalidades; solo se cambia lo necesario para conectarlo al backend.
- Las compras son simuladas: no se procesan pagos reales.
- Valida los datos en el servidor y usa siempre consultas SQL parametrizadas (`$1`, `$2`).
- El id del usuario sale de la sesión (`req.session.usuarioId`), nunca de lo que envía el navegador.
- Los componentes hijos no hacen `fetch()`: solo reciben props y emiten eventos.

## 3. Tecnologías

- **Frontend:** Vue.js 3 con HTML, CSS y JavaScript (solo esto, sin TypeScript). Se comunica con el backend mediante `fetch()`.
- **Backend:** Node.js y Express, con módulos ES (`"type": "module"`).
- **Base de datos:** PostgreSQL (con el paquete `pg`). No se permite SQLite.
- **Sesiones:** `express-session`. El navegador guarda solo el id de sesión en una cookie.
- **Contraseñas:** hash SHA-256 con el módulo `crypto` de Node (no se instala nada).
- **Variables de entorno y recarga:** `node --env-file=.env` y `node --watch` (sin `dotenv` ni `nodemon`).

## 4. Estructura del proyecto

```
movie-explorer-full/
├── .git/                       
├── README.md
├── database.md                 ← donde se coloca el codigo sql que se requiere,para la elaboración de la base de datos. Asi como el codigo sql para insertar los datos
├── frontend/
│   ├── .vscode/                ← configuración del editor
│   ├── node_modules/           ← no modificar, no se sube a Git
│   ├── index.html              ← única página HTML; tiene el <div id="app"> y carga main.js
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js          ← incluye el proxy: /api → http://localhost:3000
│   ├── jsconfig.json           ← alias @ → src para el editor
│   ├── .gitignore
│   ├── public/
│   │   └── posters/            ← pósters (ruta: /posters/coco.jpg)
│   └── src/
│       ├── main.js
│       ├── App.vue             ← componente raíz: guarda el estado, hace los fetch y arma la página
│       ├── assets/
│       │   └── main.css        ← estilos globales
│       ├── data/               ← se elimina cuando todo lea de la API
│       └── components/
│           ├── AppHeader.vue         ← título, botones Catálogo / Favoritos y Entrar / Salir
│           ├── BarraBusqueda.vue
│           ├── FiltrosTipo.vue       ← Todas / Películas / Series
│           ├── FiltroGenero.vue      ← nuevo
│           ├── ListaPeliculas.vue    ← catálogo y favoritos
│           ├── TarjetaPelicula.vue
│           ├── DetallePelicula.vue   ← incluye el botón Comprar
│           ├── FormRegistro.vue      ← nuevo
│           ├── FormLogin.vue         ← nuevo
│           ├── HistorialCompras.vue  ← nuevo; carga sus propios datos
│           └── AppFooter.vue
└── backend/
    ├── node_modules/           ← no se sube a Git
    ├── .env                    ← no se sube a Git
    ├── .gitignore              ← node_modules y .env
    ├── package.json            ← con "type": "module"
    └── src/
        ├── index.js            ← crea el servidor, la sesión y conecta las rutas
        ├── config/
        │   └── db.js           ← conexión a PostgreSQL
        ├── routes/             ← solo los endpoints (auth, peliculas, generos, compras, favoritos)
        ├── controllers/        ← lógica, consultas SQL y códigos de estado (authCtrll.js, peliculasCtrll.js, generosCtrll.js, comprasCtrll.js, favoritosCtrll.js)
        └── middleware/
            ├── verificarSesion.js   ← 401 si no hay sesión
            └── manejarErrores.js    ← 404 y 500
```

**Nota:** variables del `.env`: 
`PORT`,  (Puerto del servidor)
`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` (Configuración de la BD)
y `SESSION_SECRET`(Para sesiones)

**Nota:** flujo de una petición: `fetch()` en Vue → proxy de Vite → `index.js` (`express.json()` y `session()`) → ruta → `verificarSesion` (solo rutas protegidas) → controlador → PostgreSQL → `res.json()`.

**Nota:** el estado (`busqueda`, `tipoFiltro`, `generoFiltro`, `vista`, `seleccionada`, `favoritos` y `usuario`) vive en `App.vue`. Los datos bajan con **props** y los eventos suben con **emit**.

## 5. Rutas del backend

| Método | Ruta | Protegida |
|---|---|---|
| POST | `/api/auth/registro`, `/api/auth/login`, `/api/auth/logout` | No |
| GET | `/api/auth/me` | No (responde 401 si no hay sesión) |
| GET | `/api/peliculas?buscar=&tipo=&genero=`, `/api/peliculas/:id`, `/api/generos` | No |
| GET, POST | `/api/compras` | Sí |
| GET | `/api/favoritos` | Sí |
| POST, DELETE | `/api/favoritos/:peliculaId` | Sí |

Códigos de estado: 200 (correcto), 201 (creado), 400 (datos inválidos), 401 (sin sesión o credenciales incorrectas), 404 (no existe), 409 (ya existe) y 500 (error interno, con mensaje genérico).

## 6. Ventajas del framework

Usa las ventajas que te da Vue, siempre buscando que el código sea sencillo y entendible, no complejo:

- **Componentes**: cada pieza de la interfaz va en su propio archivo `.vue`, dividido en tres bloques:

```vue
<script setup>
</script>

<template>
</template>

<style scoped>
</style>
```

- **Reactividad con `ref()`**: para los datos que cambian y deben reflejarse en pantalla.
- **Props y emit**: para comunicar los componentes.
- **Carga de datos con `fetch()`**: `App.vue` tiene una función `cargarPeliculas()` que pide las películas al backend con los parámetros `buscar`, `tipo` y `genero`. Se llama una vez al iniciar y cada vez que cambian la búsqueda o un filtro, desde la función que recibe el evento del componente hijo. No uses `onMounted` ni `watch`.

## 6. Estilo del proyecto

Continúa utilizando el estilo que ya se encuentra en el proyecto.