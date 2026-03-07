import mongoose, { Schema, Document } from 'mongoose';

export interface MedicalDocument extends Document {
    type: 'Prescription' | 'Certificate'; 
    title: string;
    content: string; 
    status: 'Pending' | 'Approved' | 'Rejected';
    doctor: mongoose.Types.ObjectId;
    patient: mongoose.Types.ObjectId;
    createdAt: Date;
}

const MedicalDocumentSchema: Schema = new Schema({
    type: {
        type: String,
        enum: ['Prescription', 'Certificate'],
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Approved', 'Rejected'],
        default: 'Pending'
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    doctor: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    patient: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

export const MedicalDocument = mongoose.model<MedicalDocument>('MedicalDocument', MedicalDocumentSchema);