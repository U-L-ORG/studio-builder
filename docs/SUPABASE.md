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
6. `supabase/migrations/0006_profile_photo.sql` (profile photos; everything else works without it)
7. `supabase/migrations/0007_test_accounts.sql` (needed before giving anyone a test login)

The second one also creates the private `assets` storage bucket and the access rules.

## 4. Sign-in
People log in with Google, or with an email and password on a computer without their Google account. Nobody can sign up on their own: accounts are made by hand.

- **Turn sign-ups off:** in **Authentication → Sign In / Providers**, turn off **Allow new users to sign up**. Without this, anyone could make an account. Leave the **Email** provider on, because passwords use it.
- **Google:** set it up under **Authentication → Sign In / Providers → Google**, and add `/auth/confirm` on every address the builder runs at to **Authentication → URL Configuration → Redirect URLs** (e.g. `http://localhost:3000/auth/confirm`). People set their password while logged in with Google, so don't turn it off.
- **Add someone:** in **Authentication → Users**, choose **Add user → Create new user**, enter the email of their Google account and a long random password (it works for logging in until they set their own, so never a short one), and tick **Auto Confirm User** (workspace invites only reach confirmed emails). They can then log in with Google.
- **Setting or changing a password:** log in with Google, then choose **Account settings** in the account menu on the projects page. The same steps replace a forgotten one. No email is sent.
- **Password guessing:** Supabase limits log-in tries per network address (150 in 5 minutes by default) but never locks an account, so the builder asks for at least 15 characters. To have Supabase insist on it too, set the minimum password length under **Authentication → Sign In / Providers → Email**.
- **Someone can't get in:** "This Google account doesn't have access" means there is no account with that Google email yet. Add it as above.

### A test login for friends
One login that several people can use to try the builder. It can make and edit projects, but it can't publish, change its password, name or photo, or see other people's emails.

1. Run `supabase/migrations/0007_test_accounts.sql` once, in **SQL Editor → New query**. It has to come first: without it, publishing through the shared account isn't blocked.
2. In **Authentication → Users**, choose **Add user → Create new user**. The email doesn't have to exist. Use a password of at least 15 characters, as the login page is public, and tick **Auto Confirm User**.
3. Mark it as a test account in the SQL Editor, with its email in place of the example. It should say `1 row affected`, or show one row:

```sql
update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data, '{}') || '{"test_account": true}'
where email = 'tester@example.com' returning email;
```

Friends log in with **Use email and password**. Everyone on the login shares its projects and can delete them; for separate projects, make one account per person the same way. Don't add it to your workspace, or share projects with it that friends shouldn't see or change. Never write the email and password in this repo: it is public.

To end the test, delete its projects and then the user. To change the password, make a new test login and delete the old one.

## 5. Run it
Restart `npm run dev`. You'll land on the sign-in page; after signing in, create a project and use **Invite your team** on the projects page to give people every project in the workspace. **Share** inside a project adds someone to that project only (they need to have signed in once).

## Notes
- Pages, theme, CMS items, saved presets and reusable blocks are stored per project. The CMS tables from 0001 aren't used yet.
- Projects and files from the browser-only mode are not moved over automatically.
