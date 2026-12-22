import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

/** React suspends on these until the file is there, which swaps the whole screen for app/loading.tsx. */
it("no component renders a stylesheet link with a precedence", () => {
  const files = readdirSync("src/components", { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".tsx"));
  expect(files.length).toBeGreaterThan(20);
  expect(files.filter((f) => /<link[^>]*rel="stylesheet"[^>]*precedence=/.test(readFileSync(join("src/components", f), "utf8")))).toEqual([]);
});
