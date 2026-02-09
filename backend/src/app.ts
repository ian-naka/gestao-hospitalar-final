import 'dotenv/config';
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';

import conn from './db/conn'
import authRoutes from './routes/authRoutes'
import secretaryRoutes from './routes/secretaryRoutes'
import doctorRoutes from './routes/doctorRoutes'
import pacientRoutes from './routes/pacientRoutes'
import documentRoutes from './routes/documentRoutes';
import { Appointment } from './models/Appointment';


const app: Application = express();

// middlewares
app.use(express.json()); 
app.use(cookieParser());
app.use(cors({
    credentials: true, 
    origin: 'http://localhost:5117' 
}));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// rotas
app.use('/auth', authRoutes)
app.use('/secretary', secretaryRoutes)
app.use('/doctor', doctorRoutes)
app.use('/appointments', pacientRoutes)
app.use('/documents', documentRoutes)

const PORT = process.env.PORT || 3000;

conn().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta: ${PORT}`);
    });
}).catch((err) => {
    console.log("Erro ao iniciar o servidor: " + err);
});
