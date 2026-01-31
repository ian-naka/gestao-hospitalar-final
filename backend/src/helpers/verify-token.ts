import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import getToken from './get-token';

const checkToken = (req: Request, res: Response, next: NextFunction) => {

    if (!req.headers.authorization) {
        res.status(401).json({ message: 'Acesso negado!' });
        return;
    }

    const token = getToken(req);

    if (!token) {
        res.status(401).json({ message: 'Acesso negado!' });
        return;
    }
    try {
        
        const verified = jwt.verify(token, process.env.JWT_SECRET as string);
        (req as any).user = verified;  //injeta os dados do usuário na requisição para as próximas rotas usarem
        next(); //pode passar
    
    } catch (error) {
        res.status(400).json({ message: 'Token inválido!' });
    }
}

export default checkToken;