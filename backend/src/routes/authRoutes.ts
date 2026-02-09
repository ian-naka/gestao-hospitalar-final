import authController from "../controllers/AuthController";
import { Router } from 'express';
import verifyToken from '../helpers/verify-token'
import imageUpload from '../helpers/image-upload';
const router = Router()

router.post('/login', authController.login);
router.get('/checkuser', authController.checkUser)
router.patch('/edit', verifyToken, imageUpload('users').single('image'), authController.editUser);
export default router;