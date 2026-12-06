import express from 'express'
import session from 'express-session'
import authRoutes from './routes/auth.js'
import peliculasRoutes from './routes/peliculas.js'
import generosRoutes from './routes/generos.js'
import favoritosRoutes from './routes/favoritos.js'
import comprasRoutes from './routes/compras.js'
import { rutaNoEncontrada, manejarErrores } from './middleware/manejarErrores.js'

const app = express()
const puerto = process.env.PORT || 3000

app.use(express.json())

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'secreto-desarrollo',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7
    }
  })
)

app.use('/api/auth', authRoutes)
app.use('/api/peliculas', peliculasRoutes)
app.use('/api/generos', generosRoutes)
app.use('/api/favoritos', favoritosRoutes)
app.use('/api/compras', comprasRoutes)

app.use(rutaNoEncontrada)
app.use(manejarErrores)

app.listen(puerto, () => {
  console.log(`Servidor escuchando en http://localhost:${puerto}`)
})
