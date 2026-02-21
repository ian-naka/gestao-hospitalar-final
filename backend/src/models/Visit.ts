import mongoose from 'mongoose';

const visitSchema = new mongoose.Schema({
    visitorName: { 
        type: String, 
        required: true 
    },
    visitorDocument: { 
        type: String, 
        required: true 
    },
    patientId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    status: { 
        type: String,
         enum: ['ACTIVE', 'FINISHED'], 
         default: 'ACTIVE' },
         
    visitDate: { 
        type: Date, 
        default: Date.now }
}, { 
    timestamps: true 
});

export const Visit = mongoose.model('Visit', visitSchema);