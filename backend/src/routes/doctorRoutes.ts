import DoctorController from "../controllers/DoctorController";
import { Router } from "express";
import verifyToken from '../helpers/verify-token'

const router = Router()

router.post('/schedule', verifyToken, DoctorController.defineSchedule);
router.get('/schedule', verifyToken, DoctorController.getMySchedule);
router.delete('/schedule/:dayOfWeek', verifyToken, DoctorController.deleteScheduleDay);
router.patch('/hospitalization/:patientId', verifyToken, DoctorController.updateHospitalization);
export default router;