# LearnSpace Global — free deployment and security setup

This project is a static website for GitHub Pages. Authentication and real two-step verification are handled by Supabase; AI keys stay on the Supabase server in an Edge Function. GitHub Pages alone cannot securely run private API keys or provide authentication.

## 1. Create a Supabase project
1. Open https://supabase.com/ in Safari and create a free project.
2. In **Authentication → Providers → Email**, make sure Email is enabled. Configure email OTP and your email templates as needed. Supabase's free email service has sending limits and is intended for testing; for a public launch you may need a verified custom SMTP provider.
3. In **Authentication → URL Configuration**, add your future GitHub Pages URL to **Site URL** and **Redirect URLs**. Example: `https://YOUR-GITHUB-USERNAME.github.io/YOUR-REPOSITORY/`.
4. In **Project Settings → API**, copy the Project URL and the public anon/publishable key. Do NOT copy the service-role key.
5. In Supabase **Authentication → Multi-Factor Authentication**, enable TOTP. The app requires email OTP first and then an authenticator-app TOTP code. First successful login enrolls an authenticator; subsequent logins require its code.

## 2. Publish the website on GitHub Pages (iPhone-friendly)
1. Extract this ZIP using the Files app on your iPhone.
2. In Safari, open GitHub and create a **Public** repository named `learnspace` (or another name you choose).
3. Open the repository → **Add file → Upload files**. Upload `index.html`, `SETUP.md`, and the `supabase` folder from the extracted project. If mobile upload does not preserve folders, create `supabase/functions/learn/` and upload `index.ts` there; these function files are for the backend deployment, not GitHub Pages.
4. Commit the files to the `main` branch.
5. Repository → **Settings → Pages** → Build and deployment: choose **Deploy from a branch**, branch `main`, folder `/(root)`, then Save.
6. GitHub will show the public URL, usually `https://YOUR-GITHUB-USERNAME.github.io/learnspace/`.
7. Add that exact URL (and its trailing-slash form) to Supabase Authentication → URL Configuration.
8. Open your site and enter the Supabase Project URL and public anon key in the connection screen. They are saved in that browser only.

## 3. Enable the AI tutor (optional; keep keys private)
The AI tutor uses a Supabase Edge Function. GitHub Pages cannot safely store provider keys.

1. Install/use the Supabase CLI on a computer, or use a trusted deployment workflow to deploy `supabase/functions/learn/index.ts` to your Supabase project as a function named `learn`.
2. In Supabase → Edge Functions → Secrets, add `GEMINI_API_KEY` and/or `GROQ_API_KEY`. Get keys directly from the provider's official developer site and check its current free-tier limits and age/terms requirements. Never put these keys in `index.html`, GitHub, or a public repository.
3. Deploy the function. Keep JWT verification enabled so signed-in users are required.
4. Return to the website and ask the AI tutor a question. If it says the AI is not configured, check that the function is deployed and at least one provider secret is set.

## 4. Important security and child-safety notes
- This is a starter project, not a certified or audited production service. Test sign-up, email OTP, authenticator enrollment, sign-out, and recovery before inviting anyone.
- Store authenticator recovery codes safely. If a user loses their authenticator, an administrator must use a carefully designed identity-verification and account-recovery process; do not disable MFA casually.
- Do not collect a child's full name, exact birth date, address, school name, or other unnecessary personal details. Before opening this to children, add a clear privacy notice, parental consent where legally required, moderation/reporting, deletion and support processes, and review applicable Indian child-data and privacy rules.
- Quiz points and grade/board preferences in this starter are stored in the current browser's local storage, not synced securely between devices. Do not treat them as official records.
- GitHub Pages is public hosting. Never upload passwords, private keys, service-role keys, database secrets, or personal student data into the repository.
