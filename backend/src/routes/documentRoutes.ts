import { Router } from 'express';
import DocumentController from '../controllers/DocumentController';
import checkToken from '../helpers/verify-token';

const router = Router();

router.post('/create', checkToken, DocumentController.createDocument);
router.get('/my-docs', checkToken, DocumentController.getMyDocuments);
router.get('/download/:id', checkToken, DocumentController.downloadDocument);

export default router;