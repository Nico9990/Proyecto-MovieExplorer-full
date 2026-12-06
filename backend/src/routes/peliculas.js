import { Router } from 'express'
import {
  listarPeliculas,
  obtenerPeliculaPorId
} from '../controllers/peliculasCtrll.js'

const router = Router()

router.get('/', listarPeliculas)
router.get('/:id', obtenerPeliculaPorId)

export default router
