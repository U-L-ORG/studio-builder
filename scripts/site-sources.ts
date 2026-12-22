import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** The contents site-sources.ts should have: every file of src/site as text. Also used by the test that compares them. */
export function siteSources(): string {
  const dir = join(process.cwd(), "src/site");
  const quote = (s: string) => `\`${s.replace(/\r\n/g, "\n").replace(/[\\`]|\$\{/g, "\\$&")}\``;
  const files = readdirSync(dir)
    .filter((f) => /\.tsx?$/.test(f))
    .sort()
    .map((f) => `  ${JSON.stringify(f)}: ${quote(readFileSync(join(dir, f), "utf8"))},`);
  return `/** Generated from src/site by \`npm run sync:site\`. Don't edit it here. */\nexport const SITE_SOURCES = {\n${files.join("\n")}\n} as const;\n`;
}
