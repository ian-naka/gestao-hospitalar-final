import SecretaryController from '../controllers/SecretaryController';
import { Router } from 'express';
import verifyToken from '../helpers/verify-token'
import checkSecretaryRole from '../helpers/verify-role';

const router = Router()

router.post('/create-user', verifyToken, SecretaryController.createNewUser);
router.patch('/doctor-status/:id', verifyToken, checkSecretaryRole, SecretaryController.updateDoctorStatus);

export default router;