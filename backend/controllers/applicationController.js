const Task = require('../models/Task');
const Application = require('../models/Application');

// Create application
exports.createApplication = async (req, res) => {
    try {
        const {
            companyName, jobRole, platform,
            appliedDate, status, jobLink, notes
        } = req.body || {};

        const application = await Application.create({
            userId: req.userId,
            companyName, jobRole, platform,
            appliedDate, status, jobLink, notes
        });

        res.status(201).json(application);

    } catch (error) {
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                error: "Invalid application details"
            });
        }
        res.status(500).json({ error: "Server error" });
    }
};

// Read applications
exports.getApplications = async (req, res) => {
    try {
        const applications = await Application.find({
            userId: req.userId
        }).sort({ createdAt: -1 });

        res.json(applications);

    } catch (error) {
        res.status(500).json({ error: "Server error" });
    }
};

// Update application
exports.updateApplication = async (req, res) => {
    try {
        const {
            companyName, jobRole, platform,
            appliedDate, status, jobLink, notes
        } = req.body || {};

        const application = await Application.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.userId
            },
            {
                $set: {
                    companyName, jobRole, platform,
                    appliedDate, status, jobLink, notes
                }
            },
            { new: true, runValidators: true }
        );

        if (!application) {
            return res.status(404).json({
                error: "Application not found"
            });
        }

        res.json(application);

    } catch (error) {
        if (['ValidationError', 'CastError'].includes(error.name)) {
            return res.status(400).json({
                error: "Invalid application details"
            });
        }
        res.status(500).json({ error: "Server error" });
    }
};

// Delete application
exports.deleteApplication = async (req, res) => {
    try {
        const application = await Application.findOneAndDelete({
            _id: req.params.id,
            userId: req.userId
        });

        if (!application) {
            return res.status(404).json({
                error: "Application not found"
            });
        }
        await Task.deleteMany({
            applicationId: req.params.id,
            userId: req.userId
        });

        res.json({ message: "Application deleted" });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                error: "Invalid application ID"
            });
        }
        res.status(500).json({ error: "Server error" });
    }
};