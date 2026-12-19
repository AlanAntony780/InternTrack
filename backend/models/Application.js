const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    companyName: {
        type: String,
        required: true,
        trim: true
    },

    jobRole: {
        type: String,
        required: true,
        trim: true
    },

    platform: {
        type: String,
        trim: true
    },

    appliedDate: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: [
            'Applied',
            'Shortlisted',
            'Technical Assessment',
            'Interview',
            'Selected',
            'Rejected',
            'Withdrawn'
        ],
        default: 'Applied'
    },

    jobLink: {
        type: String,
        trim: true
    },

    notes: {
        type: String,
        maxlength: 1000
    }

}, { timestamps: true });

module.exports = mongoose.model(
    'Application',
    applicationSchema
);