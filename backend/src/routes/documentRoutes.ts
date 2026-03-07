import { Router } from 'express';
import DocumentController from '../controllers/DocumentController';
import checkToken from '../helpers/verify-token';
import { checkRole } from '../helpers/check-role';

const router = Router();

router.post('/create', checkToken, checkRole(['Doctor']), DocumentController.createDocument);
router.get('/my-docs', checkToken, checkRole(['Patient', 'Doctor']), DocumentController.getMyDocuments);
router.get('/download/:id', checkToken, checkRole(['Patient', 'Doctor']), DocumentController.downloadDocument);
router.get('/doctor/:patientId', checkToken, checkRole(['Doctor']), DocumentController.getDocumentsByPatient)

export default router;