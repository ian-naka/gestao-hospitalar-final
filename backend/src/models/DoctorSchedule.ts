import mongoose, { Schema, Document } from 'mongoose';

export interface DoctorSchedule extends Document {
    doctor: mongoose.Types.ObjectId;
    dayOfWeek: number; 
    startTime: string; 
    endTime: string;   
    slotDuration: number; 
}

const DoctorScheduleSchema: Schema = new Schema({
    doctor: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    dayOfWeek: {
        type: Number,
        required: true,
        min: 0,
        max: 6
    },
    startTime: {
        type: String, 
        required: true
    },
    endTime: {
        type: String,
        required: true
    },
    slotDuration: {
        type: Number,
        default: 30 
    }
});

DoctorScheduleSchema.index({ doctor: 1, dayOfWeek: 1 }, { unique: true });

export const DoctorSchedule = mongoose.model<DoctorSchedule>('DoctorSchedule', DoctorScheduleSchema);