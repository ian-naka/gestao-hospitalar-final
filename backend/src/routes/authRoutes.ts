import authController from "../controllers/AuthController";
import { Router } from 'express';
import verifyToken from '../helpers/verify-token'
const router = Router()

router.post('/login', authController.login);
router.get('/checkuser', authController.checkUser)
router.post('/edit', verifyToken, authController.editUser)

export default router;