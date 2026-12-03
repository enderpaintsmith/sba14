import jwt from 'jsonwebtoken';

//Generate a JWT for an authenticated user
export function signToken(user) {
    return jwt.sign(
        { id: user._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: '1h', algorithm: 'HS256' }
    );
}

// Middleware to protect private routes
export function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    // Check for an authorization token
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Authentication required'
        });
    }

    const token = authHeader.split(' ')[1];

    try {
        // Verify the token
        req.user = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256']
        });
    } catch (error) {
        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }

    // Continue to the protected route
    next();
}