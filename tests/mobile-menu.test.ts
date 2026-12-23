import { describe, expect, it } from "vitest";
import { makeBlock, PRESETS } from "@/lib/blocks";
import { layoutCells, sectionRows } from "@/lib/cells";
import { checkSite } from "@/lib/checker";
import { compileSite } from "@/lib/export/compile";
import { canHaveMenu, headerLinks, menuLinks, moveLinksToMenu } from "@/lib/mobile-menu";
import type { Block } from "@/lib/schema";
import { SECTIONS } from "@/lib/sections";
import { hiddenAt } from "@/lib/tree";
import { nav } from "@/lib/templates/kit";
import { blk, page, project } from "./helpers";

const compile = (blocks: Block[]) => compileSite({ pages: [page("/", blocks), page("/about", [blk("s", "section", { props: { anchor: "team" } })])], project: project(), assetPath: () => null });
const menu = (props: Record<string, unknown> = {}) => blk("m", "mobileMenu", { props: { ...makeBlock("mobileMenu").props, ...props } });
const seenOn = (s: Block, bp: "desktop" | "tablet" | "mobile") => s.children.filter((c) => !hiddenAt(c, bp)).map((c) => c.type);

describe("full-screen menu", () => {
  it("exports its links, with a title above smaller ones", () => {
    const out = compile([menu({ items: [{ label: "Company", href: "#" }, { label: "Team", href: "/about#team", sub: true }, { label: "Bad", href: "javascript:alert(1)" }, { label: " ", href: "/x" }], ctaLabel: "Book", ctaHref: "/about" })]);
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`{ label: "Company", href: "" }`);
    expect(home).toContain(`{ label: "Team", href: "/about#team", sub: true }`);
    expect(home).toContain(`{ label: "Bad", href: "#" }`);
    expect(home).not.toContain("/x");
    expect(home).toContain(`cta={{ label: "Book", href: "/about" }}`);
    expect(out.files["app/about/page.tsx"]).toContain(`id={"team"}`);
    expect(out.files["components/FullMenu.tsx"]).toBeTruthy();
    expect(out.files["app/globals.css"]).toContain(".full-menu");
  });

  it("is left out without links, and the site check says so", () => {
    const b = menu({ items: [{ label: "", href: "/" }] });
    const out = compile([b]);
    expect(out.files["app/page.tsx"]).not.toContain("FullMenu");
    expect(out.warnings.join()).toContain("has no links");
    expect(checkSite([page("/", [b])], project()).map((i) => i.message).join()).toContain("has no links");
  });

  it("the site check follows each link", () => {
    const said = checkSite([page("/", [menu({ items: [{ label: "A", href: "" }, { label: "B", href: "/gone" }] })])], project()).map((i) => i.message).join();
    expect(said).toContain("“A” in Full-screen menu on “Home” doesn't go anywhere");
    expect(said).toContain("goes to /gone");
  });
});

describe("a header's links in a menu", () => {
  const header = () => nav([["Work", "/work"], ["About", "/about"], ["Prices", "/prices"]], ["Book", "/book"]);

  it("moves them on phones only, beside the logo", () => {
    const s = moveLinksToMenu(header(), makeBlock("mobileMenu"), false)!;
    const m = s.children.find((c) => c.type === "mobileMenu")!;
    expect(menuLinks(m).map((x) => x.href)).toEqual(["/work", "/about", "/prices"]);
    expect(m.props.ctaLabel).toBe("Book");
    expect(seenOn(s, "mobile").sort()).toEqual(["logo", "mobileMenu"]);
    expect(seenOn(s, "tablet")).not.toContain("mobileMenu");
    expect(seenOn(s, "desktop").filter((t) => t === "button")).toHaveLength(4);
    const cells = layoutCells(s, "mobile");
    expect(cells.get(m.id)).toEqual({ col: 5, row: 1, w: 2, h: 1 });
    expect(sectionRows(s, cells, "mobile")).toBe(1);
  });

  it("leaves the desktop header exactly as it was", () => {
    const before = header();
    const after = moveLinksToMenu(before, makeBlock("mobileMenu"), false)!;
    const [a, b] = [layoutCells(before, "desktop"), layoutCells(after, "desktop")];
    for (const c of before.children) expect(b.get(c.id)).toEqual(a.get(c.id));
    expect(sectionRows(after, b)).toBe(sectionRows(before, a));
  });

  it("can take tablets too, and can be done again", () => {
    const once = moveLinksToMenu(header(), makeBlock("mobileMenu"), false)!;
    const m = once.children.find((c) => c.type === "mobileMenu")!;
    const twice = moveLinksToMenu(once, m, true)!;
    expect(twice.children.filter((c) => c.type === "mobileMenu")).toHaveLength(1);
    expect(seenOn(twice, "tablet").sort()).toEqual(["logo", "mobileMenu"]);
    expect(menuLinks(twice.children.find((c) => c.id === m.id)!)).toHaveLength(3);
  });

  it("reads dropdowns and links written as text", () => {
    const s = blk("s", "section", { children: [blk("d", "dropdown", { props: { label: "Company", options: [{ label: "Team", href: "/about#team" }] } }), blk("t", "text", { props: { text: "[Work](/work)\n[Blog](/blog)" } }), blk("p", "text", { props: { text: "See [our work](/work) first" } })] });
    expect(headerLinks(s).items.map((x) => [x.label, x.href, x.sub])).toEqual([["Company", "", false], ["Team", "/about#team", true], ["Work", "/work", false], ["Blog", "/blog", false]]);
  });

  it("is offered for the Navigation section, not for a hero or a header that has one", () => {
    const of = (id: string) => PRESETS.find((p) => p.id === id)!.build();
    expect(canHaveMenu(of("nav"))).toBe(true);
    expect(canHaveMenu(of("hero"))).toBe(false);
    expect(canHaveMenu(moveLinksToMenu(of("nav"), makeBlock("mobileMenu"), false)!)).toBe(false);
  });

  it("works on every ready-made header with links: logo and menu in one row, nothing on top of them", () => {
    const headers = SECTIONS.filter((x) => x.kind === "Headers").map((x) => ({ id: x.id, s: x.build() })).filter((x) => canHaveMenu(x.s));
    expect(headers.length).toBeGreaterThan(8);
    for (const { id, s } of headers) {
      const next = moveLinksToMenu(s, makeBlock("mobileMenu"), false)!;
      const cells = layoutCells(next, "mobile");
      const shown = next.children.filter((c) => !hiddenAt(c, "mobile"));
      const m = cells.get(shown.find((c) => c.type === "mobileMenu")!.id)!;
      const on = shown.filter((c) => c.type !== "card" && c.type !== "mobileMenu" && ((x) => x.row < m.row + m.h && m.row < x.row + x.h && x.col + x.w > m.col)(cells.get(c.id)!));
      expect([id, on.map((c) => c.type)]).toEqual([id, []]);
    }
  });
});
