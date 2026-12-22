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

## 4. Sign-in
People sign in with an email and a password, or with Google. Nobody can sign up on their own: accounts are made by hand.

- **Turn sign-ups off:** in **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**. Leave the **Email** provider on, because passwords use it. The builder has no sign-up form, but without this anyone could still make an account, with Google too.
- **Add someone:** in **Authentication → Users**, choose **Add user → Create new user**, enter their email and a first password, and tick **Auto Confirm User** (workspace invites only reach confirmed emails). They then change the password from the account menu on the projects page.
- **Google:** set it up under **Authentication → Sign In / Providers → Google**, and add `/auth/confirm` on every address the builder runs at to **Authentication → URL Configuration → Redirect URLs** (e.g. `http://localhost:3000/auth/confirm`). With sign-ups off, Google only lets in people who already have an account with that email.
- **An account without a password:** sign in with Google, then choose **Change password** in the account menu on the projects page.
- **A forgotten password:** with a working email sender, open the person in **Authentication → Users** and choose **Send password recovery**. The link opens the builder and asks for a new password. Their projects stay as they are. Never delete the account to fix a password.

For those links to work, set **Authentication → URL Configuration → Site URL** to where the builder runs, and add `/auth/confirm` on that address to **Redirect URLs**. Supabase's built-in email sender allows only about 2 emails an hour, and only to members of the Supabase organization.

## 5. Run it
Restart `npm run dev`. You'll land on the sign-in page; after signing in, create a project and use **Invite your team** on the projects page to give people every project in the workspace. **Share** inside a project adds someone to that project only (they need to have signed in once).

## Notes
- Pages, theme, CMS items, saved presets and reusable blocks are stored per project. The CMS tables from 0001 aren't used yet.
- Projects and files from the browser-only mode are not moved over automatically.
