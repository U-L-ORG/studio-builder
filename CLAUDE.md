# Studio Builder: guide for coding sessions

Internal tool for our studio. Developers use it to build sites and web apps by drag and drop, so we spend fewer LLM tokens.

## Rules

- Page content is a JSON tree of blocks (`src/lib/schema.ts`). Every feature must work on that tree. One renderer draws it in the editor and compiles it to exported code.
- Never put secrets in page JSON or exported code. Use `{{ secrets.name }}` references; secrets live in the server-side vault.
- All colors come from CSS tokens in `src/styles/tokens.css` (light and dark). No hard-coded hex in components.
- Layout is a 12-column grid with a column span per breakpoint (desktop, tablet, mobile).
- Respect `prefers-reduced-motion` for every animation.
- Keep it internal: no client-facing flows, no marketplace.

## Build order

See `docs/ROADMAP.md`. Start with P0.

## Commands

`npm run dev` · `npm run typecheck` · `npm test` · `npm run check:export` · `npm run build` · `npm run sync:site` (after changing `src/site/`)

Tests live in `tests/` (Vitest). `check:export` compiles a sample site with every exportable block and typechecks the output. CI (`.github/workflows/ci.yml`) runs all four.
