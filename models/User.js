import mongoose from 'mongoose';

// Support both local and GitHub authentication.
const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String
    },
    githubId: {
        type: String
    }
});

const User = mongoose.model('User', userSchema);

export default User;