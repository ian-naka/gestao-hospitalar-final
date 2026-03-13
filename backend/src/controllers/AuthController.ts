import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import fs from 'fs';
import path from 'path';
import { User, Patient, Doctor, Secretary, userDoctor } from '../models/User'
import { Visit } from '../models/Visit';
import { Appointment } from '../models/Appointment';
import { z, ZodError } from 'zod';
import jwt from 'jsonwebtoken';
import createUserToken from '../helpers/create-user-token';
import getToken from '../helpers/get-token';
import fsPromises from 'fs/promises';

interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
    }
}

// regras de validacao via zod
const registerSchema = z.object({
    name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres."),
    email: z.string().email("Insira um e-mail válido."),
    phone: z.string().min(10, "Telefone inválido (mínimo 10 dígitos)."), // Sua adição
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
    confirmpassword: z.string(),
    role: z.enum(['Patient', 'Doctor', 'Secretary']),
    cpf: z.string().optional(),
    medicalInsurance: z.string().optional(),
    crm: z.string().optional(),
    specialties: z.array(z.string()).optional(),
    period: z.string().optional()
}).refine((data) => data.password === data.confirmpassword, {
    message: "As senhas não coincidem.",
    path: ["confirmpassword"],
});

const loginSchema = z.object({
    email: z.string().email("Insira um e-mail válido."),
    password: z.string().min(1, "A senha é obrigatória.")
});

export default class authController {

    static async login(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = loginSchema.parse(req.body);
            const user = await User.findOne({ email });

            if (!user) {
                res.status(422).json({ message: 'E-mail ou senha incorretos!' });
                return;
            }

            if (user.role === 'Doctor') {
                const doctorUser = user as any;
                if (doctorUser.status === false) {
                    res.status(403).json({ message: 'Sua conta está inativa. Contate a administração.' });
                    return;
                }
            }

            const checkPassword = await bcrypt.compare(password, user.passwordHash);

            if (!checkPassword) {
                res.status(422).json({ message: 'E-mail ou senha incorretos!' });
                return;
            }

            await createUserToken(user, req, res);

        } catch (error: any) {
            if (error instanceof ZodError) {
                res.status(422).json({
                    message: "Dados inválidos",
                    errors: error.issues.map((issue) => issue.message)
                });
                return;
            }
            res.status(500).json({ message: 'Erro ao realizar login.' });
        }
    }

    static async checkUser(req: Request, res: Response): Promise<void> {
        let currentUser;
        if (req.headers.authorization) {

            const token = getToken(req);

            try {
                if (!token) throw new Error("Token não encontrado");

                const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string };
                currentUser = await User.findById(decoded.id).select('-passwordHash');

            } catch (error) {
                currentUser = null;
            }

        } else {
            currentUser = null;
        }
        res.status(200).send(currentUser);
    }

    static async editProfile(req: Request, res: Response): Promise<void> {
        try {
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };
            const id = decoded.id;

            const { email, phone, password, specialties, medicalInsurance } = req.body;
            const user = await User.findById(id);

            if (!user) {
                res.status(404).json({ message: 'Usuário não encontrado.' });
                return;
            }
            if (req.file) {
                if (user.image) {
                    const rootDir = process.cwd();
                    const oldImagePath = path.join(rootDir, 'uploads/users', user.image);
                    try {
                        await fsPromises.access(oldImagePath);
                        await fsPromises.unlink(oldImagePath);
                    } catch (e) {
                        //segue o fluxo
                    }
                }
                user.image = req.file.filename;
            }

            if (!email || email.trim() === "") {
                res.status(422).json({ message: 'O e-mail é obrigatório!' });
                return;
            }

            if (!phone || phone.trim() === "") {
                res.status(422).json({ message: 'O telefone é obrigatório!' });
                return;
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                res.status(422).json({ message: 'Por favor, insira um e-mail válido.' });
                return;
            }

            const userExists = await User.findOne({ email: email });
            if (user.email !== email && userExists) {
                res.status(422).json({ message: 'Este e-mail já está sendo utilizado por outra conta.' });
                return;
            }


            if (req.file) {
                user.image = req.file.filename;
            }

            user.email = email;
            user.phone = phone;

            if (specialties) {
                (user as any).specialties = Array.isArray(specialties)
                    ? specialties
                    : specialties.split(',').map((s: string) => s.trim());
            }

            if (user.role === 'Patient' && medicalInsurance !== undefined) {
                (user as any).medicalInsurance = medicalInsurance;
            }

            if (password) {
                if (password.length < 6) {
                    res.status(422).json({ message: 'A senha deve ter no mínimo 6 caracteres.' });
                    return;
                }
                const salt = await bcrypt.genSalt(12);
                user.passwordHash = await bcrypt.hash(password, salt);
            }

            await user.save();
            const updatedUser = await user.save();
            res.status(200).json({
                message: 'Perfil atualizado com sucesso!',
                user: updatedUser
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Erro interno ao atualizar perfil.' });
        }
    }

    static async getDashboardSummary(req: Request, res: Response): Promise<void> {
        try {
            const userId = (req as AuthenticatedRequest).user?.id;
            if (!userId) {
                res.status(401).json({ message: "Usuário não autenticado." });
                return;
            }

            const currentUser = await User.findById(userId);
            if (!currentUser) {
                res.status(404).json({ message: "Usuário não encontrado." });
                return;
            }

            if (currentUser.role === 'Doctor') {
                const doctorData = (currentUser as unknown) as userDoctor;

                //pacientes internados (para o seu card de controle de visitas/leitos)
                const hospitalized = await Patient.find({
                    doctor: userId,
                    isHospitalized: true
                }).select('name roomNumber receiveVisitors');

                //agenda de hoje (para o card de atendimentos)
                const todayStr = new Date(Date.now() - (new Date().getTimezoneOffset() * 60000)).toISOString().split('T')[0];
                const startOfToday = new Date(`${todayStr}T00:00:00.000Z`);
                const endOfToday = new Date(`${todayStr}T23:59:59.999Z`);

                const appointments = await Appointment.find({
                    doctor: userId,
                    date: { $gte: startOfToday, $lte: endOfToday },
                    status: { $ne: 'Canceled' }
                }).populate('patient', 'name');
                const uniqueAppointments = [];
                const seenIds = new Set();

                for (const app of appointments) {
                    const p = app.patient as any;
                    if (p && !seenIds.has(p._id.toString())) {
                        seenIds.add(p._id.toString());
                        uniqueAppointments.push({
                            _id: p._id,
                            name: p.name,
                            status: app.status
                        });
                    }
                }
                res.status(200).json({
                    doctor: { name: doctorData.name, crm: doctorData.crm, image: doctorData.image, specialties: doctorData.specialties },
                    //lista para o card de gestao de internacao
                    hospitalizedPatients: hospitalized.map(p => ({
                        _id: p._id,
                        name: p.name,
                        room: p.roomNumber,
                        allowVisits: p.receiveVisitors
                    })),
                    //lista para a agenda do dia
                    dailySchedule: appointments.map(app => ({
                        _id: (app.patient as any)?._id || '',
                        name: (app.patient as any)?.name || 'Paciente Externo', // Removido o "_" antes de name
                        status: app.status
                    })),
                    isDoctor: true
                });
                return;
            }

            if (currentUser.role === 'Secretary') {
                const patientsCount = await Patient.countDocuments();
                const doctorsCount = await Doctor.countDocuments({ status: true });

                const startOfToday = new Date();
                startOfToday.setHours(0, 0, 0, 0);

                const endOfToday = new Date();
                endOfToday.setHours(23, 59, 59, 999);

                const visitsCount = await Visit.countDocuments({
                    visitDate: { $gte: startOfToday, $lte: endOfToday }
                });

                res.status(200).json({
                    userName: currentUser.name,
                    patientsCount: patientsCount,
                    doctorsCount: doctorsCount,
                    visitsCount: visitsCount,
                    isDoctor: false
                });
                return;
            }

            res.status(403).json({ message: "Acesso não autorizado para este perfil." });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao carregar dados do dashboard." });
        }
    }
}