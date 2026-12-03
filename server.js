import express from 'express';
import dotenv from 'dotenv';
import passport from 'passport';
import session from 'express-session';
import connectDB from './config/connection.js';
import configurePassport from './config/passport.js';
import userRoutes from './routes/userRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();
const PORT = process.env.PORT || 3001;

// Parse incoming JSON requests
app.use(express.json());

// Configure sessions for OAuth state verification
app.use(session({
    secret: process.env.JWT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: 'lax'
    }
}));

// Configure and initialize Passport
configurePassport();
app.use(passport.initialize());

// Mount user authentication routes
app.use('/api/users', userRoutes);
app.use('/api/bookmarks', bookmarkRoutes);

// Connect to MongoDB
await connectDB();

// Test the API connection
app.get('/', (req, res) => {
    res.json({ message: 'Secure Web Portal API is running' });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});