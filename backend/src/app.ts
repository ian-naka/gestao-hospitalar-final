import 'dotenv/config';
import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';

import conn from './db/conn'
import authRoutes from './routes/authRoutes'
import secretaryRoutes from './routes/secretaryRoutes'
import doctorRoutes from './routes/doctorRoutes'
import patientRoutes from './routes/patientRoutes'
import documentRoutes from './routes/documentRoutes'
import imageRoutes from './routes/imageRoutes';
import { Appointment } from './models/Appointment';


const app: Application = express();

// middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(cors({
    credentials: true, 
    origin: 'http://localhost:5117' 
}));
app.use(express.json()); 

app.use((req, res, next) => {

    if (req.body) {
        mongoSanitize.sanitize(req.body);
    }
    next();
});

app.use(cookieParser());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // limite de 100 requisições por IP
    message: "Muitas requisições criadas a partir deste IP, por favor tente novamente após 15 minutos."
});
//app.use(limiter);

// rotas
app.use('/auth', authRoutes)
app.use('/secretary', secretaryRoutes)
app.use('/doctor', doctorRoutes)
app.use('/appointments', patientRoutes)
app.use('/documents', documentRoutes)
app.use('/images', imageRoutes);

const PORT = process.env.PORT || 3000;

conn().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor rodando na porta: ${PORT}`);
    });
}).catch((err) => {
    console.log("Erro ao iniciar o servidor: " + err);
});
