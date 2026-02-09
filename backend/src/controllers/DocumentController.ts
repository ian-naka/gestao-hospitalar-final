import { Request, Response } from 'express';
import { MedicalDocument } from '../models/MedicalDocument';
import { User } from '../models/User'; 
import getToken from '../helpers/get-token';
import jwt from 'jsonwebtoken';
import PDFDocument from 'pdfkit';

export default class DocumentController {

    static async createDocument(req: Request, res: Response): Promise<void> {
        try {
            const { title, content, patientId, type } = req.body;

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

            const newDoc = new MedicalDocument({
                title,
                content,
                type,
                patient: patientId,
                doctor: decoded.id
            });

            await newDoc.save();

            res.status(201).json({ message: "Documento emitido com sucesso!", docId: newDoc._id });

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
            
            const docDoctor = document.doctor as any;
            const docPatient = document.patient as any;

            if (decoded.id !== docDoctor._id.toString() && decoded.id !== docPatient._id.toString()) {
                res.status(403).json({ message: "Acesso negado a este documento." });
                return;
            }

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
            doc.fontSize(12).text(`Médico: Dr(a). ${docDoctor.name} (CRM: ${docDoctor.crm})`);
            doc.text(`Paciente: ${docPatient.name} (CPF: ${docPatient.cpf})`);
            doc.text(`Data: ${document.createdAt.toLocaleDateString()}`);
            doc.moveDown();
            doc.text('------------------------------------------------------', { align: 'center' });
            doc.moveDown();

            //conteudo (Receita/Atestado)
            doc.fontSize(14).text(document.content, { align: 'justify' });

            //rodapé
            doc.moveDown(4);
            doc.fontSize(10).text('Documento gerado eletronicamente.', { align: 'center' });
            doc.text('Assinado digitalmente via Sistema Hospital API.', { align: 'center' });

            //finaliza o arquivo
            doc.end();

        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Erro ao gerar PDF." });
        }
    }
}