import mongoose, { Schema, Document } from 'mongoose';

export interface Appointment extends Document {
    date: Date;
    doctor: mongoose.Types.ObjectId; 
    patient: mongoose.Types.ObjectId; 
    notes: string; 
    status: 'Scheduled' | 'Completed' | 'Canceled';
}

const AppointmentSchema: Schema = new Schema({
    date: {
        type: Date,
        required: true
    },
    doctor: {
        type: Schema.Types.ObjectId,
        ref: 'User', 
        required: true
    },
    patient: {
        type: Schema.Types.ObjectId,
        ref: 'User', 
        required: true
    },
    notes: {
        type: String,
        required: false
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Canceled'],
        default: 'Scheduled'
    },
    canceledBy: {
    type: String,
    enum: ['Patient', 'Doctor', 'Secretary'],
    required: false
}
}, { timestamps: true });

export const Appointment = mongoose.model<Appointment>('Appointment', AppointmentSchema);