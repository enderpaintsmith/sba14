
# SBA14 — Secure Web Portal

## Overview

A secure backend API built with Node.js, Express, and MongoDB that allows users to register, log in, authenticate through GitHub, and manage private bookmarks.

This project demonstrates authentication, authorization, password hashing, JWT-based route protection, OAuth integration, and database relationships.

## Technologies Used

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- bcrypt
- JSON Web Tokens (JWT)
- Passport.js
- GitHub OAuth 2.0
- Express Session
- dotenv
- Postman
- Git and GitHub

## Features

- User registration with hashed passwords
- Email and password authentication
- GitHub OAuth authentication
- Account linking through verified GitHub email addresses
- JWT generation and verification
- Protected bookmark routes
- Full bookmark CRUD functionality
- User-specific bookmark ownership
- Input validation and error handling
- Environment variable protection

## Project Structure

    sba14/
    ├── config/
    │   ├── connection.js
    │   └── passport.js
    ├── models/
    │   ├── User.js
    │   └── Bookmark.js
    ├── routes/
    │   ├── userRoutes.js
    │   └── bookmarkRoutes.js
    ├── utils/
    │   └── auth.js
    ├── .env
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── README.md
    └── server.js

The .env file is stored locally and excluded from Git.

## Installation

Clone the repository:

    git clone https://github.com/enderpaintsmith/sba14.git

Navigate into the project:

    cd sba14

Install dependencies:

    npm install

Create a local .env file containing:

    PORT=3001
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=your_jwt_secret
    GITHUB_CLIENT_ID=your_github_client_id
    GITHUB_CLIENT_SECRET=your_github_client_secret
    GITHUB_CALLBACK_URL=http://localhost:3001/api/users/auth/github/callback

Start the development server:

    npm run dev

The API runs at:

http://localhost:3001

## API Endpoints

### User Authentication

- POST /api/users/register — Register a new user
- POST /api/users/login — Authenticate a user and return a JWT
- GET /api/users/auth/github — Initiate GitHub authentication
- GET /api/users/auth/github/callback — Complete GitHub authentication and return a JWT

### Protected Bookmark Routes

- POST /api/bookmarks — Create a bookmark
- GET /api/bookmarks — Retrieve the authenticated user's bookmarks
- GET /api/bookmarks/:id — Retrieve an individual bookmark
- PUT /api/bookmarks/:id — Update a bookmark
- DELETE /api/bookmarks/:id — Delete a bookmark

All bookmark routes require an Authorization header:

    Authorization: Bearer YOUR_TOKEN

## Database Models

### User

- email — Unique user email address
- password — Hashed password for local authentication
- githubId — GitHub account identifier for OAuth authentication

### Bookmark

- title — Bookmark title
- url — Bookmark URL
- description — Optional description
- user — ObjectId referencing the bookmark owner
- createdAt — Bookmark creation date

## Security Implementation

Passwords are hashed using bcrypt before being stored in MongoDB.

JSON Web Tokens are signed using an environment variable and are set to expire after one hour. Authentication middleware verifies tokens before allowing access to protected routes.

Bookmark queries include the authenticated user's ID to prevent users from accessing, updating, or deleting resources belonging to another account.

GitHub OAuth uses Passport.js, verified GitHub email addresses, and OAuth state validation.

Sensitive credentials are stored in a local .env file and excluded from version control.

## Testing

The API was tested using curl, Postman, and browser-based GitHub authentication.

Successful tests included:

- MongoDB connection
- Local user registration
- Duplicate registration prevention
- Local user login
- GitHub OAuth login
- Postman login
- Authenticated bookmark retrieval
- Individual bookmark retrieval
- Bookmark updates
- Bookmark deletion
- Verification of deleted bookmarks
- Rejection of requests without a JWT
- Rejection of invalid JWTs
- Prevention of unauthorized bookmark retrieval
- Prevention of unauthorized bookmark updates
- Prevention of unauthorized bookmark deletion

Cross-user authorization tests returned 404 Not Found, preventing unauthorized users from accessing another user's private resources.


## Documentation and References

### Node.js and Express

- https://nodejs.org/api/esm.html
- https://nodejs.org/api/buffer.html
- https://expressjs.com/en/guide/routing.html
- https://expressjs.com/en/guide/using-middleware.html
- https://expressjs.com/en/guide/writing-middleware.html
- https://expressjs.com/en/guide/error-handling.html
- https://expressjs.com/en/resources/middleware/session.html

### MongoDB and Mongoose

- https://mongoosejs.com/docs/connections.html
- https://mongoosejs.com/docs/guide.html
- https://mongoosejs.com/docs/schematypes.html
- https://mongoosejs.com/docs/validation.html
- https://mongoosejs.com/docs/models.html
- https://mongoosejs.com/docs/api/model.html
- https://mongoosejs.com/docs/tutorials/findoneandupdate.html
- https://www.mongodb.com/docs/manual/data-modeling/
- https://www.mongodb.com/docs/manual/core/index-unique/

### Authentication and Security

- https://www.npmjs.com/package/bcrypt
- https://www.npmjs.com/package/jsonwebtoken
- https://jwt.io/introduction
- https://www.passportjs.org/
- https://www.passportjs.org/packages/passport-github2/
- https://www.passportjs.org/concepts/authentication/
- https://docs.github.com/en/rest/users/emails
- https://www.npmjs.com/package/dotenv
- https://git-scm.com/docs/gitignore

### JavaScript and HTTP

- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/trim
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/split
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Authorization
- https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status

## Author

Daniel Birnbaum

Per Scholas — Software Development w/AI Tools

Cohort 2026-RTT-44
