/** Copies src/site into src/lib/export/site-sources.ts, where the export takes the files from. Run with `npm run sync:site`. */
import { writeFileSync } from "node:fs";
import { siteSources } from "./site-sources";

writeFileSync("src/lib/export/site-sources.ts", siteSources());
console.log("Wrote src/lib/export/site-sources.ts.");
