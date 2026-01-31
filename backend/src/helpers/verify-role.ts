import { Request, Response, NextFunction } from "express";
import getToken from "./get-token";
import jwt from "jsonwebtoken";

const checkSecretaryRole = (req: Request, res: Response, next: NextFunction) => {
    if (!req.headers.authorization) {
        res.status(401).json({ message: "Acesso negado!" });
        return;
    }
    const token = getToken(req);
    if (!token) {
        res.status(401).json({ message: "Acesso negado!" });
        return;
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { role: string };

        if (decoded.role !== 'Secretary') {
            res.status(403).json({ message: "Acesso restrito a Secretários!" });
            return;
        }
        next(); 
    } catch (error) {
        res.status(400).json({ message: "Token inválido!" });
    }
};

export default checkSecretaryRole;