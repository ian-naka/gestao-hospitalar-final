import authController from "../controllers/AuthController";
import { Router } from 'express';

const router = Router()

router.post('/login', authController.login);
router.get('/checkuser', authController.checkUser)

export default router;