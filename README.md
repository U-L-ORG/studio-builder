# Studio Builder

Internal drag-and-drop builder for our studio's websites and web apps. Goal: build pages and apps from presets and templates instead of spending LLM tokens.

Design reference (boards for editor, app mode, integrations, motion, CMS, settings, collaboration, elements, QA review):
https://claude.ai/artifact/KJmiNCtHpMFgZcwG5NZAo7

## Run

```bash
git clone https://github.com/U-L-ORG/studio-builder.git
cd studio-builder
npm install
cp .env.example .env.local   # fill in Supabase values
npm run dev
```

Open http://localhost:3000.

Without `.env.local` the app still runs, with one project kept in your browser.

## Working together

The team shares one Supabase database, so everyone's app shows the same projects. Get the two `.env.local` values from a teammate (never commit them), and ask to be invited to the workspace with the email you sign in with.

- Work on your own branch, then open a pull request into `main`.
- `main` should always run: `npm run typecheck` and `npm test` before merging. CI runs these plus `npm run check:export` and `npm run build` on every pull request.

## Database

The shared database is already set up. Don't run `supabase db push` against it: the migrations were run by hand, so it would try to run them all again. Agree with the team before running a new migration, since it affects everyone straight away.

For a database of your own, follow `docs/SUPABASE.md`.

## Stack

Next.js (App Router) · TypeScript · Supabase (auth, Postgres, realtime) · Zustand · dnd-kit · Yjs (live editing) · Zod

## Docs

- `docs/SPEC.md`: what the builder must do
- `docs/ARCHITECTURE.md`: data model and how the editor works
- `docs/CONTACT-FORMS.md`: setting up contact forms and their emails
- `docs/ROADMAP.md`: build order, P0 first
- `CLAUDE.md`: guide for coding sessions
