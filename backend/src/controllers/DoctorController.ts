import { Request, Response } from 'express';
import { DoctorSchedule } from '../models/DoctorSchedule';
import { User } from '../models/User';
import { z, ZodError } from 'zod';
import getToken from '../helpers/get-token';
import jwt from 'jsonwebtoken';

const scheduleSchema = z.object({
    dayOfWeek: z.number().min(0).max(6), 
    startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato deve ser HH:mm"),
    endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato deve ser HH:mm"),
    slotDuration: z.number().min(10).max(120).optional().default(30)
}).refine(data => {
    const start = parseInt(data.startTime.replace(':', ''));
    const end = parseInt(data.endTime.replace(':', ''));
    return end > start;
}, {
    message: "O horário final deve ser maior que o inicial",
    path: ["endTime"]
});

export default class DoctorController {

    static async defineSchedule(req: Request, res: Response): Promise<void> {
        try {
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };
            const doctorId = decoded.id;

            const data = scheduleSchema.parse(req.body);

            const schedule = await DoctorSchedule.findOneAndUpdate(
                { doctor: doctorId, dayOfWeek: data.dayOfWeek },
                { 
                    doctor: doctorId,
                    dayOfWeek: data.dayOfWeek,
                    startTime: data.startTime,
                    endTime: data.endTime,
                    slotDuration: data.slotDuration
                },
                { new: true, upsert: true } 
            );

            res.status(200).json({
                message: "Horário definido com sucesso!",
                schedule
            });

        } catch (error: any) {
            if (error instanceof ZodError) {
                res.status(422).json({ message: "Dados inválidos", errors: error.issues });
                return;
            }
            res.status(500).json({ message: error.message });
        }
    }

    static async getMySchedule(req: Request, res: Response): Promise<void> {
        try {
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };
            
            const schedule = await DoctorSchedule.find({ doctor: decoded.id }).sort({ dayOfWeek: 1 });

            res.status(200).json(schedule);
        } catch (error) {
            res.status(500).json({ message: "Erro ao buscar agenda." });
        }
    }

    static async deleteScheduleDay(req: Request, res: Response): Promise<void> {
        const { dayOfWeek } = req.params;

        try {
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };

            await DoctorSchedule.findOneAndDelete({ 
                doctor: decoded.id, 
                dayOfWeek: Number(dayOfWeek) 
            });

            res.status(200).json({ message: "Dia removido da agenda." });
        } catch (error) {
            res.status(500).json({ message: "Erro ao remover dia." });
        }
    }
}