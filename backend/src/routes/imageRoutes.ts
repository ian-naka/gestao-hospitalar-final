import { Router, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import checkToken from '../helpers/verify-token';

const router = Router();

router.get('/users/:filename', checkToken, (req: Request, res: Response) => {
    const filename = req.params.filename as string;
    const filePath = path.join(__dirname, '../../uploads/users', filename);
    if (!filePath.startsWith(path.join(__dirname, '../../uploads/users'))) {
         res.status(403).json({ message: "Acesso negado." });
         return;
    }

    if (!fs.existsSync(filePath)) {
         res.status(404).json({ message: "Imagem não encontrada." });
         return;
    }

    res.sendFile(filePath);
});

export default router;