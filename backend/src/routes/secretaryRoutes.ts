import SecretaryController from '../controllers/SecretaryController';
import AuthController from '../controllers/AuthController';
import { Router } from 'express';
import verifyToken from '../helpers/verify-token';
import { checkRole } from '../helpers/check-role';

const router = Router();

router.post('/create-user', verifyToken, checkRole(['Secretary']), SecretaryController.createNewUser);
router.get('/doctors', verifyToken, checkRole(['Secretary']), SecretaryController.getAllDoctors);
router.patch('/doctor-status/:id', verifyToken, checkRole(['Secretary']), SecretaryController.updateDoctorStatus);
router.get('/visit-status/:cpf', verifyToken, checkRole(['Secretary']), SecretaryController.checkVisitorStatus);
router.get('/dashboard/summary', verifyToken, checkRole(['Secretary']), AuthController.getDashboardSummary);
router.post('/register-visit', verifyToken, checkRole(['Secretary']), SecretaryController.registerVisit);
router.patch('/checkout-visit/:cpf', verifyToken, checkRole(['Secretary']), SecretaryController.checkoutVisit);
router.get('/all-patients', verifyToken, checkRole(['Secretary']), SecretaryController.getAllPatients);
router.patch('/patients/:id/hospitalization', verifyToken, checkRole(['Secretary']), SecretaryController.updateHospitalizationStatus);
router.delete('/patients/:id', verifyToken, checkRole(['Secretary']), SecretaryController.deletePatient);
router.get('/users/:id', verifyToken, checkRole(['Secretary']), SecretaryController.getUserById);
router.patch('/edit-user/:id', verifyToken, checkRole(['Secretary']), SecretaryController.editUser);
router.get('/availability/:doctorId', verifyToken, checkRole(['Secretary']), SecretaryController.getDoctorAvailability);
router.post('/schedule', verifyToken, checkRole(['Secretary']), SecretaryController.scheduleAppointment);
router.get('/patient-history/:patientId', verifyToken, checkRole(['Secretary']), SecretaryController.getPatientHistory);
router.get('/documents/pending', verifyToken, checkRole(['Secretary']), SecretaryController.getPendingDocuments);
router.patch('/documents/:id/status', verifyToken, checkRole(['Secretary']), SecretaryController.updateDocumentStatus);
router.get('/all-appointments', verifyToken, checkRole(['Secretary']), SecretaryController.getAllAppointments);

export default router;