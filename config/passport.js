import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/User.js';

// Configure GitHub OAuth authentication
export default function configurePassport() {
    passport.use(
        new GitHubStrategy(
            {
                clientID: process.env.GITHUB_CLIENT_ID,
                clientSecret: process.env.GITHUB_CLIENT_SECRET,
                callbackURL: process.env.GITHUB_CALLBACK_URL,
                scope: ['user:email'],
                state: true
            },
            // Verify the GitHub user's identity
            async (accessToken, refreshToken, profile, done) => {
                try {
                    // Check for a returning GitHub user
                    let user = await User.findOne ({
                        githubId: profile.id
                    });
                    if (user) {
                        return done(null, user);
                    }

                    // Request the user's email addresses from GitHub
                    const response = await fetch(
                        'https://api.github.com/user/emails',
                        {
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                                Accept: 'application/vnd.github+json'
                            }
                        }
                    );
                    if (!response.ok) {
                        return done(new Error('Unable to retrieve GitHub emails'));
                    }

                    const emails = await response.json();

                    // Find the user's verified primary email
                    const primaryEmail = emails.find(
                        email => email.primary && email.verified
                    );

                    if (!primaryEmail) {
                        return done(new Error('Verified GitHub email required'));
                    }

                    const email = primaryEmail.email.trim().toLowerCase();

                        // Check for an existing local account
                        user = await User.findOne ({ email });

                        if (user) {
                            // Prevent linking a different GitHub account
                            if (user.githubId && user.githubId !== profile.id) {
                                return done (new Error('GitHub account conflict'));
                            }

                            //Link GitHub to the existing account
                            user.githubId = profile.id;
                            await user.save();
                        } else {
                            // Create a new GitHub-authenticated user
                            user = await User.create ({
                                email,
                                githubId: profile.id
                            });
                        }

                  // Return the authenticated user to Passport
                    return done(null, user);

                } catch (error) {
                    return done(error);
                }
            }
        )
    );
}