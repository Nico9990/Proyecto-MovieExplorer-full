import { Router } from 'express'
import { verificarSesion } from '../middleware/verificarSesion.js'
import {
  listarFavoritos,
  agregarFavorito,
  eliminarFavorito
} from '../controllers/favoritosCtrll.js'

const router = Router()

router.use(verificarSesion)

router.get('/', listarFavoritos)
router.post('/:peliculaId', agregarFavorito)
router.delete('/:peliculaId', eliminarFavorito)

export default router
