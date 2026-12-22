# Site components

These files run in two places: the editor draws blocks with them, and the export copies them into the
site's `components/` folder as they are. So keep them plain React with no `@/` imports (only React and each other).

After changing one, run `npm run sync:site`. It rewrites `src/lib/export/site-sources.ts`, which the
export reads; a test fails when the two differ.
