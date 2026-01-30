import { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { User, Patient, Doctor, Secretary } from '../models/User'
import { z, ZodError } from 'zod';
import createUserToken from '../helpers/create-user-token'
import jwt from 'jsonwebtoken';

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

export default class authController {
static async register(req: Request, res: Response): Promise<void> {
        try {
            const validatedData = registerSchema.parse(req.body);

            const { name, email, phone, password, role } = validatedData;

            const userExists = await User.findOne({ email });
            if (userExists) {
                res.status(422).json({ message: 'Este e-mail já está em uso!' });
                return;
            }

            if (role === 'Patient' && validatedData.cpf) {
                if (await Patient.findOne({ cpf: validatedData.cpf })) {
                    res.status(422).json({ message: 'CPF já cadastrado!' });
                    return;
                }
            }
            if (role === 'Doctor' && validatedData.crm) {
                if (await Doctor.findOne({ crm: validatedData.crm })) {
                    res.status(422).json({ message: 'CRM já cadastrado!' });
                    return;
                }
            }
            const salt = await bcrypt.genSalt(12);
            const passwordHash = await bcrypt.hash(password, salt);

            let newUser;

            if (role === 'Patient') {
                if (!validatedData.cpf) throw new Error("CPF é obrigatório para pacientes.");
                newUser = new Patient({
                    name, email, phone, passwordHash, role,
                    cpf: validatedData.cpf,
                    medicalInsurance: validatedData.medicalInsurance
                });
            } else if (role === 'Doctor') {
                if (!validatedData.crm) throw new Error("CRM é obrigatório para médicos.");
                newUser = new Doctor({
                    name, email, phone, passwordHash, role,
                    crm: validatedData.crm,
                    specialties: validatedData.specialties || [],
                    status: true
                });
            } else if (role === 'Secretary') {
                newUser = new Secretary({
                    name, email, phone, passwordHash, role,
                    period: validatedData.period
                });
            } else { // nunca ocorre
                 res.status(400).json({ message: 'Role inválida.' });
                 return;
            }
            await newUser.save();
            await createUserToken(newUser, req, res);

        } catch (error: any) {
            if (error instanceof ZodError) {
                res.status(422).json({ 
                    message: "Erro de validação", 
                    errors: error.issues.map((issue) => issue.message)
                });
                return;
            }
            console.error(error);
            res.status(500).json({ message: error.message || 'Erro no servidor.' });
        }
    }
}