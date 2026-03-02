import { Request, Response } from 'express';
import { DoctorSchedule } from '../models/DoctorSchedule';
import { User, Patient } from '../models/User';
import { z, ZodError } from 'zod';
import getToken from '../helpers/get-token';
import jwt from 'jsonwebtoken';

import { Appointment } from '../models/Appointment';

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

    static async updateHospitalization(req: Request, res: Response): Promise<void> {
        try {
            const { patientId } = req.params;
            const { isHospitalized, receiveVisitors, room } = req.body;

            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { role: string };

            if (decoded.role !== 'Doctor') {
                res.status(403).json({ message: "Apenas médicos gerenciam internações." });
                return;
            }

            const patient = await Patient.findById(patientId);
            
            if (!patient) {
                res.status(404).json({ message: "Paciente não encontrado." });
                return;
            }

            if (room) {
                const roomRegex = /^\d{3,4}(?:-[A-Z])?$/;

                if (!roomRegex.test(room)) {
                    res.status(422).json({ 
                        message: "Número do quarto inválido. Use o padrão '101' ou '101-A'." 
                    });
                    return;
                }
                patient.roomNumber = room;
            }

            if (typeof isHospitalized === 'boolean') patient.isHospitalized = isHospitalized;
            if (typeof receiveVisitors === 'boolean') patient.receiveVisitors = receiveVisitors;
            if (room) patient.roomNumber = room;

            if (isHospitalized === false) {
                patient.roomNumber = undefined;
                patient.receiveVisitors = false;
            }

            await patient.save();

            const statusVisita = patient.receiveVisitors ? "LIBERADA" : "BLOQUEADA";
            const statusInternacao = patient.isHospitalized ? `INTERNADO (Quarto ${patient.roomNumber})` : "ALTA MÉDICA";

            res.status(200).json({ 
                message: `Status atualizado: ${statusInternacao}. Visitas: ${statusVisita}`,
                patient
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao atualizar internação." });
        }
    }
    static async getAppointmentsByDate(req: Request, res: Response): Promise<void> {
    try {
        const { date } = req.query; 
        const token = getToken(req);
        const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };

        if (!date) {
            res.status(400).json({ message: "Data é obrigatória." });
            return;
        }

        const startOfDay = new Date(`${date}T00:00:00.000Z`);
        const endOfDay = new Date(`${date}T23:59:59.999Z`);

        const appointments = await Appointment.find({
            doctor: decoded.id,
            date: { $gte: startOfDay, $lte: endOfDay },
            status: { $ne: 'Canceled' }
        }).select('date'); 

        const bookedTimes = appointments.map(app => {
            const d = new Date(app.date);
            return d.getUTCHours().toString().padStart(2, '0') + ":" + 
                   d.getUTCMinutes().toString().padStart(2, '0');
        });

        res.status(200).json(bookedTimes);
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar agendamentos do dia." });
    }
}
static async getPatientList(req: Request, res: Response): Promise<void> {
    try {
        const token = getToken(req);
        const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };

        //buscamos os appointment do médico 
        const now = new Date();
        const appointments = await Appointment.find({ 
            doctor: decoded.id,
            status: { $ne: 'Canceled' }, //remove os cancelados da lista
            date: { $gte: now }
        })
        .populate('patient', 'name _id') //busca o nome no model User
        .sort({ date: 1 }); //ordena por data e hora

        const patientList = appointments.map((app: any) => {
            const d = new Date(app.date);
            return {
                id: app._id,
                //pega o nome vindo do populate
                patientId: app.patient?._id || "",
                patientName: app.patient?.name || "Paciente sem nome",
                //formata a data e a hora
                date: d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
                time: d.getUTCHours().toString().padStart(2, '0') + ":" + 
                      d.getUTCMinutes().toString().padStart(2, '0'),
                fullDate: app.date
            };
        });

        res.status(200).json(patientList);
    } catch (error) {
        res.status(500).json({ message: "Erro ao carregar lista de pacientes." });
    }
}
}