import { Request, Response } from 'express';
import { Appointment } from '../models/Appointment';
import { DoctorSchedule } from '../models/DoctorSchedule';
import { User } from '../models/User';
import getToken from '../helpers/get-token';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

export default class AppointmentController {

    //paciente busca slots de horarios vazios
    static async getAvailableSlots(req: Request, res: Response): Promise<void> {
        try {
            const { doctorId } = req.params;
            const { date } = req.query; 

            if (!date || typeof date !== 'string') {
                res.status(400).json({ message: "Data é obrigatória (YYYY-MM-DD)." });
                return;
            }

            const queryDate = new Date(`${date}T00:00:00`); //formato iso
            const dayOfWeek = queryDate.getDay();

            const schedule = await DoctorSchedule.findOne({ doctor: doctorId, dayOfWeek });

            if (!schedule) {
                res.status(200).json({ message: "Médico não atende neste dia.", slots: [] });
                return;
            }

            const startOfDay = new Date(`${date}T00:00:00.000Z`);
            const endOfDay = new Date(`${date}T23:59:59.999Z`);

            const existingAppointments = await Appointment.find({
                doctor: doctorId,
                date: { $gte: startOfDay, $lte: endOfDay },
                status: { $ne: 'Canceled' } 
            });

            const bookedTimes = existingAppointments.map(app => {
                const d = new Date(app.date);
                return d.toISOString().substring(11, 16); 
            }); //extrai apenas as consultas marcadas

            const slots = [];
            let currentTime = parseTime(schedule.startTime);
            const endTime = parseTime(schedule.endTime);
            const duration = schedule.slotDuration;

            while (currentTime + duration <= endTime) {
                const timeString = formatTime(currentTime); 

                if (!bookedTimes.includes(timeString)) {
                    slots.push(timeString);
                } //se nao tiver na lista de agendados adiciona

                currentTime += duration;
            }

            res.status(200).json({ 
                date,
                dayOfWeek,
                availableSlots: slots 
            });

        } catch (error: any) {
            console.log(error);
            res.status(500).json({ message: "Erro ao buscar horários." });
        }
    }

    //metodo para paciente agendar a consulta
    static async scheduleAppointment(req: Request, res: Response): Promise<void> {
        try {
            const { doctorId, date, time, notes } = req.body;

            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };
            const patientId = decoded.id; //identificacao de paciente

            const appointmentDate = new Date(`${date}T${time}:00.000Z`);

            //confirma se a data esta ocupada
            const isBusy = await Appointment.findOne({
                doctor: doctorId,
                date: appointmentDate,
                status: { $ne: 'Canceled' }
            });

            if (isBusy) {
                res.status(422).json({ message: "Esse horário já está reservado por outro." });
                return;
            }

            const newAppointment = new Appointment({
                doctor: doctorId,
                patient: patientId,
                date: appointmentDate,
                notes: notes || '',
                status: 'Scheduled'
            });

            await newAppointment.save();

            res.status(201).json({ message: "Consulta agendada com sucesso!", appointment: newAppointment });

        } catch (error) {
            res.status(500).json({ message: "Erro ao agendar consulta." });
        }
    }
    static async getMyAppointments(req: Request, res: Response): Promise<void> {
        try {
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string, role: string };
            const userId = decoded.id;
            const userRole = decoded.role;

            let appointments;

            if (userRole === 'Patient') {
                //para paciente, ver agendamento e ver quem é médico
                appointments = await Appointment.find({ patient: userId })
                    .populate('doctor', 'name crm specialties') //traz nome, crm e especialidade do medico
                    .sort({ date: 1 }); //ordena pelos mais recentes
            } else if (userRole === 'Doctor') {
                //para medico ver agenda e paciente
                appointments = await Appointment.find({ doctor: userId })
                    .populate('patient', 'name phone cpf') //nome e contato do paciente
                    .sort({ date: 1 });
            } else {
                res.status(403).json({ message: "Acesso não autorizado." });
                return;
            }

            res.status(200).json({ 
                message: "Consultas encontradas.",
                count: appointments.length,
                appointments 
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao buscar consultas." });
        }
    }

    static async cancelAppointment(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params; //id da consulta

            ///identificacao de quem está pedindo o cancelamento
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string, role: string };
            const userId = decoded.id;

            const appointment = await Appointment.findById(id);

            if (!appointment) {
                res.status(404).json({ message: "Consulta não encontrada." });
                return;
            }

            //validacao para o paciente cancelar SOMENTE sua consulta
            if (appointment.patient.toString() !== userId && appointment.doctor.toString() !== userId) {
                res.status(403).json({ message: "Você não tem permissão para cancelar esta consulta." });
                return;
            }

            //verifica se ja nao estava cancelada
            if (appointment.status === 'Canceled') {
                res.status(422).json({ message: "Esta consulta já foi cancelada." });
                return;
            }

            //atualiza status
            appointment.status = 'Canceled';
            await appointment.save();

            res.status(200).json({ message: "Consulta cancelada com sucesso!" });

        } catch (error) {
            res.status(500).json({ message: "Erro ao cancelar consulta." });
        }
    }

    static async completeAppointment(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const { notes } = req.body; //essa é a evolucao do paciente
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string, role: string };

            //somente medicos podem concluir consultas
            if (decoded.role !== 'Doctor') {
                res.status(403).json({ message: "Apenas médicos podem realizar esta ação." });
                return;
            }

            const appointment = await Appointment.findById(id);

            if (!appointment) {
                res.status(404).json({ message: "Consulta não encontrada." });
                return;
            }

            //medico so pode mexer na propria consulta
            if (appointment.doctor.toString() !== decoded.id) {
                res.status(403).json({ message: "Esta consulta não pertence a você." });
                return;
            }

            //consulta ja finalizada ou cancelada
            if (appointment.status !== 'Scheduled') {
                res.status(422).json({ message: "Esta consulta já foi finalizada ou cancelada." });
                return;
            } 

            //atualiza dados
            appointment.status = 'Completed';
            appointment.notes = notes || "Consulta realizada sem observações adicionais."; 
            
            await appointment.save();

            res.status(200).json({ 
                message: "Consulta concluída e prontuário salvo!",
                appointment 
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao concluir consulta." });
        }
    }

    //visualizar historico do paciente
    static async getPatientHistory(req: Request, res: Response): Promise<void> {
        try {
            const { patientId } = req.params;
            
            //busca todas as consultas concluidas do paciente
            const history = await Appointment.find({ 
                patient: patientId,
                status: 'Completed' 
            })
            .populate('doctor', 'name crm specialties') //mostra qual medico atendey
            .sort({ date: -1 }); 

            res.status(200).json({
                message: "Histórico médico recuperado.",
                count: history.length,
                history
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao buscar histórico." });
        }
    }

}

//auxiliares

//converte horas para minutos
function parseTime(timeStr: string): number {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}


//converte minutos para horas
function formatTime(minutesTotal: number): string {
    const hours = Math.floor(minutesTotal / 60);
    const minutes = minutesTotal % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}