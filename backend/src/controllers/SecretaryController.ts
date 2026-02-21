import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User, Patient, Doctor } from '../models/User';
import { Visit } from '../models/Visit'
import { z, ZodError } from 'zod';
import { validateCPF } from '../helpers/validate-cpf';

interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
    }
}

const registerSchema = z.object({
    name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres."),
    email: z.string().email("Insira um e-mail válido."),
    phone: z.string().min(10, "Telefone inválido."),
    password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
    confirmpassword: z.string(), 
    role: z.enum(['Patient', 'Doctor']), 
    cpf: z.string().optional(),
    crm: z.string().optional(),
    specialties: z.array(z.string()).optional(),
    medicalInsurance: z.string().optional(),
    period: z.string().optional()
}).refine((data) => data.password === data.confirmpassword, {
    message: "As senhas não coincidem.",
    path: ["confirmpassword"], 
});

export default class SecretaryController {

    static async createNewUser(req: Request, res: Response): Promise<void> {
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
                
                if (!validateCPF(validatedData.cpf)) {
                    res.status(422).json({ message: "CPF inválido! Verifique os números digitados." });
                    return;
                }
                const cpfExists = await Patient.findOne({ cpf: validatedData.cpf });
                if (cpfExists) {
                    res.status(422).json({ message: "Este CPF já está sendo utilizado por outro paciente!" });
                    return;
                }
                newUser = new Patient({
                    name, email, phone, passwordHash, role,
                    cpf: validatedData.cpf,
                    medicalInsurance: validatedData.medicalInsurance,
                    ReceiveVisitors: true 
                });
            } else if (role === 'Doctor') {
                if (!validatedData.crm) throw new Error("CRM é obrigatório para médicos.");
                newUser = new Doctor({
                    name, email, phone, passwordHash, role,
                    crm: validatedData.crm,
                    specialties: validatedData.specialties || [],
                    status: true
                });
            } else {
                 res.status(400).json({ message: 'Tipo de usuário inválido.' });
                 return;
            }

            await newUser.save();
            
            const roleName = role === 'Doctor' ? 'médico' : 'paciente';

            res.status(201).json({ 
                message: `Usuário ${roleName} criado com sucesso!`,
                userId: newUser._id 
            });

        } catch (error: any) {
            if (error instanceof ZodError) {
                const errorMessages = error.issues.map((issue: any) => issue.message);
                
                const msg = errorMessages.join(', '); 

                res.status(422).json({ 
                    message: msg, 
                    errors: errorMessages 
                });
                return;
            }
            res.status(500).json({ message: error.message || 'Erro no servidor.' });
        }
    }
    static async getAllPatients(req: Request, res: Response): Promise<void> {
        try {
            //termo de busca
            const busca = req.query.busca as string;
            
            //objeto para trazer todos
            let filter = {};

            //filtro por nome
            if (busca) {
                //ignora maiuscula e minuscula
                filter = { name: { $regex: busca, $options: 'i' } };
            }

            //busca dos pacientes no banco
            const patients = await Patient.find(filter).select('-passwordHash');

            res.status(200).json({ patients });
            
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao buscar a lista de pacientes." });
        }
    }

    static async getAllDoctors(req: Request, res: Response): Promise<void> {
        try {
            //busca todos os usuários do tipo Doctor
            const doctors = await Doctor.find().select('-passwordHash');

            res.status(200).json({ doctors });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao buscar a lista de médicos." });
        }
    }
    static async updateDoctorStatus(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params; //id do médico
            const { status } = req.body; //ativo ou inativo

            //validacao simples para variavel booleana
            if (typeof status !== 'boolean') {
                res.status(422).json({ message: "O status deve ser booleano (true/false)." });
                return;
            }

            //realizar a busca apenas se for do tipo doctor
            const doctor = await Doctor.findById(id);

            //validacao para ver se encontra medico
            if (!doctor) {
                res.status(404).json({ message: "Médico não encontrado!" });
                return;
            }

            //atualiza status
            doctor.status = status;
            await doctor.save();

            const statusMsg = status ? "ativado" : "inativado";
            res.status(200).json({ 
                message: `O médico ${doctor.name} foi ${statusMsg} com sucesso!`,
                doctor: {
                    id: doctor._id,
                    name: doctor.name,
                    status: doctor.status
                }
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao atualizar status do médico." });
        }
    }
    static async updateHospitalizationStatus(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params; //ID do paciente
            const { isHospitalized, roomNumber } = req.body;

            //validação simples
            if (typeof isHospitalized !== 'boolean') {
                res.status(422).json({ message: "O status de internação deve ser booleano (true/false)." });
                return;
            }

            //busca o paciente
            const patient = await Patient.findById(id);

            if (!patient) {
                res.status(404).json({ message: "Paciente não encontrado!" });
                return;
            }

            //lógica de Internação vs Alta
            if (isHospitalized) {
                if (!roomNumber || roomNumber.trim() === '') {
                    res.status(422).json({ message: "O número do quarto é obrigatório para internar o paciente." });
                    return;
                }
                patient.isHospitalized = true;
                patient.roomNumber = roomNumber;
            } else {
                patient.isHospitalized = false;
                patient.roomNumber = undefined; //limpa o quarto
                
                await Visit.updateMany(
                    { patientId: patient._id, status: 'ACTIVE' },
                    { $set: { status: 'FINISHED' } }
                );
            }

            await patient.save();

            const statusMsg = isHospitalized ? `internado no quarto ${roomNumber}` : "recebeu alta";
            res.status(200).json({ 
                message: `O paciente ${patient.name} ${statusMsg} com sucesso!`,
                patient: {
                    _id: patient._id,
                    name: patient.name,
                    isHospitalized: patient.isHospitalized,
                    roomNumber: patient.roomNumber
                }
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao atualizar status de internação do paciente." });
        }
    }

    static async checkVisitorStatus(req: Request, res: Response): Promise<void> {
        try {
            const cpf = req.params.cpf as string;

            if (!validateCPF(cpf)) {
                res.status(422).json({ message: "CPF inválido! Verifique os números digitados." });
                return;
            }

            const patient = await Patient.findOne({ cpf: cpf });

            if (!patient) {
                res.status(404).json({ message: "Paciente não encontrado." });
                return;
            }

            if (!patient.isHospitalized) {
                res.status(200).json({ 
                    status: "OUT", 
                    message: "Este paciente não consta como internado no momento." 
                });
                return;
            }

            if (!patient.receiveVisitors) {
                res.status(200).json({ 
                    status: "DENIED", 
                    message: "VISITA NÃO AUTORIZADA pelo corpo clínico no momento.",
                    patientName: patient.name
                });
                return;
            }

            //checar se tem uma visita ativa
            const activeVisit = await Visit.findOne({ patientId: patient._id, status: 'ACTIVE' });
            
            if (activeVisit) {
                res.status(200).json({ 
                    status: "DENIED", 
                    message: `O paciente já possui um visitante no momento (${activeVisit.visitorName}). Aguarde a saída do visitante atual.`,
                    patientName: patient.name
                });
                return;
            }

            //se a validacao der certo, o visitante tá liberado
            res.status(200).json({ 
                status: "ALLOWED", 
                message: `VISITA LIBERADA! Dirija-se ao quarto ${patient.roomNumber}.`,
                patientName: patient.name
            });

        } catch (error) {
            res.status(500).json({ message: "Erro ao verificar visitas." });
        }
    }

    static async registerVisit(req: Request, res: Response): Promise<void> {
        try {
            const { visitorName, visitorDocument } = req.body;
            const patientCpf = req.body.patientCpf as string; 

            //valida o cpf
            if (!validateCPF(patientCpf)) {
                res.status(422).json({ message: "CPF do paciente inválido! Verifique os números digitados." });
                return;
            }

            //valida os dados do visitante
            if (!visitorName || visitorName.trim().length < 3) {
                res.status(422).json({ message: "O nome do visitante deve ter pelo menos 3 letras." });
                return;
            }

            if (!validateCPF(visitorDocument)) {
                res.status(422).json({ message: "CPF do visitante inválido!" });
                return;
            }

            const patient = await Patient.findOne({ cpf: patientCpf });

            if (!patient) {
                res.status(404).json({ message: "Paciente não encontrado." });
                return;
            }

            if (!patient.isHospitalized || !patient.receiveVisitors) {
                res.status(400).json({ message: "Visita não autorizada para este paciente no momento." });
                return;
            }

            const activeVisit = await Visit.findOne({ patientId: patient._id, status: 'ACTIVE' });
            if (activeVisit) {
                res.status(400).json({ message: "O paciente já possui um visitante no momento." });
                return;
            }

            const newVisit = new Visit({
                visitorName,
                visitorDocument,
                patientId: patient._id,
                status: 'ACTIVE'
            });

            await newVisit.save();

            res.status(201).json({ 
                message: "Visita registrada com sucesso!",
                visit: newVisit
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao registrar a visita." });
        }
    }
    static async checkoutVisit(req: Request, res: Response): Promise<void> {
        try {
            const cpf = req.params.cpf as string;

            if (!validateCPF(cpf)) {
                res.status(422).json({ message: "CPF inválido! Verifique os números digitados." });
                return;
            }

            const patient = await Patient.findOne({ cpf: cpf });
            if (!patient) {
                res.status(404).json({ message: "Paciente não encontrado." });
                return;
            }
            const activeVisit = await Visit.findOne({ patientId: patient._id, status: 'ACTIVE' });
            
            if (!activeVisit) {
                res.status(404).json({ message: "Não há nenhuma visita ativa para este paciente no momento." });
                return;
            }

            activeVisit.status = 'FINISHED';
            await activeVisit.save();

            res.status(200).json({ message: "Saída do visitante registrada com sucesso!" });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao registrar saída da visita." });
        }
    }

    static async getDashboardSummary(req: Request, res: Response): Promise<void> {
        try {
            const userId = (req as AuthenticatedRequest).user?.id;

            if (!userId) {
                res.status(401).json({ message: "Usuário não autenticado." });
                return;
            }

            const currentUser = await User.findById(userId).select('name');
            const patientsCount = await Patient.countDocuments();
            const doctorsCount = await Doctor.countDocuments({ status: true });

            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const visitsCount = await Visit.countDocuments({
                visitDate: { $gte: startOfToday } 
            });

            res.status(200).json({
                userName: currentUser ? currentUser.name : 'Colaborador',
                patients: patientsCount,
                doctors: doctorsCount,
                visits: visitsCount
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao carregar dados do dashboard." });
        }
    }
    
}