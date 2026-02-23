import SecretaryController from '../controllers/SecretaryController';
import { Router } from 'express';
import verifyToken from '../helpers/verify-token'
import checkSecretaryRole from '../helpers/verify-role';

const router = Router()

router.post('/create-user', verifyToken, SecretaryController.createNewUser);
router.get('/doctors', verifyToken, SecretaryController.getAllDoctors);
router.patch('/doctor-status/:id', verifyToken, checkSecretaryRole, SecretaryController.updateDoctorStatus);
router.get('/visit-status/:cpf', verifyToken, SecretaryController.checkVisitorStatus);
router.get('/dashboard/summary', verifyToken, SecretaryController.getDashboardSummary);
router.post('/register-visit', verifyToken, SecretaryController.registerVisit);
router.patch('/checkout-visit/:cpf', verifyToken, SecretaryController.checkoutVisit);
router.get('/all-patients', verifyToken, SecretaryController.getAllPatients);
router.patch('/patients/:id/hospitalization', verifyToken, SecretaryController.updateHospitalizationStatus);
router.get('/users/:id', SecretaryController.getUserById);
router.patch('/edit-user/:id', SecretaryController.editUser);
router.delete('/patients/:id', SecretaryController.deletePatient);

export default router;