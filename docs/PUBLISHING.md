# Publishing

The Publish button puts a project's site on Vercel: first a staging copy, then, once approved, the live site. Each project gets its own Vercel project.

| Who | Can |
| --- | --- |
| Can edit | Publish to staging, ask to go live |
| Project owner, workspace owner and admins | Also go live, ask for changes, go back to an earlier version |
| Everyone else | See versions and their links |

Going live rebuilds exactly the files that were on staging, not the project as it is now. Sites with tables or forms use the Dev database on staging and the Prod database when live (App → Data).

## Set up

The shared team Supabase project already has all of this: the two tables, the `publish` function and its Vercel token. Every copy of the builder that uses that database publishes through them, so agree with the team before changing the function or its secrets. Sites go to the Vercel account the token belongs to.

For a new Supabase project:

1. **Database:** run `supabase/migrations/0005_publishing.sql` in the Supabase SQL editor.
2. **Vercel token:** in Vercel, open Account Settings → Tokens and create one whose scope is the whole team that should hold the sites. A token for a single project can't create new sites.
3. **Secrets:** in Supabase, open Edge Functions → Secrets and add `VERCEL_TOKEN`. For a Vercel team, also add `VERCEL_TEAM_ID` (Team Settings → General).
4. **Function:** create an Edge Function named `publish` with the code in `supabase/functions/publish/index.ts`, and turn **Verify JWT** off: the function checks who is calling itself.

The token stays in Supabase. Never put it in `.env.local`, page content or the code.

## Good to know

- Vercel always makes a new project's first deployment public. So a new site first gets a "Not published yet" page on its public address, and staging copies come after it.
- Vercel may ask people to sign in to Vercel before they can open a staging link. Change it in that Vercel project under Settings → Deployment Protection.
- No domain is needed: a live site gets a free `vercel.app` address. Add your own later in the Vercel project under Settings → Domains, and fill it in under Settings › Search and sharing.
- Password pages stay closed until `SITE_PASSWORD` is set in that Vercel project under Settings → Environment Variables; then publish again.
- Check that your Vercel plan allows commercial sites before putting client work on it.
