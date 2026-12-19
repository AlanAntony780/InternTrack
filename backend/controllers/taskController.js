const Task = require('../models/Task');
const Application = require('../models/Application');

function handleError(error, res) {
    if (['ValidationError', 'CastError'].includes(error.name)) {
        return res.status(400).json({
            error: "Invalid task details"
        });
    }

    return res.status(500).json({ error: "Server error" });
}

// Create task
exports.createTask = async (req, res) => {
    try {
        const {
            applicationId, title, description,
            deadline, status, taskLink
        } = req.body || {};

        if (typeof applicationId !== 'string') {
            return res.status(400).json({
                error: "Application ID required"
            });
        }

        const application = await Application.findOne({
            _id: applicationId,
            userId: req.userId
        });

        if (!application) {
            return res.status(404).json({
                error: "Application not found"
            });
        }

        const task = await Task.create({
            applicationId,
            userId: req.userId,
            title,
            description,
            deadline,
            status,
            taskLink
        });

        res.status(201).json(task);

    } catch (error) {
        handleError(error, res);
    }
};

// Get all tasks
exports.getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({
            userId: req.userId
        })
        .populate('applicationId', 'companyName jobRole')
        .sort({ deadline: 1 });

        res.json(tasks);

    } catch (error) {
        handleError(error, res);
    }
};

// Update task
exports.updateTask = async (req, res) => {
    try {
        const {
            title, description, deadline,
            status, taskLink
        } = req.body || {};

        const task = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            {
                $set: {
                    title, description, deadline,
                    status, taskLink
                }
            },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.json(task);

    } catch (error) {
        handleError(error, res);
    }
};

// Delete task
exports.deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!task) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        res.json({ message: "Task deleted" });

    } catch (error) {
        handleError(error, res);
    }
}; 