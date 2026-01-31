import SecretaryController from '../controllers/SecretaryController';
import { Router } from 'express';
import verifyToken from '../helpers/verify-token'

const router = Router()

router.post('/create-user', verifyToken, SecretaryController.createNewUser);

export default router;