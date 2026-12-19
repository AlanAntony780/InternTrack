const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    applicationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        trim: true,
        maxlength: 1000
    },

    deadline: {
        type: Date,
        required: true
    },

    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed'],
        default: 'Pending'
    },

    taskLink: {
        type: String,
        trim: true
    }

}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);