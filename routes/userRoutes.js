import express from 'express';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { signToken } from '../utils/auth.js';

const router = express.Router();

// POST /api/users/register
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate registration data.
        const validEmail = typeof email === 'string' && email.trim();

        const validPassword = typeof password === 'string' &&
            password.length >= 8 &&
            Buffer.byteLength(password, 'utf8') <= 72;

        if (!validEmail || !validPassword) {
            return res.status(400).json({
                error: 'Email and a valid password are required'
            });
        }

        // Normalize the email address.
        const normalizedEmail = email.trim().toLowerCase();

        // Check whether the email is already registered.
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        // Hash the password before saving it.
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create the new user.
        const user = await User.create({
            email: normalizedEmail,
            password: hashedPassword
        });

        // Return user information without exposing the password.
        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id,
                email: user.email
            }
        });

    } catch (error) {
        //Clarify the error for debugging
    console.error('Registration error:', error);
        if (error.code === 11000) {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        res.status(500).json({
            error: 'Registration failed'
        });
    }
});

// POST /api/users/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate login data.
        const validEmail = typeof email === 'string' && email.trim();

        const validPassword = typeof password === 'string' &&
            password.length > 0 &&
            Buffer.byteLength(password, 'utf8') <= 72;

        if (!validEmail || !validPassword) {
            return res.status(400).json({
                error: 'Email and valid password are required'
            });
        }

        // Find the registered user.
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        // Check that the user exists and has a local password.
        if (!user || !user.password) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Compare the submitted password with the stored hash.
        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Generate a JWT using our authentication utility.
        const token = signToken(user);

        res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        res.status(500).json({
            error: 'Login failed'
        });
    }
});

export default router;