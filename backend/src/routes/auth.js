import { Router } from 'express'
import {
  registrar,
  login,
  logout,
  obtenerUsuarioActual
} from '../controllers/authCtrll.js'

const router = Router()

router.post('/registro', registrar)
router.post('/login', login)
router.post('/logout', logout)
router.get('/me', obtenerUsuarioActual)

export default router
