/** export/effects-source.ts for a given runtime.ts: its text as a string, with a note for people reading the exported site. */
export function effectsSourceFile(runtime: string): string {
  const code = runtime.replace(/\r\n/g, "\n").replace(/^\/\*\*[\s\S]*?\*\/\n/, '/**\n * Moves everything on the page that has data-fx ("slot:id:amount"): backgrounds, sections that hold still,\n * pictures, mouse effects. Off when the visitor asks for reduced motion.\n */\n');
  return `// Made by \`npm run sync:effects\` from lib/effects/runtime.ts. Don't edit.\nexport const EFFECTS_RUNTIME = ${JSON.stringify(code)};\n`;
}
