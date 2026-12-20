import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { PageSchema, type Block, type Page } from "@/lib/schema";
import { TEMPLATES } from "@/lib/templates";
import { layoutCells } from "@/lib/cells";
import { project } from "./helpers";

const ids = (b: Block): string[] => [b.id, ...b.children.flatMap(ids)];

describe("starter templates", () => {
  for (const t of TEMPLATES) {
    const pages: Page[] = t.pages.map((p, i) => ({ id: `p${i}`, name: p.name, route: p.route, access: "public", roles: [], root: p.build() }));

    it(`${t.id}: pages are valid, start at Home and use distinct addresses`, () => {
      expect(t.pages[0].route).toBe("/");
      expect(new Set(t.pages.map((p) => p.route)).size).toBe(t.pages.length);
      for (const p of pages) expect(() => PageSchema.parse(p)).not.toThrow();
    });

    it(`${t.id}: every block fits its section and none overlap`, () => {
      for (const p of pages)
        for (const s of p.root.children) {
          const rows = Number(s.props.rows);
          const cells = [...layoutCells(s, "desktop").values()];
          for (const c of cells) {
            expect(c.col + c.w - 1, `${p.name}: a block is past the last column`).toBeLessThanOrEqual(18);
            expect(c.row + c.h - 1, `${p.name}: a block is below its section (${rows} rows)`).toBeLessThanOrEqual(rows);
          }
          for (let i = 0; i < cells.length; i++)
            for (let j = i + 1; j < cells.length; j++) {
              const a = cells[i], b = cells[j];
              const apart = a.col + a.w <= b.col || b.col + b.w <= a.col || a.row + a.h <= b.row || b.row + b.h <= a.row;
              expect(apart, `${p.name}: blocks overlap`).toBe(true);
            }
        }
    });

    it(`${t.id}: every block has its own mobile spot and they don't collide`, () => {
      for (const p of pages)
        for (const s of p.root.children) {
          const cells = layoutCells(s, "mobile");
          for (const b of s.children) {
            expect(b.place?.mobile, `${p.name}: a block has no mobile spot`).toBeTruthy();
            expect(cells.get(b.id), `${p.name}: mobile spots collide`).toEqual(b.place!.mobile);
          }
        }
    });

    it(`${t.id}: builds fresh ids each time`, () => {
      const a = ids(t.pages[0].build()).filter((x) => x !== "root");
      const b = new Set(ids(t.pages[0].build()));
      expect(a.some((x) => b.has(x))).toBe(false);
    });

    it(`${t.id}: exports without warnings`, () => {
      const out = compileSite({ pages, project: project({ theme: t.theme }), assetPath: () => null });
      expect(out.warnings).toEqual([]);
    });
  }
});

describe("brand kit logo", () => {
  const logoPage = (props: Record<string, unknown> = {}): Page => {
    const root = TEMPLATES[0].pages[0].build();
    const nav = root.children[0];
    const logo = nav.children.find((b) => b.type === "logo")!;
    logo.props = { ...logo.props, ...props };
    return { id: "p0", name: "Home", route: "/", access: "public", roles: [], root };
  };
  const theme = (extra: Record<string, string>) => ({ ...TEMPLATES[0].theme, ...extra });

  it("exports the brand name while there is no logo image", () => {
    const out = compileSite({ pages: [logoPage()], project: project({ theme: theme({}) }), assetPath: () => null });
    expect(Object.values(out.files).join("\n")).toContain('"Olive & Ember"');
    // Only Home is exported here, so its links to the other pages warn; nothing about the logo does.
    expect(out.warnings.filter((w) => !/isn't a page/.test(w))).toEqual([]);
  });

  it("exports the logo file, and the dark version where a block asks for it", () => {
    const t = theme({ logo: "asset:main", logoDark: "asset:dark" });
    const assetPath = (ref: string) => `/assets/${ref.slice(6)}.png`;
    const main = compileSite({ pages: [logoPage()], project: project({ theme: t }), assetPath });
    expect(main.usedAssets).toContain("asset:main");
    const dark = compileSite({ pages: [logoPage({ version: "dark" })], project: project({ theme: t }), assetPath });
    expect(dark.usedAssets).toContain("asset:dark");
  });
});
