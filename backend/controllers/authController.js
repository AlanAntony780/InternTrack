const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

/**
 * Helper: compare a plain password with a bcrypt hash.
 * @param {string} plainPassword
 * @param {string} storedHash
 * @returns {Promise<boolean>}
 */
async function verifyPassword(plainPassword, storedHash) {
  return bcrypt.compare(plainPassword, storedHash);
}

/**
 * Handle POST /api/auth/register
 *
 * Expected JSON body:
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "password": "StrongPass123!"
 * }
 *
 * Validation order:
 *   1. All three fields must be present and of type 'string'.
 *   2. Name must not be blank after trimming.
 *   3. Email must be trimmed, lower‑cased, and match a simple regex.
 *   4. Password must be at least 12 characters and not exceed bcrypt's 72‑byte limit.
 *   5. Email must not already exist in the database.
 *   6. Password is hashed with bcrypt cost 12.
 *   7. User document is saved.
 *
 * Responses:
 *   201 – success (no password/hash returned).
 *   400 – missing fields, wrong types or invalid data.
 *   409 – duplicate email.
 *   500 – unexpected server error.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    // ---------- 1. Presence + type check ----------
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        error: 'Name, email and password must be strings.'
      });
    }

    // ---------- 2. Trim and normalise ----------
    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();

    // ---------- 3. Name must not be empty ----------
    if (!cleanName) {
      return res.status(400).json({
        error: 'Name cannot be blank or only whitespace.'
      });
    }

    // ---------- 4. Email format validation ----------
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        error: 'Invalid email format. Example: user@example.com'
      });
    }

    // ---------- 5. Password length (>=12 and <=72 bytes) ----------
    if (password.length < 12) {
      return res.status(400).json({
        error: 'Password must be at least 12 characters long.'
      });
    }

    if (Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        error: 'Password exceeds the 72‑byte bcrypt limit.'
      });
    }

    // ---------- 6. Check for existing user ----------
    let userExists = false;
    try {
      const existingUser = await User.findOne({ email: cleanEmail });
      if (existingUser) {
        userExists = true;
      }
    } catch (dbErr) {
      // DB hiccup – treat it as an unexpected error for now.
      console.error('DB error while checking duplicate email:', dbErr.message);
      return next(dbErr);
    }

    if (userExists) {
      return res.status(409).json({
        error: 'An account with this email already exists.'
      });
    }

    // ---------- 7. Hash password with bcrypt (cost 12) ----------
    let hashedPassword;
    try {
      hashedPassword = await bcrypt.hash(password, 12);
    } catch (hashErr) {
      return res.status(500).json({
        error: 'Failed to hash password.'
      });
    }

    // ---------- 8. Create and save new user ----------
    const newUser = new User({
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashedPassword
    });

    try {
      await newUser.save();
    } catch (saveErr) {
      // Mongoose throws a DuplicateKeyError when the unique index on email clashes.
      // We inspect the error code 11000 to give a clean message.
      if (saveErr.code === 11000) {
        return res.status(409).json({
          error: 'An account with this email already exists.'
        });
      }
      return res.status(500).json({
        error: 'Database error while saving user.',
        detail: saveErr.message
      });
    }

    // ---------- 9. Respond without exposing any secret data ----------
    res.status(201).json({
      message: 'User created successfully.',
      userId: newUser.id
    });
  } catch (err) {
    // Any truly unexpected error is forwarded to Express's error‑handling middleware.
    next(err);
  }
}

module.exports = { register, verifyPassword };

module.exports.login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                error: "Invalid email or password format"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select('+passwordHash');

        if (!user || !(await bcrypt.compare(
            password, user.passwordHash
        ))) {
            return res.status(401).json({
                error: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { sub: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: '1h', algorithm: 'HS256' }
        );

        return res.status(200).json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        return res.status(500).json({
            error: "Internal server error"
        });
    }
};