import jwt from 'jsonwebtoken';
import { Request, Response } from 'express';

//user é any (pode ser paciente, médico ou secretário)
const createUserToken = async (user: any, req: Request, res: Response) => { 
    const token = jwt.sign({
        name: user.name,
        id: user._id,
        role: user.role 
    }, process.env.JWT_SECRET as string, {
        expiresIn: '24h' //token expira em um dia
    });

    res.status(200).json({
        message: 'Você está autenticado!',
        token: token,
        userId: user._id,
        role: user.role
    });
}

export default createUserToken;