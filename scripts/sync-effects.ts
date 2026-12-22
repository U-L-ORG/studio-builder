/**
 * Copies the text of lib/effects/runtime.ts into lib/export/effects-source.ts, so the exported site runs the
 * same code as Preview. Run with `npm run sync:effects` after changing the runtime; a test checks the copy.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { effectsSourceFile } from "../src/lib/effects/source";

const lib = join(process.cwd(), "src/lib");
writeFileSync(join(lib, "export/effects-source.ts"), effectsSourceFile(readFileSync(join(lib, "effects/runtime.ts"), "utf8")));
