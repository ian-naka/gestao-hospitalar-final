import { Request, Response, NextFunction } from 'express';

export const checkRole = (roles: Array<'Secretary' | 'Doctor' | 'Patient'>) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;

        if (!user) {
            res.status(401).json({ message: 'Usuário não autenticado!' });
            return;
        }

        if (!roles.includes(user.role)) {
            res.status(403).json({ 
                message: `Sem acesso.` 
            });
            return;
        }

        next();
    };
};