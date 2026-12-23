import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { otherPage, otherTheme, ownLook } from "@/lib/looks";
import { parseProject, type Project } from "@/lib/project";
import { SECTIONS } from "@/lib/sections";
import { styleOf } from "@/lib/styles";
import { allTemplates } from "@/lib/templates";
import { BRAND_PALETTES, DEFAULT_THEME, contrastRatio } from "@/lib/theme";
import type { Block } from "@/lib/schema";
import { blk, page, project, root } from "./helpers";

const on = (p: Partial<Project> = {}): Project => {
  const out = project(p);
  out.settings = { ...out.settings, look: { button: "right", start: "site" } };
  return out;
};
const compile = (children: Block[], p = on(), props = {}) => {
  const home = page("/", children);
  return compileSite({ pages: [{ ...home, root: { ...home.root, props } }], project: p, assetPath: (r) => `/assets/${r.slice(6)}.png` }).files;
};
const rule = (css: string, sel: string) => css.split(`:where([data-look="dark"]) ${sel} {`)[1]?.split("}")[0];
const text = (id: string, style = {}) => blk(id, "text", { props: { text: "Hi", style } });
const section = (id: string, style: object, children: Block[] = []) => blk(id, "section", { props: { rows: 4, style }, children });

describe("the other look's colours", () => {
  it("is readable for every brand kit and template", async () => {
    for (const t of [...BRAND_PALETTES.map((p) => ({ ...DEFAULT_THEME, colors: p.colors })), ...(await allTemplates()).map((x) => x.theme)]) {
      const o = otherTheme(t);
      const c = o.colors;
      expect(ownLook(o), JSON.stringify(t.colors)).not.toBe(ownLook(t));
      for (const bg of [c.background, c.surface]) {
        expect(contrastRatio(c.text, bg)!).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(c.muted, bg)!).toBeGreaterThanOrEqual(4.2);
      }
      const was = contrastRatio(t.colors.onAccent, t.colors.accent)!;
      expect(contrastRatio(c.onAccent, c.accent)!, JSON.stringify([t.colors, c])).toBeGreaterThanOrEqual(Math.min(4.5, was));
    }
  });

  it("uses the colours picked by hand, and keeps them when saved", () => {
    const p = on();
    p.theme = { ...p.theme, otherColors: { background: "#001122" } };
    const saved = parseProject(JSON.parse(JSON.stringify(p)));
    expect(saved.settings.look).toEqual({ button: "right", start: "site" });
    expect(otherTheme(saved.theme).colors.background).toBe("#001122");
  });
});

describe("a page in the other look", () => {
  const turn = (...children: Block[]) => otherPage(root(children), DEFAULT_THEME);

  it("darkens pale sections, and keeps strong colours with their words", () => {
    const { root: r } = turn(section("a", { bg: "#f7f1e6" }, [text("t", { color: "#222222" })]), section("b", { bg: "#ffd400" }, [text("u", { color: "#222222" })]));
    const [a, b] = r.children;
    const bg = styleOf(a).bg as string;
    expect(contrastRatio("#ffffff", bg)!).toBeGreaterThan(10);
    expect(contrastRatio(styleOf(a.children[0]).color as string, bg)!).toBeGreaterThanOrEqual(4.5);
    expect(styleOf(b).bg).toBe("#ffd400");
    expect(b.props.ownLook).toBeTruthy();
    expect(styleOf(b.children[0]).color).toBe("#222222");
  });

  it("leaves words on a picture as they are", () => {
    const { root: r } = turn(section("a", { bgImage: "asset:x" }, [text("t", { color: "#111111" })]));
    expect(r.children[0].props.ownLook).toBeTruthy();
    expect(styleOf(r.children[0].children[0]).color).toBe("#111111");
  });

  it("never changes the page it was made from", () => {
    const before = root([section("a", { bg: "#f7f1e6" }, [text("t", { color: "#222222" })])]);
    const copy = structuredClone(before);
    otherPage(before, DEFAULT_THEME);
    expect(before).toEqual(copy);
  });

  it("can be read in every ready-made section", () => {
    const bad: string[] = [];
    for (const s of SECTIONS) {
      const out = otherPage(root([s.build()]), DEFAULT_THEME);
      const walk = (b: Block, g: string) => {
        if (b.props.ownLook) return;
        const val = (v: unknown) => (typeof v !== "string" || !v ? undefined : v.startsWith("theme:") ? out.theme.colors[v.slice(6) as "text"] : v);
        const here = val(styleOf(b).bg) ?? g;
        const color = val(styleOf(b).color);
        if (color && ["heading", "text"].includes(b.type) && (contrastRatio(color, here) ?? 21) < 3) bad.push(`${s.id}: ${color} on ${here}`);
        b.children.forEach((k) => walk(k, here));
      };
      out.root.children.forEach((b) => walk(b, out.theme.colors.background));
    }
    expect(bad).toEqual([]);
  });
});

describe("the switch in the export", () => {
  it("adds nothing to a site without one", () => {
    const files = compile([section("a", { bg: "#f7f1e6" }, [text("t")])], project());
    expect(files["components/LookSwitch.tsx"]).toBeUndefined();
    expect(files["app/globals.css"]).not.toContain("data-look");
    expect(files["app/layout.tsx"]).not.toContain("data-look");
  });

  it("writes both looks, set before the first paint", () => {
    const files = compile([section("a", { bg: "theme:surface" }, [text("t")])]);
    expect(files["app/layout.tsx"]).toContain(`data-look="light" suppressHydrationWarning`);
    expect(files["app/layout.tsx"]).toContain("site-look");
    expect(files["app/layout.tsx"]).toContain(`"float":"right"`);
    expect(files["app/globals.css"]).toContain(`:root[data-look="dark"] {\n  --site-background: #16181d;`);
    expect(files["components/LookSwitch.tsx"]).toContain("localStorage");
  });

  it("is on when a page has the block, without a corner button", () => {
    const files = compile([blk("s", "lookSwitch")], project());
    expect(files["app/page.tsx"]).toContain("<LookSwitch");
    expect(files["app/layout.tsx"]).toContain("data-look");
    expect(files["app/layout.tsx"]).not.toContain("<LookSwitch");
  });

  it("changes only the rules that differ, in place", () => {
    const css = compile([section("a", { bg: "#f7f1e6" }, [text("t"), text("u", { color: "#222222" })])])["app/globals.css"];
    expect(rule(css, ".b-a")).toContain("background: #");
    expect(rule(css, ".b-t__e")).toBeUndefined();
    expect(rule(css, ".b-u__e")).toMatch(/^\n {2}color: #\w{6};\n$/);
  });

  it("lets a page with its own colour have its own dark look", () => {
    const src = compile([text("t")], on(), { bg: "#fbf3e4" })["app/page.tsx"];
    expect(src).toContain(":root:root{--site-background:#fbf3e4}");
    expect(src).toMatch(/:root:root\[data-look=\\"dark\\"\]\{--site-background:#[0-3]/);
  });

  it("swaps the logo for the one for dark backgrounds", () => {
    const p = on();
    p.theme = { ...p.theme, logo: "asset:light", logoDark: "asset:dark" };
    const src = compile([blk("l", "logo")], p)["app/page.tsx"];
    expect(src).toContain(`only-light" src={"/assets/light.png"}`);
    expect(src).toContain(`only-dark" src={"/assets/dark.png"}`);
  });
});
