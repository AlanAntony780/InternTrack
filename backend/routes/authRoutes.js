const auth = require('../middleware/auth');
const User = require('../models/User');
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/register -> handled by authController.register
router.post('/register', authController.register);
router.post('/login', authController.login);

router.get('/me', auth, async (req, res) => {
    try {
        const user = await User.findById(req.userId)
            .select('name email');

        if (!user) {
            return res.status(404).json({
                error: "User not found"
            });
        }

        res.json(user);

    } catch (error) {
        res.status(500).json({
            error: "Server error"
        });
    }
});

module.exports = router;
