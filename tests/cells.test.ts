import { describe, expect, it } from "vitest";
import { CELL_GRID, freeCell, layoutCells, migrateSection, overlaps, scaleRows, sectionRows, settleSection, shiftSection, scaleCols, sectionFrame, clampCell, FULL_FRAME, fitRows, fitCols, pageBands } from "@/lib/cells";
import { blk } from "./helpers";

const at = (id: string, col: number, row: number, w: number, h: number) => blk(id, "text", { place: { desktop: { col, row, w, h } } });
const section = (children: ReturnType<typeof blk>[], props: Record<string, unknown> = { cellGrid: CELL_GRID }) => blk("s", "section", { props, children });

describe("cells (18 squares across)", () => {
  it("places blocks on the squares they were saved on", () => {
    const s = section([at("a", 1, 1, 9, 1), at("b", 10, 1, 9, 2)], { cellGrid: CELL_GRID, rows: 1 });
    expect(layoutCells(s, "desktop").get("b")).toEqual({ col: 10, row: 1, w: 9, h: 2 });
    expect(sectionRows(s, layoutCells(s, "desktop"))).toBe(2);
  });

  it("never lets two blocks share a square: the later one moves down", () => {
    const s = section([at("a", 1, 1, 6, 2), at("b", 2, 2, 2, 1)]);
    const cells = layoutCells(s, "desktop");
    expect(cells.get("b")).toEqual({ col: 2, row: 3, w: 2, h: 1 });
    expect(overlaps(cells.get("a")!, cells.get("b")!)).toBe(false);
  });

  it("freeCell finds the first free spot below", () => {
    expect(freeCell({ col: 1, row: 1, w: 2, h: 1 }, [{ col: 2, row: 1, w: 1, h: 2 }])).toEqual({ col: 1, row: 3, w: 2, h: 1 });
  });

  it("reads sections saved on the 6-square grid at three times the squares, keeping their look", () => {
    const six = section([at("h", 1, 1, 3, 1), at("img", 4, 1, 3, 2)], { cellGrid: 6, rows: 2 });
    const cells = layoutCells(six, "desktop");
    expect(cells.get("h")).toEqual({ col: 1, row: 1, w: 9, h: 3 });
    expect(cells.get("img")).toEqual({ col: 10, row: 1, w: 9, h: 6 });
    expect(sectionRows(six, cells)).toBe(6);
  });

  it("reads sections saved on the first 24-square grid", () => {
    const old = section([at("h", 1, 1, 12, 2), at("img", 13, 1, 12, 8)], { rows: 8 });
    const cells = layoutCells(old, "desktop");
    expect(cells.get("h")).toEqual({ col: 1, row: 1, w: 9, h: 2 });
    expect(cells.get("img")).toEqual({ col: 10, row: 1, w: 9, h: 6 });
    expect(sectionRows(old, cells)).toBe(6);
  });

  it("migrates an old section once and keeps its layout", () => {
    const old = section([at("h", 1, 1, 3, 1), at("btn", 1, 2, 1, 1)], { cellGrid: 6, rows: 2 });
    const m = migrateSection(old);
    expect(m.props.cellGrid).toBe(CELL_GRID);
    expect(m.props.rows).toBe(6);
    expect(m.children.map((c) => c.place?.desktop)).toEqual([{ col: 1, row: 1, w: 9, h: 3 }, { col: 1, row: 4, w: 3, h: 3 }]);
    expect(migrateSection(m)).toBe(m);
    expect(layoutCells(m, "desktop")).toEqual(layoutCells(old, "desktop"));
  });

  it("settleSection writes positions in reading order", () => {
    const s = settleSection(section([at("b", 10, 1, 9, 1), at("a", 1, 1, 9, 1)]));
    expect(s.children.map((c) => c.id)).toEqual(["a", "b"]);
  });

  it("scaleRows grows and shrinks blocks with their section, or refuses", () => {
    const cells = new Map([["a", { col: 1, row: 1, w: 9, h: 2 }], ["b", { col: 1, row: 3, w: 9, h: 2 }]]);
    expect(scaleRows(cells, 4, 8)).toEqual(new Map([["a", { col: 1, row: 1, w: 9, h: 4 }], ["b", { col: 1, row: 5, w: 9, h: 4 }]]));
    expect(scaleRows(cells, 4, 2)).toEqual(new Map([["a", { col: 1, row: 1, w: 9, h: 1 }], ["b", { col: 1, row: 2, w: 9, h: 1 }]]));
    expect(scaleRows(cells, 4, 1)).toBeNull();
  });

  it("shiftSection keeps empty rows above a section's blocks", () => {
    const s = shiftSection(section([at("a", 1, 1, 4, 1)], { cellGrid: CELL_GRID, rows: 1 }), 2);
    expect(s.props.rows).toBe(3);
    expect(s.children[0].place?.desktop).toEqual({ col: 1, row: 3, w: 4, h: 1 });
  });

  it("scaleCols narrows and widens blocks with their section, or refuses", () => {
    const cells = new Map([["a", { col: 1, row: 1, w: 9, h: 1 }], ["b", { col: 10, row: 1, w: 9, h: 1 }]]);
    expect(scaleCols(cells, { col: 1, w: 18 }, { col: 1, w: 12 })).toEqual(new Map([["a", { col: 1, row: 1, w: 6, h: 1 }], ["b", { col: 7, row: 1, w: 6, h: 1 }]]));
    expect(scaleCols(cells, { col: 1, w: 18 }, { col: 7, w: 12 })).toEqual(new Map([["a", { col: 7, row: 1, w: 6, h: 1 }], ["b", { col: 13, row: 1, w: 6, h: 1 }]]));
    expect(scaleCols(cells, { col: 1, w: 18 }, { col: 1, w: 1 })).toBeNull();
  });

  it("keeps a narrowed section's blocks inside its columns", () => {
    const s = section([at("a", 1, 1, 9, 1), at("b", 15, 1, 4, 1)], { cellGrid: CELL_GRID, rows: 2, frame: { col: 4, w: 10 } });
    expect(sectionFrame(s)).toEqual({ col: 4, w: 10 });
    const cells = layoutCells(s, "desktop");
    expect(cells.get("a")).toEqual({ col: 4, row: 1, w: 9, h: 1 });
    expect(cells.get("b")).toEqual({ col: 10, row: 2, w: 4, h: 1 });
    expect(clampCell({ col: 1, row: 1, w: 30, h: 1 }, { col: 4, w: 10 })).toEqual({ col: 4, row: 1, w: 10, h: 1 });
    expect(sectionFrame(section([], { frame: "bad" }))).toEqual(FULL_FRAME);
  });

  it("fitRows removes empty rows on the dragged side before shrinking blocks", () => {
    const cells = new Map([["h", { col: 1, row: 3, w: 12, h: 2 }], ["t", { col: 1, row: 5, w: 9, h: 1 }]]);
    expect(fitRows(cells, 14, 5, "s")).toEqual(cells);
    expect(fitRows(cells, 14, 4, "n")).toEqual(new Map([["h", { col: 1, row: 1, w: 12, h: 2 }], ["t", { col: 1, row: 3, w: 9, h: 1 }]]));
    // Past the blocks, they shrink to fit the rows left.
    const squeezed = fitRows(cells, 14, 4, "s")!;
    expect(Math.max(...[...squeezed.values()].map((c) => c.row + c.h - 1))).toBeLessThanOrEqual(4);
    expect(fitRows(cells, 14, 1, "n")).toBeNull();
  });

  it("fitCols removes empty columns on the dragged side before shrinking blocks", () => {
    const cells = new Map([["a", { col: 4, row: 1, w: 6, h: 1 }]]);
    expect(fitCols(cells, { col: 1, w: 18 }, { col: 1, w: 9 }, "e")).toEqual(cells);
    expect(fitCols(cells, { col: 1, w: 18 }, { col: 4, w: 15 }, "w")).toEqual(cells);
    const squeezed = fitCols(cells, { col: 1, w: 18 }, { col: 1, w: 6 }, "e")!.get("a")!;
    expect(squeezed.col + squeezed.w - 1).toBeLessThanOrEqual(6);
  });

  it("pageBands puts sections that follow left to right in one row and finds the free columns", () => {
    const a = section([at("x", 1, 1, 4, 2)], { cellGrid: CELL_GRID, rows: 2, frame: { col: 1, w: 12 } });
    const b = { ...section([], { cellGrid: CELL_GRID, rows: 3, frame: { col: 16, w: 3 } }), id: "b" };
    const c = { ...section([], { cellGrid: CELL_GRID, rows: 1 }), id: "c" };
    const root = { ...section([]), id: "root", type: "page", children: [{ ...a, id: "a" }, b, c] } as typeof a;
    const bands = pageBands(root, "desktop");
    expect(bands.map((x) => x.members.map((m) => m.id))).toEqual([["a", "b"], ["c"]]);
    expect(bands[0].rows).toBe(3);
    expect(bands[0].gaps).toEqual([{ index: 1, frame: { col: 13, w: 3 } }]);
    expect(bands[1].gaps).toEqual([]);
  });

  it("restacks blocks on mobile's 6 squares in reading order, keeping ones moved there", () => {
    const s = section(
      [{ ...at("h", 1, 1, 9, 2), type: "heading" }, { ...at("b1", 1, 3, 3, 1), type: "button" }, { ...at("b2", 4, 3, 3, 1), type: "button" }, { ...at("img", 10, 1, 9, 6), type: "image" }],
      { cellGrid: CELL_GRID, rows: 6 },
    );
    const m = layoutCells(s, "mobile");
    expect(m.get("h")).toEqual({ col: 1, row: 1, w: 6, h: 2 });
    expect(m.get("img")).toEqual({ col: 1, row: 3, w: 6, h: 4 });
    expect(m.get("b1")).toEqual({ col: 1, row: 7, w: 2, h: 1 });
    expect(m.get("b2")).toEqual({ col: 3, row: 7, w: 2, h: 1 });
    const moved = { ...s, children: s.children.map((c) => (c.id === "b2" ? { ...c, place: { ...c.place, mobile: { col: 5, row: 1, w: 2, h: 1 } } } : c)) };
    expect(layoutCells(moved, "mobile").get("b2")).toEqual({ col: 5, row: 1, w: 2, h: 1 });
    expect(layoutCells(moved, "desktop").get("b2")).toEqual({ col: 4, row: 3, w: 3, h: 1 });
  });
});
