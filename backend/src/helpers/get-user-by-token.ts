import jwt from 'jsonwebtoken';
import { User, userInterface } from '../models/User';

//retorna uma Promise que pode ser o usuario ou null
const getUserByToken = async (token: string): Promise<userInterface | null> => {
    if (!token) {
        return null;
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
        const userId = decoded.id;
        const user = await User.findOne({ _id: userId });

        return user;
        
    } catch (error) {
        return null;
    }
}

export default getUserByToken;