import { Router } from 'express';
import PacientController from '../controllers/PacientController';
import checkToken from '../helpers/verify-token';

const router = Router();

router.get('/availability/:doctorId', checkToken, PacientController.getAvailableSlots);
router.post('/schedule', checkToken, PacientController.scheduleAppointment);
router.get('/my-appointments', checkToken, PacientController.getMyAppointments);
router.delete('/:id', checkToken, PacientController.cancelAppointment); 
export default router;