# LearnSpace Global
A responsive educational website starter with subject tiles, sample quizzes, a quick arithmetic game, an AI tutor endpoint, email OTP authentication, and authenticator-app TOTP MFA.

Start with `SETUP.md`. Deployment is split: GitHub Pages hosts the public static website; Supabase handles authentication/MFA and the optional AI Edge Function. A public website URL is created only after you publish the repository.

**Security note:** use only the Supabase public anon/publishable key in the browser. Never expose service-role keys or AI provider keys. This starter has not undergone a security audit.
