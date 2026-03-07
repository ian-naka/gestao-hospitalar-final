import { Router } from 'express';
import PacientController from '../controllers/PatientController';
import SecretaryController from '../controllers/SecretaryController';
import checkToken from '../helpers/verify-token';
import { checkRole } from '../helpers/check-role';
import { Secretary } from '../models/User';
const router = Router();

router.get('/doctors', checkToken, checkRole(['Patient']), SecretaryController.getAllDoctors);
router.get('/availability/:doctorId', checkToken, checkRole(['Patient', 'Secretary']), PacientController.getAvailableSlots);
router.post('/schedule', checkToken, checkRole(['Patient', 'Secretary']), PacientController.scheduleAppointment);
router.get('/my-appointments', checkToken, checkRole(['Patient', 'Doctor']), PacientController.getMyAppointments);
router.get('/patient-history/:patientId', checkToken, checkRole(['Patient', 'Doctor']), PacientController.getPatientHistory);
router.patch('/cancel/:id', checkToken, checkRole(['Patient']), PacientController.cancelAppointment); 
router.patch('/complete/:id', checkToken, checkRole(['Doctor']), PacientController.completeAppointment);
export default router;