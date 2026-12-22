# Publishing

The Publish button puts a project's site on Vercel: first a staging copy, then, once approved, the live site. Each project gets its own Vercel project.

| Who | Can |
| --- | --- |
| Can edit | Publish to staging, ask to go live |
| Project owner, workspace owner and admins | Also go live, ask for changes, go back to an earlier version |
| Everyone else | See versions and their links |

Going live rebuilds exactly the files that were on staging, not the project as it is now. Sites with tables or forms use the Dev database on staging and the Prod database when live (App → Data).

## Where a site goes

The Publish window has two choices:

- **Studio account:** the shared Vercel account. Everything under "Set up the studio account" is about this one.
- **My Vercel account:** the account of whoever publishes, connected with their own Vercel API key.

Each makes its own Vercel project with its own address, so changing the choice makes a second site and leaves the first alone.

### Your own Vercel key

1. In Vercel, open Account Settings → Tokens (`vercel.com/account/tokens`). Under Scope pick your team, then **All Projects**. A key for one project can't create new sites.
2. In the builder: Publish → My Vercel account, paste the key, Connect.

The key is kept in a cookie in that browser that page code can't read, for 30 days or until the key expires. Disconnect and signing out remove it. It works only for the builder account that connected it. It passes through the builder's server (`src/app/api/vercel`) on its way to Vercel and is not stored there, in Supabase, in the project or in an export. To cancel a key for good, delete it in Vercel.

Differences from the studio account:

- Vercel is the only record of the versions: they are read from labels on its deployments. Teammates see them only with a key for the same Vercel account.
- There is no approval step. The same people can publish to staging and go live as below.
- Going live asks Vercel to build the staged version again with the Prod values.
- A site's text files can be about 4 MB together. Uploads are sent one by one and don't count.

## Set up the studio account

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
