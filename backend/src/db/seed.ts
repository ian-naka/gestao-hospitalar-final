import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { Secretary } from '../models/User'; 

dotenv.config();


//este método serve para criar um admin para o sistema
const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI as string);
        console.log("Conectado ao MongoDB para seeding...");

        const adminExists = await Secretary.findOne({ email: 'admin@hospital.com' });

        if (adminExists) {
            console.log("A Secretária Admin já existe. Nada a fazer.");
            process.exit();
        }

        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash('admin123', salt); // Senha padrão

        const admin = new Secretary({
            name: "Administradora Chefe",
            email: "admin@hospital.com",
            phone: "00000000000",
            passwordHash: passwordHash,
            role: "Secretary",
            period: "Integral"
        });

        await admin.save();
        console.log("Secretária Admin criada com sucesso!");
        console.log("Email: admin@hospital.com");
        console.log("Senha: admin123");

    } catch (error) {
        console.error("Erro ao rodar seed:", error);
    } finally {
        mongoose.connection.close();
    }
};

seedAdmin();