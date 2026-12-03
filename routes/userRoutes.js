import express from 'express';
import bcrypt from 'bcrypt';
import passport from 'passport';
import User from '../models/User.js';
import { signToken } from '../utils/auth.js';

const router = express.Router();

// POST /api/users/register
router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate registration data
        // Ensure the email is the correct type (string)
        const validEmail = typeof email === 'string' &&
            email.trim().length > 0;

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

        // Check whether the email is already registered
        // before hashing the password and creating a new user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                error: 'Email already registered'
            });
        }

        // Hash the password before saving it
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create the new user.
        const user = await User.create({
            email: normalizedEmail,
            password: hashedPassword
        });

        // Return user information without exposing the password
        // Manually selecting values from user schema
        res.status(201).json({
            message: 'User registered successfully',
            user: {
                id: user._id,
                email: user.email
            }
        });

    } catch (error) {
        // Two registration requests could pass the initial email
        // check. MongoDB's unique index prevents
        // duplicate emails from being saved in the database
        // We use duplicate Key Violation code: 11000
        console.error('Registration error:', error);
        //Prevent Duplicate registration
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
        const validEmail = typeof email === 'string' &&
            email.trim().length > 0;
        // Validate password length and enforce bcrypt's 72-byte limit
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

        // Check that the user exists and has a local password
        // Throw generic error
        if (!user || !user.password) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Compare the submitted password with the stored hash
        // Checks against salt and cost info in hash
        const passwordMatches = await bcrypt.compare(
            password,
            user.password
        );
        if (!passwordMatches) {
            return res.status(401).json({
                error: 'Invalid email or password'
            });
        }

        // Generate a JWT using our authentication utility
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
// Redirect the user to GitHub for authentication
router.get('/auth/github',
    passport.authenticate('github', {
        session: false
    })
);

//Handle GitHub's callback after authentication
//session false disables persistent Passport login
// because we are using JWTs
// failWithError: true passes authentication failure to error
// handling middleware
router.get('/auth/github/callback',
    passport.authenticate('github', {
        session: false,
        failWithError: true
    }),
    (req, res) => {
        // Generate a JWT for the authenticated GitHub user
        const token = signToken(req.user);

        res.status(200).json({
            message: 'GitHub login successful',
            token
        });
    },
    (error, req, res, next) => {
        // Handle unsuccessful GitHub authentication
        console.error('GitHub authentication error:', error.message);

        res.status(401).json({
            error: 'GitHub authentication failed'
        });
    }
);

export default router;