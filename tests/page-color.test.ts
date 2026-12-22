import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { pageTheme, pageVars } from "@/lib/page-color";
import { parseProject } from "@/lib/project";
import { boxStyle } from "@/lib/styles";
import { BRAND_PALETTES, DEFAULT_THEME, contrastRatio } from "@/lib/theme";
import { blk, page, project, root } from "./helpers";

const withBg = (bg: string) => ({ ...root(), props: { bg } });

describe("page background", () => {
  it("leaves pages without a colour exactly as they were", () => {
    expect(pageTheme(DEFAULT_THEME, root())).toBe(DEFAULT_THEME);
    // Even hard to read colours, when they were picked by hand.
    const low = { ...DEFAULT_THEME, colors: { ...DEFAULT_THEME.colors, background: "#222222" } };
    expect(pageTheme(low, root())).toBe(low);
  });

  it("keeps the text on a light colour and swaps it on a dark one", () => {
    const light = pageTheme(DEFAULT_THEME, withBg("#fdf3e0"));
    expect(light.colors).toEqual({ ...DEFAULT_THEME.colors, background: "#fdf3e0" });
    const dark = pageTheme(DEFAULT_THEME, withBg("theme:dark"));
    expect(dark.colors.background).toBe("#16181d");
    expect(dark.colors.text).toBe("#ffffff");
  });

  it("is always readable, whatever the colour and the brand kit", () => {
    const steps = ["00", "33", "66", "99", "cc", "ff"];
    for (const { colors } of BRAND_PALETTES)
      for (const r of steps) for (const g of steps) for (const b of steps) {
        const t = pageTheme({ ...DEFAULT_THEME, colors }, withBg(`#${r}${g}${b}`)).colors;
        expect(contrastRatio(t.text, t.background)!, `${r}${g}${b}`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(t.muted, t.background)!, `${r}${g}${b}`).toBeGreaterThanOrEqual(3);
      }
  });

  it("gives a light box on a dark page dark text again", () => {
    const dark = pageTheme(DEFAULT_THEME, withBg("#000000"));
    expect(boxStyle({ bg: "#ffffff" }, dark)["--fg"]).toBe(DEFAULT_THEME.colors.text);
    expect(boxStyle({ bg: "#ffffff" }, DEFAULT_THEME)["--fg"]).toBeUndefined();
    expect(boxStyle({ bg: "theme:surface" }, dark)["--fg"]).toBe("var(--site-onDark)");
  });

  it("keeps buttons visible on a page in the accent colour", () => {
    expect(pageVars(pageTheme(DEFAULT_THEME, withBg("theme:accent")))["--btn-bg"]).toBe("var(--site-text)");
  });

  it("falls back to the site's colour when a saved swatch is gone", () => {
    expect(pageTheme(DEFAULT_THEME, withBg("swatch:gone"))).toBe(DEFAULT_THEME);
  });
});

describe("page background in the export", () => {
  const compile = (pages: ReturnType<typeof page>[], p = project()) => compileSite({ pages, project: p, assetPath: () => null }).files;
  const text = () => blk("t", "text", { props: { text: "Hi" } });

  it("colours only the page that has one", () => {
    const about = page("/about", [text()], "About");
    const files = compile([page("/", []), { ...about, root: { ...about.root, props: { bg: "#101010" } } }]);
    expect(files["app/about/page.tsx"]).toContain(":root:root{--site-background:#101010;");
    expect(files["app/about/page.tsx"]).toContain("--site-text:#ffffff");
    expect(files["app/page.tsx"]).not.toContain("<style>");
    expect(files["app/globals.css"]).toContain("--site-background: #ffffff;");
  });

  it("puts the whole site's colour in globals.css", () => {
    const p = project();
    p.theme = { ...p.theme, autoText: true, colors: { ...p.theme.colors, background: "#101010" } };
    const files = compile([page("/", [text()])], parseProject(JSON.parse(JSON.stringify(p))));
    expect(files["app/globals.css"]).toContain("--site-background: #101010;");
    expect(files["app/globals.css"]).toContain("--site-text: #ffffff;");
    expect(files["app/page.tsx"]).not.toContain("<style>");
  });

  it("can't break out of the style tag", () => {
    const home = page("/", [text()]);
    const out = compile([{ ...home, root: { ...home.root, props: { bg: "red;}</style><script>" } } }])["app/page.tsx"];
    expect(out).not.toContain("</style><script>");
  });
});
