import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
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
    name: z.string().min(3, "O nome completo deve ter pelo menos 3 caracteres."),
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
    
        let validationErrors: { path: string, message: string }[] = [];

        try {
            registerSchema.parse(req.body);
        } catch (error: any) {
            if (error instanceof ZodError) {
                validationErrors = error.issues.map((issue: any) => ({
                    path: issue.path[0] as string,
                    message: issue.message
                }));
            }
        }
        const { name, email, phone, password, role, cpf, crm, medicalInsurance, specialties } = req.body;

        try {
            if (email && !validationErrors.some(e => e.path === 'email')) {
                const userExists = await User.findOne({ email });
                if (userExists) {
                    validationErrors.push({ path: 'email', message: 'Este e-mail já está em uso!' });
                }
            }

            if (role === 'Patient' || role === 'Doctor') {
                if (!cpf) {
                    validationErrors.push({ path: 'cpf', message: 'CPF é obrigatório.' });
                } else if (!validateCPF(cpf)) {
                    validationErrors.push({ path: 'cpf', message: 'CPF inválido! Verifique os números digitados.' });
                } else {
       
                    const cpfExists = await User.findOne({ cpf });
                    if (cpfExists) {
                        validationErrors.push({ path: 'cpf', message: 'Este CPF já está cadastrado no sistema!' });
                    }
                }
            }

            if (role === 'Doctor') {
                if (!crm) {
                    validationErrors.push({ path: 'crm', message: 'CRM é obrigatório para médicos.' });
                } else {
                    const crmExists = await Doctor.findOne({ crm });
                    if (crmExists) {
                        validationErrors.push({ path: 'crm', message: 'Este CRM já está cadastrado!' });
                    }
                }

                if (!specialties || specialties.length === 0) {
                    validationErrors.push({ path: 'specialties', message: 'É obrigatório informar pelo menos uma especialidade.' });
                }
            }

            if (validationErrors.length > 0) {
                const fieldPriority = ['name', 'cpf', 'crm', 'phone', 'specialties', 'email', 'password', 'confirmpassword'];

                validationErrors.sort((a, b) => {
                    let indexA = fieldPriority.indexOf(a.path);
                    let indexB = fieldPriority.indexOf(b.path);
                    
                    if (indexA === -1) indexA = 999;
                    if (indexB === -1) indexB = 999;

                    return indexA - indexB;
                });

                const errorMessages = validationErrors.map(e => e.message);
                res.status(422).json({ 
                    message: errorMessages.join(', '), 
                    errors: errorMessages 
                });
                return; 
            }
        
            const salt = await bcrypt.genSalt(12);
            const passwordHash = await bcrypt.hash(password, salt);

            let newUser;

            if (role === 'Patient') {
                newUser = new Patient({
                    name, email, phone, passwordHash, role,
                    cpf, medicalInsurance, receiveVisitors: true 
                });
            } else if (role === 'Doctor') {
                newUser = new Doctor({
                    name, email, phone, passwordHash, role,
                    cpf, // 
                    crm, specialties, status: true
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
            console.error(error);
            res.status(500).json({ message: error.message || 'Erro interno no servidor.' });
        }
    }
    static async getUserById(req: Request, res: Response): Promise<void> {
        try {
            const id = req.params.id as string;
            // Busca o usuário e já remove a senha do retorno por segurança
            const user = await User.findById(id).select('-passwordHash');

            if (!user) {
                res.status(404).json({ message: 'Usuário não encontrado.' });
                return;
            }

            res.status(200).json({ user });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Erro ao buscar usuário.' });
        }
    }

    // Salva as edições
    static async editUser(req: Request, res: Response): Promise<void> {
        try {
            const id = req.params.id as string;
            const { name, email, phone, cpf, crm, medicalInsurance, specialties, password } = req.body;

            // 1. Verifica se o usuário existe
            const user = await User.findById(id);
            if (!user) {
                res.status(404).json({ message: 'Usuário não encontrado.' });
                return;
            }

            // Converte o ID string da rota para um ObjectId do Mongoose
            const objectId = new mongoose.Types.ObjectId(id);

            let validationErrors: { path: string, message: string }[] = [];

            // 2. Validações de Banco de Dados (Ignorando o próprio usuário com o ObjectId correto)
            
            // Checa E-mail
            if (email && email !== user.email) {
                const emailExists = await User.findOne({ email, _id: { $ne: objectId } });
                if (emailExists) validationErrors.push({ path: 'email', message: 'Este e-mail já está em uso por outra pessoa!' });
            }

            // Checa CPF (Global)
            if (cpf && cpf !== (user as any).cpf) {
                if (!validateCPF(cpf)) {
                    validationErrors.push({ path: 'cpf', message: 'CPF inválido!' });
                } else {
                    const cpfExists = await User.findOne({ cpf, _id: { $ne: objectId } });
                    if (cpfExists) validationErrors.push({ path: 'cpf', message: 'Este CPF já pertence a outro cadastro!' });
                }
            }

            // Checa CRM (Só se for médico)
            if (user.role === 'Doctor' && crm && crm !== (user as any).crm) {
                const crmExists = await Doctor.findOne({ crm, _id: { $ne: objectId } });
                if (crmExists) validationErrors.push({ path: 'crm', message: 'Este CRM já pertence a outro médico!' });
            }

            // Valida Especialidade (Só se for médico)
            if (user.role === 'Doctor' && (!specialties || specialties.length === 0)) {
                validationErrors.push({ path: 'specialties', message: 'É obrigatório informar pelo menos uma especialidade.' });
            }

            // Se houver erros, ordena e devolve para o frontend
            if (validationErrors.length > 0) {
                const fieldPriority = ['name', 'cpf', 'crm', 'phone', 'specialties', 'email', 'password', 'confirmpassword'];
                validationErrors.sort((a, b) => {
                    let indexA = fieldPriority.indexOf(a.path);
                    let indexB = fieldPriority.indexOf(b.path);
                    return (indexA === -1 ? 999 : indexA) - (indexB === -1 ? 999 : indexB);
                });

                const errorMessages = validationErrors.map(e => e.message);
                res.status(422).json({ message: errorMessages.join(', '), errors: errorMessages });
                return;
            }

            // 3. Aplica as atualizações no objeto
            user.name = name || user.name;
            user.email = email || user.email;
            user.phone = phone || user.phone;
            
            if (user.role === 'Patient') {
                (user as any).cpf = cpf || (user as any).cpf;
                (user as any).medicalInsurance = medicalInsurance !== undefined ? medicalInsurance : (user as any).medicalInsurance;
            }

            if (user.role === 'Doctor') {
                (user as any).cpf = cpf || (user as any).cpf;
                (user as any).crm = crm || (user as any).crm;
                (user as any).specialties = specialties || (user as any).specialties;
            }

            // 4. Se a pessoa digitou uma senha nova, atualiza. Se não digitou, ignora.
            if (password && password.trim() !== '') {
                const salt = await bcrypt.genSalt(12);
                user.passwordHash = await bcrypt.hash(password, salt);
            }

            // 5. Salva no banco
            await user.save();

            res.status(200).json({ message: 'Usuário atualizado com sucesso!' });

        } catch (error: any) {
            console.error(error);
            res.status(500).json({ message: error.message || 'Erro interno no servidor.' });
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
                const roomOccupied = await Patient.findOne({ 
                    isHospitalized: true, 
                    roomNumber: roomNumber.toUpperCase() 
                });
                if (roomOccupied && roomOccupied._id.toString() !== patient._id.toString()) {
                    res.status(422).json({ 
                        message: `O quarto ${roomNumber.toUpperCase()} já está ocupado por ${roomOccupied.name}.` 
                    });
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
            let cpf = req.params.cpf as string;

            if (!cpf.includes('.') && cpf.length === 11) {
                cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
            }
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
            let patientCpf = req.body.patientCpf as string; //mude para let

            if (!patientCpf.includes('.') && patientCpf.length === 11) {
                patientCpf = patientCpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
            }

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
                res.status(422).json({ message: "CPF do visitante inválido." });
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
            let cpf = req.params.cpf as string;

            if (!cpf.includes('.') && cpf.length === 11) {
                cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
            }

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
    static async deletePatient(req: Request, res: Response): Promise<void> {
        try {
         
            const id = req.params.id as string;
            const objectId = new mongoose.Types.ObjectId(id);
            const patient = await Patient.findById(objectId);

            if (!patient) {
                res.status(404).json({ message: "Paciente não encontrado!" });
                return;
            }

            if (patient.isHospitalized) {
                res.status(422).json({ 
                    message: "Não é possível excluir um paciente que está atualmente internado." 
                });
                return;
            }
            await Visit.deleteMany({ patientId: objectId });
            await Patient.findByIdAndDelete(objectId);

            res.status(200).json({ message: "Paciente excluído com sucesso do sistema." });

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Erro ao excluir o paciente." });
        }
    }
    
}