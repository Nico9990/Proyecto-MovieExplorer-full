import { Router } from 'express'
import { verificarSesion } from '../middleware/verificarSesion.js'
import { listarCompras, crearCompra } from '../controllers/comprasCtrll.js'

const router = Router()

router.use(verificarSesion)

router.get('/', listarCompras)
router.get('/historial', listarCompras)
router.post('/', crearCompra)

export default router
