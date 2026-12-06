import { Router } from 'express'
import { listarGeneros } from '../controllers/generosCtrll.js'

const router = Router()

router.get('/', listarGeneros)

export default router
