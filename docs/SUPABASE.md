# Setting up Supabase

Without these steps Studio Builder runs as before: one project, saved in your browser. With them you get accounts, shared projects, live editing, comments, and files stored for the whole team.

## 1. Create the project
1. At supabase.com, create a project (any region near the studio).
2. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.

## 2. Add the keys
Create `.env.local` in the repo root (it is git-ignored):

```
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
```

The service-role key is not needed and should not go in this file.

## 3. Create the tables
Run all the migrations, in order, either with the Supabase CLI (`supabase link`, then `supabase db push`) or by pasting each file into **SQL Editor → New query**:

1. `supabase/migrations/0001_init.sql`
2. `supabase/migrations/0002_accounts_collab.sql`
3. `supabase/migrations/0003_table_grants.sql` (without it, signed-in users get "permission denied for table")
4. `supabase/migrations/0004_team_workspaces.sql` (team workspaces, folders, archive; gives everyone a workspace and moves their projects into it)

5. `supabase/migrations/0005_publishing.sql` (publishing to Vercel; the shared team database already has it, see docs/PUBLISHING.md)

The second one also creates the private `assets` storage bucket and the access rules.

## 4. Sign-in emails
In **Authentication → URL Configuration**:
- **Site URL**: where the builder runs (e.g. `http://localhost:3000`, later your deployed URL).
- **Redirect URLs**: add `http://localhost:3000/auth/confirm` and `http://localhost:3000/auth/callback`, and the same paths on your deployed URL.

The emailed link works in whichever browser opens it (Gmail often opens links in a different browser).

Keep it internal: once everyone has an account, turn off **Authentication → Providers → Email → Allow new users to sign up**, and invite new staff from **Authentication → Users**. Supabase's built-in email sender allows only about 2 emails an hour for the whole project. For a team, set up SMTP under **Authentication → Emails** (e.g. Resend or your mail provider); that also lets you edit the email text.

**Sign in with Google** (no email sender or domain needed): create an OAuth client of type "Web application" at https://console.cloud.google.com/auth/clients with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`, then paste its ID and secret into **Authentication → Sign In / Providers → Google**. The button shows on the sign-in page once Google is on. While the Google app is in "Testing", add each person under **Audience → Test users**.

## Temporary: local Admin Login (remove before the live version)
For `npm run dev` on localhost only, the sign-in page shows an **Admin Login** button (email + password). The server checks them against `.env.local` and opens the local editor at `/local`, which saves to this browser, not to Supabase (no shared projects, live editing or comments there):

```
DEV_ADMIN_EMAIL=<your email>
DEV_ADMIN_PASSWORD=<a password you choose>
```

Changing either value signs the old login out. The button is not in production builds, and `/auth/dev-login` and `/local` answer 404 there. Never commit `.env.local`. To remove it: delete `src/app/auth/dev-login/`, `src/app/local/`, `src/lib/cloud/dev-admin.ts`, the Admin Login part of `src/app/login/LoginForm.tsx` and the line in `src/middleware.ts` (both marked TEMPORARY), this section, and the two lines from `.env.example` and `.env.local`.

## 5. Run it
Restart `npm run dev`. You'll land on the sign-in page; after signing in, create a project and use **Invite your team** on the projects page to give people every project in the workspace. **Share** inside a project adds someone to that project only (they need to have signed in once).

## Notes
- Pages, theme, CMS items, saved presets and reusable blocks are stored per project. The CMS tables from 0001 aren't used yet.
- Projects and files from the browser-only mode are not moved over automatically.
