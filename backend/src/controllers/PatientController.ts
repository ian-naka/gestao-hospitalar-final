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
        const { date } = req.query; // YYYY-MM-DD

        if (!date || typeof date !== 'string') {
            res.status(400).json({ message: "Data é obrigatória." });
            return;
        }

        const queryDate = new Date(`${date}T00:00:00`); 
        const dayOfWeek = queryDate.getDay();
        const scheduleDoc = await DoctorSchedule.findOne({ doctor: doctorId, dayOfWeek });
        let activeSchedule: { startTime: string; endTime: string; slotDuration: number };

        //sem agenda assume o padrão seg-sexta
        if (scheduleDoc) {
            //se achou no banco repassa os dados
            activeSchedule = {
                startTime: scheduleDoc.startTime,
                endTime: scheduleDoc.endTime,
                slotDuration: scheduleDoc.slotDuration
            };
        } else {
            //se nao achou, formata para o padrao
            if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                activeSchedule = { startTime: '08:00', endTime: '17:00', slotDuration: 30 };
            } else {
                res.status(200).json({ slots: [] });
                return;
            }
        }

        //pegamos o horario atual para nao mostrar slots que ja passaram hoje
        const now = new Date();
        const isToday = now.toISOString().split('T')[0] === date;
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        const startOfDay = new Date(`${date}T00:00:00.000Z`);
        const endOfDay = new Date(`${date}T23:59:59.999Z`);

        const existingAppointments = await Appointment.find({
            doctor: doctorId,
            date: { $gte: startOfDay, $lte: endOfDay },
            status: { $ne: 'Canceled' } 
        });

        const bookedTimes = existingAppointments.map(app => {
            const d = new Date(app.date);
            return d.getUTCHours().toString().padStart(2, '0') + ":" + 
                   d.getUTCMinutes().toString().padStart(2, '0');
        });

        const slots = [];
        let currentTime = parseTime(activeSchedule.startTime);
        const endTime = parseTime(activeSchedule.endTime);

        //define uma pausa para o almoco
        const lunchStart = parseTime('12:00');
        const lunchEnd = parseTime('13:00');

        while (currentTime + activeSchedule.slotDuration <= endTime) {
            if (currentTime >= lunchStart && currentTime < lunchEnd) {
                currentTime = lunchEnd;
                continue; // pula o trecho 12-13h
            }

            const timeString = formatTime(currentTime);
            const isBooked = bookedTimes.includes(timeString);
            const isPast = isToday && (currentTime <= currentMinutes);

            slots.push({
                time: timeString,
                available: !isBooked && !isPast
            });

            currentTime += activeSchedule.slotDuration;
        }

res.status(200).json({ slots });
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar horários." });
    }
}

    //metodo para paciente agendar a consulta
   static async scheduleAppointment(req: Request, res: Response): Promise<void> {
        try {
            const { doctorId, date, time, notes } = req.body;

            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };
            const patientId = decoded.id;

            const doctorTarget = await User.findById(doctorId);
            if (!doctorTarget || (doctorTarget as any).status === false) {
                res.status(403).json({ message: "Este médico está inativo e não pode receber agendamentos." });
                return;
            }

            const existingPatientApp = await Appointment.findOne({
                patient: patientId,
                status: 'Scheduled'
            });

            if (existingPatientApp) {
                res.status(422).json({ message: "Você já possui uma consulta agendada. Aguarde o atendimento ou cancele a atual para marcar uma nova." });
                return;
            }

            //validar se o horario enviado está disponível na agenda do médico
            const appointmentDate = new Date(`${date}T${time}:00.000Z`);
            const dayOfWeek = appointmentDate.getUTCDay(); // domingo a sábado

            //busca no banco
            const scheduleDoc = await DoctorSchedule.findOne({ doctor: doctorId, dayOfWeek });
            let activeSchedule: { startTime: string; endTime: string; slotDuration: number };

            if (scheduleDoc) {
                activeSchedule = {
                    startTime: scheduleDoc.startTime,
                    endTime: scheduleDoc.endTime,
                    slotDuration: scheduleDoc.slotDuration
                };
            } else {
                //aplica o padrão de segunda a sexta
                if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                    activeSchedule = { startTime: '08:00', endTime: '17:00', slotDuration: 30 };
                } else {
                    res.status(422).json({ message: "O médico não atende neste dia da semana." });
                    return;
                }
            }

            const requestedMinutes = parseTime(time);
            const startMinutes = parseTime(activeSchedule.startTime);
            const endMinutes = parseTime(activeSchedule.endTime);
            
            const lunchStart = parseTime('12:00');
            const lunchEnd = parseTime('13:00');

            if (requestedMinutes >= lunchStart && requestedMinutes < lunchEnd) {
                res.status(422).json({ message: "Este é o horário de almoço do médico e não pode ser agendado." });
                return;
            }

            //verificacao de horario
            const isValidSlot = (requestedMinutes >= startMinutes) && 
                                (requestedMinutes + activeSchedule.slotDuration <= endMinutes) &&
                                ((requestedMinutes - startMinutes) % activeSchedule.slotDuration === 0);

            if (!isValidSlot) {
                res.status(422).json({ message: "Horário inválido para a agenda deste médico." });
                return;
            }

            //confirma se o horario nao foi ocupado
            const isBusy = await Appointment.findOne({
                doctor: doctorId,
                date: appointmentDate,
                status: { $ne: 'Canceled' }
            });

            if (isBusy) {
                res.status(422).json({ message: "Esse horário acabou de ser reservado por outro paciente." });
                return;
            }

            //salva a consulta
            const safeNotes = notes ? notes.replace(/<[^>]*>?/gm, '').substring(0, 500) : '';

            const newAppointment = new Appointment({
                doctor: doctorId,
                patient: patientId,
                date: appointmentDate,
                notes: safeNotes, // Usa a nota sanitizada
                status: 'Scheduled'
            });

            await newAppointment.save();
            res.status(201).json({ message: "Consulta agendada com sucesso!", appointment: newAppointment });

        } catch (error) {
            console.error(error);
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
            (appointment as any).canceledBy = decoded.role; 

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