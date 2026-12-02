import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/connection.js';

// Load environment variables

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

//Middleware to parse incoming JSON request bodies
app.use(express.json());

//Connect to MongoDB before starting the server
await connectDB();

//Basic route to verify that API is running
app.get('/', (req, res) => {
    console.log (`Server running at http://localhost:${PORT}`);

});