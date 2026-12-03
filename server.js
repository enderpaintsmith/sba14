import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/connection.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json());

// User routes
app.use('/api/users', userRoutes);

// Database connection
await connectDB();

// Test route
app.get('/', (req, res) => {
    res.json({
        message: 'Secure Web Portal API is running'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});