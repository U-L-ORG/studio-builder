import { describe, expect, it } from "vitest";
import { CELL_GRID, layoutCells, migrateSection, overlaps, settleSection, stackOrder, stackZ } from "@/lib/cells";
import { cellPlacement } from "@/lib/styles";
import { compileSite } from "@/lib/export/compile";
import { blk, page, project } from "./helpers";

type Z = number | undefined;
const at = (id: string, type: string, col: number, row: number, w: number, h: number, z?: Z) => blk(id, type, { props: { text: id }, place: { desktop: { col, row, w, h }, ...(z ? { z } : {}) } });
const layered = (children: ReturnType<typeof blk>[]) => blk("s", "section", { props: { cellGrid: CELL_GRID, layered: true, rows: 8 }, children });

describe("layers (Photoshop-style stacking in a section)", () => {
  it("lets blocks overlap in a layered section", () => {
    const s = layered([at("img", "image", 1, 1, 12, 8), at("t", "text", 3, 3, 8, 2)]);
    const cells = layoutCells(s, "desktop");
    expect(cells.get("t")).toEqual({ col: 3, row: 3, w: 8, h: 2 });
    expect(overlaps(cells.get("img")!, cells.get("t")!)).toBe(true);
  });

  it("still moves overlapping blocks apart in sections saved before layers, then marks them on first edit", () => {
    const old = blk("s", "section", { props: { cellGrid: CELL_GRID, rows: 8 }, children: [at("a", "text", 1, 1, 6, 2), at("b", "text", 2, 2, 2, 1)] });
    expect(layoutCells(old, "desktop").get("b")).toEqual({ col: 2, row: 3, w: 2, h: 1 });
    const m = migrateSection(old);
    expect(m.props.layered).toBe(true);
    expect(m.children[1].place?.desktop).toEqual({ col: 2, row: 3, w: 2, h: 1 });
    expect(layoutCells(m, "desktop")).toEqual(layoutCells(old, "desktop"));
    expect(migrateSection(m)).toBe(m);
  });

  it("orders layers by place.z, with blocks that have none on top", () => {
    const s = layered([at("a", "text", 1, 1, 4, 1, 2), at("b", "text", 5, 1, 4, 1, 1), at("new", "text", 9, 1, 4, 1)]);
    expect(stackOrder(s).map((c) => c.id)).toEqual(["b", "a", "new"]);
    expect([...stackZ(s)]).toEqual([["b", 1], ["a", 2], ["new", 3]]);
    // Settling renumbers the layers and keeps that order, whatever the reading order is.
    const settled = settleSection(s);
    expect(settled.children.map((c) => [c.id, c.place?.z])).toEqual([["a", 2], ["b", 1], ["new", 3]]);
  });

  it("draws higher layers over lower ones (z-index), at every breakpoint", () => {
    const s = settleSection(layered([at("t", "text", 3, 3, 8, 2, 2), at("img", "image", 1, 1, 12, 8, 1)]));
    const z = stackZ(s);
    for (const bp of ["desktop", "tablet", "mobile"] as const) {
      const cells = layoutCells(s, bp);
      expect(cellPlacement(cells.get("t"), bp, s.children.find((c) => c.id === "t")!, z.get("t")).zIndex).toBe(2);
      expect(cellPlacement(cells.get("img"), bp, s.children.find((c) => c.id === "img")!, z.get("img")).zIndex).toBe(1);
    }
  });

  it("keeps text over a picture on mobile: the overlapping blocks restack as one piece", () => {
    const s = layered([at("img", "image", 1, 1, 12, 8), at("t", "text", 3, 3, 8, 2), at("below", "text", 1, 9, 9, 1)]);
    const m = layoutCells(s, "mobile");
    const img = m.get("img")!;
    const t = m.get("t")!;
    expect(img.col).toBe(1);
    expect(img.w).toBe(6);
    expect(overlaps(img, t)).toBe(true);
    expect(t.col + t.w).toBeLessThanOrEqual(img.col + img.w);
    expect(t.row + t.h).toBeLessThanOrEqual(img.row + img.h);
    // The next block goes below the whole piece, not under the text.
    expect(m.get("below")!.row).toBe(img.row + img.h);
  });

  it("exports the same stacking", () => {
    const s = settleSection(layered([at("t", "text", 3, 3, 8, 2), at("img", "image", 1, 1, 12, 8, 1)]));
    const out = compileSite({ pages: [page("/", [s])], project: project(), assetPath: () => null });
    const css = out.files["app/globals.css"];
    expect(css).toMatch(/z-index:\s*2/);
    expect(css).toMatch(/z-index:\s*1/);
  });
});
