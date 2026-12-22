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
People log in with Google, and nothing else. Nobody can sign up on their own: accounts are made by hand.

- **Turn sign-ups off:** in **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**. Without this, anyone with a Google account could get in.
- **Google:** set it up under **Authentication → Sign In / Providers → Google**, and add `/auth/confirm` on every address the builder runs at to **Authentication → URL Configuration → Redirect URLs** (e.g. `http://localhost:3000/auth/confirm`). Google is the only way in, so don't turn it off.
- **Add someone:** in **Authentication → Users**, choose **Add user → Create new user**, enter the email of their Google account and any long random password (Supabase asks for one, the builder never uses it), and tick **Auto Confirm User** (workspace invites only reach confirmed emails). They can then log in with Google.
- **Someone can't get in:** "This Google account doesn't have access" means there is no account with that Google email yet. Add it as above.

## 5. Run it
Restart `npm run dev`. You'll land on the sign-in page; after signing in, create a project and use **Invite your team** on the projects page to give people every project in the workspace. **Share** inside a project adds someone to that project only (they need to have signed in once).

## Notes
- Pages, theme, CMS items, saved presets and reusable blocks are stored per project. The CMS tables from 0001 aren't used yet.
- Projects and files from the browser-only mode are not moved over automatically.
