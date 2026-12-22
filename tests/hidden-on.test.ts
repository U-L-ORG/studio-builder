import { describe, expect, it } from "vitest";
import { layoutCells, migrateSection, sectionRows, settleSection } from "@/lib/cells";
import { checkSite } from "@/lib/checker";
import { compileSite } from "@/lib/export/compile";
import type { Breakpoint } from "@/lib/schema";
import { blk, page, project } from "./helpers";

const at = (row: number, h = 2) => ({ desktop: { col: 1, row, w: 9, h } });
const text = (id: string, row: number, hiddenOn?: Breakpoint[], h = 2) => blk(id, "text", { props: { text: id }, place: at(row, h), ...(hiddenOn ? { visibility: { hiddenOn } } : {}) });
const section = (...children: ReturnType<typeof text>[]) => blk("s", "section", { props: { cellGrid: 18, rows: 4, layered: true }, children });
const css = (children: Parameters<typeof page>[1]) => compileSite({ pages: [page("/", children)], project: project(), assetPath: () => null }).files["app/globals.css"];
/** A block's declarations at a device, as the browser adds them up. */
const display = (sheet: string, sel: string) => {
  const [desk, rest = ""] = sheet.slice(sheet.indexOf("/* Blocks */")).split("@media (max-width: 1100px)");
  const [tab, mob = ""] = rest.split("@media (max-width: 640px)");
  const read = (part: string) => new RegExp(`${sel.replace(/[.]/g, "\\.")} \\{[^}]*?\\bdisplay: ([^;]+);`).exec(part)?.[1];
  const d = read(desk);
  const t = read(tab) ?? d;
  return [d, t, read(mob) ?? t];
};

describe("blocks hidden on a device", () => {
  it("leave no gap on phones, and get a spot after the others", () => {
    const s = section(text("a", 1), text("b", 3, ["mobile"]), text("c", 5));
    const m = layoutCells(s, "mobile");
    expect(m.get("c")!.row).toBe(3);
    expect(m.get("b")!.row).toBe(5);
    expect(sectionRows(s, m, "mobile")).toBe(4);
  });
  it("don't make the section taller on desktop", () => {
    const s = section(text("a", 1), text("b", 9, ["desktop"]));
    expect(sectionRows(s, layoutCells(s, "desktop"), "desktop")).toBe(4);
    expect(sectionRows(s, layoutCells(s, "tablet"), "tablet")).toBe(10);
  });
  it("keep their position when the section is edited", () => {
    const s = section(text("a", 1), { ...text("b", 3, ["mobile"]), place: { ...at(3), mobile: { col: 1, row: 7, w: 6, h: 1 } } });
    const old = { ...s, props: { cellGrid: 18, rows: 4 } };
    expect(settleSection(migrateSection(old)).children.find((c) => c.id === "b")!.place!.mobile).toEqual({ col: 1, row: 7, w: 6, h: 1 });
  });
});

describe("export", () => {
  it("hides with CSS on just those devices", () => {
    const sheet = css([
      section(text("m", 1, ["mobile"]), text("d", 3, ["desktop"]), text("t", 5, ["tablet"]), text("dt", 7, ["desktop", "tablet"])),
      blk("s2", "section", { props: { cellGrid: 18, rows: 2 }, visibility: { hiddenOn: ["tablet"] } }),
    ]);
    expect(display(sheet, ".b-m")).toEqual(["flex", "flex", "none"]);
    expect(display(sheet, ".b-d")).toEqual(["none", "flex", "flex"]);
    expect(display(sheet, ".b-t")).toEqual(["flex", "none", "flex"]);
    expect(display(sheet, ".b-dt")).toEqual(["none", "none", "flex"]);
    // A box without a display of its own comes back as a block, not inline.
    expect(display(sheet, ".b-s2")[1]).toBe("none");
    expect(display(sheet, ".b-s2")[2]).not.toBe("unset");
  });
  it("leaves out what no device shows", () => {
    const out = compileSite({ pages: [page("/", [text("x", 1, ["desktop", "tablet", "mobile"])])], project: project(), assetPath: () => null });
    expect(out.files["app/page.tsx"]).not.toContain("b-x");
  });
});

describe("site check", () => {
  const h1 = (id: string, hiddenOn: Breakpoint[]) => blk(id, "heading", { props: { text: id, level: "h1" }, visibility: { hiddenOn } });
  const msgs = (p: ReturnType<typeof page>) => checkSite([p], project()).map((i) => i.message).join("\n");
  it("counts a phone and a desktop heading as one, and warns about links to a hidden section", () => {
    expect(msgs(page("/", [h1("Big", ["mobile"]), h1("Small", ["desktop", "tablet"])]))).not.toContain("H1 headings");
    expect(msgs(page("/", [h1("Big", ["mobile"]), h1("Small", ["desktop"])]))).toContain("2 H1 headings");
    const target = blk("s", "section", { props: { anchor: "team" }, visibility: { hiddenOn: ["mobile"] } });
    expect(msgs(page("/", [blk("b", "button", { props: { label: "Team", href: "#team" } }), target]))).toContain("hidden on mobile");
  });
});
