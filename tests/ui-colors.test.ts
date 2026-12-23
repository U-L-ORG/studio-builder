import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DEFAULT_COLORS, FIRST_PAINT, UI_COLOR_SETS, readColors } from "@/lib/ui-colors";

describe("the builder's own colours", () => {
  it("reads two plain hex colours and nothing else", () => {
    expect(readColors({ base: "#ABCDEF", accent: "#123456", extra: 1 })).toEqual({ base: "#abcdef", accent: "#123456" });
    for (const bad of [null, undefined, "x", {}, { base: "#fff", accent: "#123456" }, { base: "red", accent: "#123456" }, { base: "#123456;x", accent: "#123456" }]) expect(readColors(bad)).toBeNull();
    for (const s of UI_COLOR_SETS) expect(readColors(s)).toEqual({ base: s.base, accent: s.accent });
  });

  it("has the same standard colours as tokens.css", () => {
    const css = readFileSync("src/styles/tokens.css", "utf8");
    expect(css).toContain(`--ui-base: ${DEFAULT_COLORS.base}; --ui-accent: ${DEFAULT_COLORS.accent};`);
  });

  it("puts the stored look on the page before the first paint, and survives damaged storage", () => {
    const run = (stored: Record<string, string>) => {
      const set: Record<string, string> = {};
      const dataset: Record<string, string> = {};
      const document = { documentElement: { dataset, style: { setProperty: (k: string, v: string) => (set[k] = v) } } };
      new Function("document", "localStorage", FIRST_PAINT)(document, { getItem: (k: string) => stored[k] ?? null });
      return { ...set, ...dataset };
    };
    expect(run({ "sb:appearance": "light", "sb:colors": '{"base":"#17304f","accent":"#ff9d5c"}' })).toEqual({ theme: "light", "--ui-base": "#17304f", "--ui-accent": "#ff9d5c" });
    expect(run({ "sb:colors": "{broken" })).toEqual({});
    expect(run({ "sb:colors": '{"base":"url(x)","accent":"#ff9d5c"}' })).toEqual({});
    expect(run({})).toEqual({});
  });
});
