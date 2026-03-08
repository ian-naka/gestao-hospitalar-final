import { Request, Response } from 'express';
import { MedicalDocument } from '../models/MedicalDocument';
import { User, Patient } from '../models/User'; 
import { Appointment } from '../models/Appointment';
import getToken from '../helpers/get-token';
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

export default class DocumentController {

    static async createDocument(req: Request, res: Response): Promise<void> {;
        try {
            const { title, content, patientId, type } = req.body;

            const cleanTitle = title.replace(/<[^>]*>?/gm, '').substring(0, 100);
            const cleanContent = content.replace(/<[^>]*>?/gm, '').substring(0, 2000);

            if (!['Prescription', 'Certificate'].includes(type)) {
                res.status(422).json({ message: "Tipo inválido. Use 'Prescription' ou 'Certificate'." });
                return;
            }

            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string, role: string };

            if (decoded.role !== 'Doctor') {
                res.status(403).json({ message: "Apenas médicos podem emitir documentos." });
                return;
            }
            const todayStr = new Date(Date.now() - (new Date().getTimezoneOffset() * 60000)).toISOString().split('T')[0];
            const startOfToday = new Date(`${todayStr}T00:00:00.000Z`);
            const endOfToday = new Date(`${todayStr}T23:59:59.999Z`);

            //verifica se o paciente tem uma consulta marcada hoje com o medico
            const todayAppointment = await Appointment.findOne({
                doctor: decoded.id,
                patient: patientId,
                date: { $gte: startOfToday, $lte: endOfToday },
                status: { $in: ['Scheduled', 'Completed'] } 
            });

            //bloqueia emissao de documento para paciente com consulta marcada outro dia
            if (!todayAppointment) {
                res.status(403).json({ 
                    message: "Você só pode emitir documentos para pacientes que possuem consultas no dia de hoje." 
                });
                return;
            }
            const newDoc = new MedicalDocument({
                title,
                content,
                type,
                patient: patientId,
                doctor: decoded.id
            });

            await newDoc.save();
            
        if (todayAppointment && todayAppointment.status === 'Scheduled') {
                todayAppointment.status = 'Completed';
                todayAppointment.notes = `Documento emitido: ${cleanTitle}`;
                await todayAppointment.save();
            }
        res.status(201).json({ message: "Documento solicitado e enviado para aprovação da secretaria!", docId: newDoc._id });

    } catch (error) {
        res.status(500).json({ message: "Erro ao criar documento." });
    }
}

    static async getMyDocuments(req: Request, res: Response): Promise<void> {
        try {
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string, role: string };

            let docs: any[] = [];

            if (decoded.role === 'Patient') {
                docs = await MedicalDocument.find({ patient: decoded.id }).populate('doctor', 'name crm');
            } else if (decoded.role === 'Doctor') {
                docs = await MedicalDocument.find({ doctor: decoded.id }).populate('patient', 'name');
            } else {
                docs = [];
            }

            res.status(200).json({ docs });

        } catch (error) {
            res.status(500).json({ message: "Erro ao buscar documentos." });
        }
    }

    static async downloadDocument(req: Request, res: Response): Promise<void> {
        try {
            const { id } = req.params;
            const document = await MedicalDocument.findById(id)
                .populate('doctor', 'name crm')
                .populate('patient', 'name cpf');

            if (!document) {
                res.status(404).json({ message: "Documento não encontrado." });
                return;
            }
            
            const token = getToken(req);
            const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };
            
            const docDoctor = document.doctor as any || {};
            const docPatient = document.patient as any || {};

            const doctorIdStr = docDoctor._id ? docDoctor._id.toString() : '';
            const patientIdStr = docPatient._id ? docPatient._id.toString() : '';

            if (decoded.id !== doctorIdStr && decoded.id !== patientIdStr) {
                res.status(403).json({ message: "Acesso negado a este documento." });
                return;
            }

            if ((document as any).status !== 'Approved') {
                res.status(403).json({ message: "Este documento ainda não foi aprovado ou emitido completamente." });
                return;
            }

            // 3. Define valores padrão caso o usuário não exista mais no banco
            const doctorName = docDoctor.name || 'Médico Removido';
            const doctorCrm = docDoctor.crm || 'N/A';
            const patientName = docPatient.name || 'Paciente Removido';
            const patientCpf = docPatient.cpf || 'N/A';

            const doc = new PDFDocument();

            //configura o cabeçalho da resposta para o navegador entender que é um PDF
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', `attachment; filename=${document.type}-${document.title}.pdf`);

            //conecta o fluxo do PDF direto para a resposta (download começa na hora)
            doc.pipe(res);
        
            //cabeçalho do hospital
            doc.fontSize(20).text('Sistema Hospital', { align: 'center' });
            doc.moveDown();
            
            //titulo do documento
            doc.fontSize(16).text(document.title.toUpperCase(), { align: 'center', underline: true });
            doc.moveDown();

            //informações 
            doc.fontSize(12).text(`Médico: Dr(a). ${doctorName} (CRM: ${doctorCrm})`);
            doc.text(`Paciente: ${patientName} (CPF: ${patientCpf})`);
            doc.text(`Data: ${document.createdAt.toLocaleDateString('pt-BR')}`);
            doc.moveDown();
            doc.text('------------------------------------------------------', { align: 'center' });
            doc.moveDown();

            //conteudo (Receita/Atestado)
            doc.fontSize(14).text(document.content, { align: 'justify' });

            //rodapé
            doc.moveDown(4);
            doc.fontSize(10).text('Documento gerado eletronicamente.', { align: 'center' });
            doc.text('Assinado digitalmente via Sistema JF Hospitalar.', { align: 'center' });
            doc.moveDown(1); 
            
            const imagePath = path.join(process.cwd(), '../frontend/src/assets/img/logoContainer.png');

            if (fs.existsSync(imagePath)) {
                const imgWidth = 120; 
                
                const centerX = (doc.page.width - imgWidth) / 2; 
                doc.image(imagePath, centerX, doc.y, { width: imgWidth });
            }

            //finaliza o arquivo
            doc.end();

        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Erro ao gerar PDF." });
        }
    }
    static async getDocumentsByPatient(req: Request, res: Response): Promise<void> {
    try {
        const { patientId } = req.params;

        if (!patientId || patientId === 'undefined') {
             res.status(422).json({ message: "ID do paciente é inválido." });
             return;
        }
        
        const token = getToken(req);
        const decoded = jwt.verify(token!, process.env.JWT_SECRET as string) as { id: string };

        const documents = await MedicalDocument.find({
            patient: patientId,
            doctor: decoded.id //garante que o médico so veja o que ele mesmo emitiu
        }).sort({ createdAt: -1 });

        res.status(200).json(documents);
    } catch (error) {
        res.status(500).json({ message: "Erro ao buscar documentos." });
    }
}
}