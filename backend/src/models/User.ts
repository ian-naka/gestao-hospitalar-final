import mongoose, { Schema, Document, Model } from 'mongoose';
import { boolean } from 'zod';


// Nessa parte do código estamos definindo a estrutura do User, com os atributos abaixo.
export interface userInterface extends Document { 
    name: string;
    email: string;
    passwordHash: string;
    phone: string;
    image?: string;
    role: 'Patient' | 'Doctor' | 'Secretary'; // opcoes para user
    createdAt: Date;
}

// Cria um Schema (Model) no banco
const UserSchema: Schema = new Schema({
    name: { 
        type: String, 
        required: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true // o e-mail será único
    },
    phone: {
        type: String,
        required: true
    },
    passwordHash: { 
        type: String, 
        required: true 
    },
    image: { type: String },
}, { 
    discriminatorKey: 'role', 
    timestamps: true,  // cria campos de createdAt updatedAt   
    collection: 'users'       
});

export const User = mongoose.model<userInterface>('User', UserSchema);

// subclasses

export interface userPatient extends userInterface {
    cpf: string;
    medicalInsurance?: string;
    receiveVisitors: boolean;
    isHospitalized?: boolean;      
    roomNumber?: string;
    doctor?: mongoose.Types.ObjectId;
}

export const Patient = User.discriminator<userPatient>('Patient', new Schema({
    cpf: { 
        type: String, 
        required: true, 
        unique: true 
    },
    medicalInsurance: { 
        type: String 
    },
    receiveVisitors: {
        type: Boolean,
        default: false
    },
    isHospitalized: { 
        type: Boolean, 
        default: false 
    }, 
    roomNumber: {
        type: String,
        required: false 
    },
    doctor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor', 
        required: false
    }
}));

export interface userDoctor extends userInterface {
    crm: string;
    specialties: string[];
    status: boolean;
}

export const Doctor = User.discriminator<userDoctor>('Doctor', new Schema({
    cpf: {  
        type: String, 
        required: true, 
        unique: true 
    },
    crm: { //credencial de médico
        type: String, 
        required: true, 
        unique: true },

    specialties: { 
        type: [String], 
        required: true,
        validate: [
            (val: string[]) => val.length > 0, 
            'É obrigatório informar pelo menos uma especialidade.'
        ]
    },

    status: { //inatividade do médico ou não
        type: Boolean,
         default: true }
}));

export interface userSecretary extends userInterface {
    period: string; // periodo de atividade
}

export const Secretary = User.discriminator<userSecretary>('Secretary', new Schema({
    period: { type: String }
}));