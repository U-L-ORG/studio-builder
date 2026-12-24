import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { PageSchema, type Block, type Page } from "@/lib/schema";
import { SECTIONS, SECTION_KINDS, SECTORS, filterSections, lookOf, sectionIndex, withBrand } from "@/lib/sections";
import { allTemplates } from "@/lib/templates";
import { layoutCells, overlaps, sectionRows } from "@/lib/cells";
import { flatten } from "@/lib/tree";
import { makeBlock } from "@/lib/blocks";
import { project, root } from "./helpers";

const TEMPLATES = await allTemplates();

const pageOf = (s: Block): Page => ({ id: "p0", name: "Home", route: "/", access: "public", roles: [], root: root([s]) });
/** Every colour a block sets on itself, hover included. */
const colours = (b: Block) =>
  [b.props.style, b.props.hover].flatMap((o) => (o && typeof o === "object" ? Object.entries(o) : [])).filter(([k, v]) => /^(bg|fg|color|border|borderColor)$/.test(k) && v);

/** Photos, addresses and databases the person still has to fill in. */
const WAITS = /has no photos|has no address|has no booking link|has no email address|reads your database|^Contact forms save/;

describe("ready-made sections", () => {
  it("has several designs of every kind, each with its own id", () => {
    for (const k of SECTION_KINDS) expect(SECTIONS.filter((s) => s.kind === k).length, k).toBeGreaterThanOrEqual(4);
    expect(new Set(SECTIONS.map((s) => s.id)).size).toBe(SECTIONS.length);
  });

  for (const s of SECTIONS) {
    describe(s.id, () => {
      const section = s.build();

      it("is a valid section with whole squares, inside its rows and columns", () => {
        expect(section.type).toBe("section");
        expect(() => PageSchema.parse(pageOf(section))).not.toThrow();
        for (const b of section.children) {
          const c = b.place!.desktop!;
          expect(c.col + c.w - 1, `${b.type} is past the last column`).toBeLessThanOrEqual(18);
          expect(c.row + c.h - 1, `${b.type} is below the section`).toBeLessThanOrEqual(Number(section.props.rows));
          expect(b.place!.mobile, `${b.type} has no phone spot`).toBeTruthy();
          expect(b.place!.mobile!.col + b.place!.mobile!.w - 1, `${b.type} is too wide on phones`).toBeLessThanOrEqual(6);
        }
      });

      it("has no overlapping blocks on desktop or phones, unless it is made of layers", () => {
        if (section.props.layered) return;
        for (const bp of ["desktop", "mobile"] as const) {
          const spots = section.children.map((b) => b.place![bp]!);
          spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => expect(overlaps(a, b), `${bp}: ${JSON.stringify([a, b])}`).toBe(false)));
          expect([...layoutCells(section, bp).values()]).toEqual(expect.arrayContaining(spots));
        }
      });

      it("takes every colour from the brand kit", () => {
        for (const b of flatten(section)) for (const [k, v] of colours(b)) expect(v, `${b.type} ${k}`).toMatch(/^theme:/);
      });

      it("builds fresh ids each time and exports without warnings", () => {
        const ids = new Set(flatten(section).map((b) => b.id));
        expect(flatten(s.build()).some((b) => ids.has(b.id))).toBe(false);
        expect(compileSite({ pages: [pageOf(section)], project: project(), assetPath: () => null }).warnings.filter((w) => !WAITS.test(w))).toEqual([]);
      });
    });
  }
});

describe("finding ready-made sections", () => {
  it("lists every kind and has something for every business", () => {
    expect(new Set(SECTIONS.map((s) => s.kind))).toEqual(new Set(SECTION_KINDS));
    for (const x of SECTORS) expect(filterSections({ sector: x }).length, x).toBeGreaterThanOrEqual(3);
  });

  it("filters by words, business and look together", () => {
    expect(filterSections({})).toHaveLength(SECTIONS.length);
    const found = filterSections({ q: "hours", look: "dark" });
    expect(found.map((s) => s.id)).toContain("contact-hours");
    for (const s of found) expect(lookOf(s).ground).toBe("dark");
    expect(filterSections({ look: "words" }).every((s) => !lookOf(s).pictures)).toBe(true);
    expect(filterSections({ sector: "Law", q: "zzz" })).toEqual([]);
  });
});

describe("placing and naming ready-made sections", () => {
  it("puts headers on top, footers last, and the rest below the selection but above the footer", () => {
    const [a, b, foot] = ["Hero", "Team", "Footer"].map((name) => ({ ...makeBlock("section"), name }));
    const page = root([a, b, foot]);
    expect(sectionIndex(page, "Headers", b.id)).toBe(0);
    expect(sectionIndex(page, "Footers", a.id)).toBe(3);
    expect(sectionIndex(page, "Menus", a.id)).toBe(1);
    expect(sectionIndex(page, "Menus", undefined)).toBe(2);
    expect(sectionIndex(page, "Menus", foot.id)).toBe(2);
    expect(sectionIndex(root([]), "Menus", undefined)).toBe(0);
    // Templates and the basic Footer tile don't name theirs.
    for (const t of TEMPLATES) {
      const home = t.pages[0].build();
      expect(sectionIndex(home, "Menus", undefined), t.id).toBe(home.children.length - 1);
    }
  });

  it("writes the brand kit's name, with markup in it escaped", () => {
    const b = { ...makeBlock("section"), children: [makeBlock("text", { props: { text: "© Your company" } })] };
    expect(withBrand(b, "Mia_$& Co").children[0].props.text).toBe("© Mia\\_$& Co");
    expect(withBrand(b, "  ")).toBe(b);
  });

  it("keeps at least mobileRows rows on phones only", () => {
    const s = makeBlock("section", { props: { rows: 3, mobileRows: 9 }, children: [makeBlock("text")] });
    expect(sectionRows(s, layoutCells(s, "mobile"), "mobile")).toBe(9);
    expect(sectionRows(s, layoutCells(s, "desktop"), "desktop")).toBe(3);
  });

  it("takes the phone page margin into account in full-width backgrounds", () => {
    const { files } = compileSite({ pages: [pageOf(SECTIONS[0].build())], project: project(), assetPath: () => null });
    expect(files["app/globals.css"]).toContain("--page-bleed: max(0px, (100vw - 100%) / 2 - var(--page-margin))");
  });
});
