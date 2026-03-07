import DoctorController from "../controllers/DoctorController";
import AuthController from "../controllers/AuthController";
import PatientController from '../controllers/PatientController'
import { Router } from "express";
import verifyToken from '../helpers/verify-token'
import { checkRole } from "../helpers/check-role";
const router = Router()

router.post('/schedule', verifyToken, DoctorController.defineSchedule);
router.get('/schedule', verifyToken, DoctorController.getMySchedule);
router.delete('/schedule/:dayOfWeek', verifyToken, DoctorController.deleteScheduleDay);
router.patch('/hospitalization/:patientId', verifyToken, DoctorController.updateHospitalization);
router.get('/dashboard/summary', verifyToken, checkRole(['Doctor']), AuthController.getDashboardSummary);
router.get('/appointments-day', verifyToken, checkRole(['Doctor']), DoctorController.getAppointmentsByDate);
router.get('/patient-list', verifyToken, checkRole(['Doctor']), DoctorController.getPatientList);
router.patch('/cancel/:id', verifyToken, checkRole(['Doctor']), PatientController.cancelAppointment);

export default router;