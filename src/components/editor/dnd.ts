import type { Block, Breakpoint, Cell } from "@/lib/schema";
import { gridCols, isContainer, usesCells } from "@/lib/blocks";
import { CELL_COLS, clampCell, colsOf, fitCols, frameFor, isCellParent, layoutCells, sectionFrame, sectionRows, stackOrder, type Apart, type Frame } from "@/lib/cells";
import { findBlock, findParent, hiddenAt, isAncestor, spanAt } from "@/lib/tree";

/** Where a drop lands, plus the line (or box) to draw, in viewport coordinates. */
export type DropTarget = {
  parentId: string;
  index: number;
  /** Set when the drop lands on a section's squares. */
  cell?: Cell;
  /** A section dropped below the last one: empty rows to keep above its blocks. */
  offset?: number;
  indicator: { x: number; y: number; w: number; h: number; box?: boolean; squares?: Rect[] };
  /** Set when the block becomes a section of its own beside others (`cell` is then in page columns). */
  apart?: Apart;
  /** Layers panel, in a section: the block's spot in its layers, top first (counted without the block). */
  layer?: number;
  /** Sections that slide down (or up) to show where a dragged section will go, in screen px. */
  shifts?: Record<string, number>;
  /** An effect dragged onto something it doesn't work on: why. Nothing happens when it is dropped here. */
  refused?: string;
};

type Rect = { x: number; y: number; w: number; h: number };

const EDGE = 10; // px band at a container's top and bottom that means "beside it", not "inside it"

const blockEl = (id: string) => document.querySelector<HTMLElement>(`[data-block-id="${CSS.escape(id)}"]`);
const childrenEl = (id: string) => document.querySelector<HTMLElement>(`[data-children-of="${CSS.escape(id)}"]`);
const layerEl = (id: string) => document.querySelector<HTMLElement>(`[data-layer-row="${CSS.escape(id)}"]`);

const blocked = (root: Block, overId: string, movingId: string | null) =>
  !!movingId && (overId === movingId || isAncestor(root, movingId, overId));

/** What is being dragged, for placing it on squares. */
export type DragInfo = {
  movingId: string | null;
  type: string;
  /** Size in squares it will take. */
  size: { w: number; h: number };
  /** Pointer offset from the block's top-left corner, in screen px (0 for new blocks). */
  grab: { x: number; y: number };
  /** For a section: the squares its blocks take, to preview where they will go. */
  shape?: Cell[];
  /** The columns of a dragged section (all 18 unless it was narrowed). */
  frame?: Frame;
  /**
   * For a dragged section: where the page's sections were when the drag started (screen px, and the
   * canvas scroll then). Slots are worked out from this, not from the live page, because the sections
   * slide apart during the drag to preview the drop.
   */
  layout?: { ids: string[]; rects: { top: number; bottom: number; left: number; width: number }[]; scroll0: number; gap: number };
  /** Other selected blocks in the same section, moved along with it by the same number of squares. */
  group?: { parentId: string; origin: Cell; members: { id: string; cell: Cell }[] };
};

/**
 * A drop for a dragged group: every selected block moves by the same squares as the one under the
 * pointer, with a box for each. Null when one of them would leave the section.
 */
export function groupTarget(t: DropTarget, info: DragInfo, root: Block, bp: Breakpoint): DropTarget | null {
  const g = info.group;
  if (!g || !t.cell || t.apart || t.parentId !== g.parentId) return t;
  const section = findBlock(root, g.parentId);
  const grid = childrenEl(g.parentId);
  const edges = grid && squareEdges(grid);
  if (!section || !edges) return t;
  const dx = t.cell.col - g.origin.col;
  const dy = t.cell.row - g.origin.row;
  const f = frameFor(section, bp);
  const cells = [t.cell, ...g.members.map((m) => ({ ...m.cell, col: m.cell.col + dx, row: m.cell.row + dy }))];
  if (cells.some((c) => c.col < f.col || c.col + c.w > f.col + f.w || c.row < 1)) return null;
  return { ...t, indicator: { ...t.indicator, squares: cells.flatMap((c) => squaresOf(edges, c)) } };
}

/**
 * Drop target for a pointer over block `overId` on the canvas.
 * Sections take blocks on their squares (desktop and tablet); sections themselves go between sections.
 */
export function computeDropTarget(root: Block, overId: string, px: number, py: number, bp: Breakpoint, info: DragInfo): DropTarget | null {
  const movingId = info.movingId;
  const over = findBlock(root, overId);
  if (!over || blocked(root, overId, movingId)) return null;

  // A section being dragged goes before or after the section under the pointer.
  if (info.type === "section") {
    // Slots come from where the sections were when the drag started, whatever is under the pointer
    // now: the sections slide apart during the drag, so the live page would keep changing the answer.
    if (info.layout) {
      const slot = sectionSlot(root, py, info);
      if (slot) return slot;
    }
    const top = sectionOf(root, over) ?? over;
    if (top.id === root.id) {
      // On the squares below the last section: the section lands on the row under the pointer.
      // The empty rows above it become part of it (its blocks move down by that many rows).
      const grid = document.querySelector<HTMLElement>("[data-filler] .sb-section-grid");
      const edges = grid ? squareEdges(grid) : null;
      const t = insideTarget(root, px, py);
      if (!edges || !t || py < grid!.getBoundingClientRect().top) return t;
      const row = edges.rowAt(py - info.grab.y + 6);
      const squares = sectionPreview(info, edges.top(row));
      return { parentId: root.id, index: root.children.length, offset: row - 1, indicator: { ...t.indicator, y: edges.top(row) - 4, squares } };
    }
    const at = findParent(root, top.id);
    const el = blockEl(top.id);
    if (!at || !el || at.parent.id !== root.id) return null;
    const r = el.getBoundingClientRect();
    const before = py < r.top + r.height / 2;
    const y = before ? r.top - 4 : r.bottom + 2;
    return { parentId: root.id, index: at.index + (before ? 0 : 1), indicator: { x: r.left, y, w: r.width, h: 3, squares: sectionPreview(info, before ? r.top : r.bottom + 8) } };
  }

  {
    // Over a section, or over a plain block sitting on a section: snap to that section's squares.
    const parent = findParent(root, over.id)?.parent ?? null;
    const section = isCellParent(over) ? over : !isContainer(over) && isCellParent(parent) ? parent : null;
    if (section) {
      // At a section's far left or right edge: the block goes beside the section, which makes room.
      const el = findParent(root, section.id)?.parent.id === root.id ? blockEl(section.id) : null;
      const r = bp === "mobile" ? null : el?.getBoundingClientRect();
      if (r && (px <= r.left + SIDE || px >= r.right - SIDE)) {
        const t = apartTarget(root, section, px <= r.left + SIDE ? "w" : "e", py, bp, info);
        if (t) return t;
      }
      return cellTarget(section, px, py, bp, info);
    }
    // On the free squares beside a narrowed section: a section of its own there.
    if (over.id === root.id) {
      const gap = gapTarget(root, px, py, info);
      if (gap) return gap;
    }
    // On the squares below the last section: a new section, with the block on the square under it.
    if (over.id === root.id) {
      const filler = fillerTarget(root, px, py, bp, info);
      if (filler) return filler;
    }
  }

  if (isContainer(over)) {
    const el = overId === root.id ? childrenEl(root.id) : blockEl(overId);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const nearEdge = overId !== root.id && (py < r.top + EDGE || py > r.bottom - EDGE);
    if (!nearEdge) return insideTarget(over, px, py);
  }
  return besideTarget(root, over, px, py, bp);
}

/** How far the canvas has scrolled since the drag started. */
const scrolled = (info: DragInfo) => (document.querySelector(".sb-canvas")?.scrollTop ?? 0) - (info.layout?.scroll0 ?? 0);

/**
 * Where a dragged section goes among the others, from where they were when the drag started. The
 * sections after that spot slide down by the dragged section's height (a moved section's old place
 * closes up first), so the drop box sits in a real gap and the rest of the page shows where it ends up.
 * Null below the last section (the squares there have their own rule).
 */
function sectionSlot(root: Block, py: number, info: DragInfo): DropTarget | null {
  const L = info.layout!;
  const dy = scrolled(info);
  const from = info.movingId ? L.ids.indexOf(info.movingId) : -1;
  const movingH = from >= 0 ? L.rects[from].bottom - L.rects[from].top + L.gap : 0;
  // The page without the moved section: everything after its old place moves up into it.
  const list = L.ids
    .map((id, i) => ({ id, i, r: L.rects[i] }))
    .filter((x) => x.i !== from)
    .map((x) => ({ ...x, top: x.r.top - dy - (from >= 0 && x.i > from ? movingH : 0), bottom: x.r.bottom - dy - (from >= 0 && x.i > from ? movingH : 0) }));
  if (!list.length || py > list[list.length - 1].bottom + L.gap) return null;
  let k = list.length;
  for (let j = 0; j < list.length; j++) {
    if (py < (list[j].top + list[j].bottom) / 2) {
      k = j;
      break;
    }
  }
  const y = k < list.length ? list[k].top : list[list.length - 1].bottom + L.gap;
  const squares = sectionPreview(info, y);
  const height = (squares?.[0]?.h ?? movingH - L.gap) + L.gap;
  const shifts: Record<string, number> = {};
  list.forEach((x, j) => {
    const up = from >= 0 && x.i > from ? -movingH : 0;
    const down = j >= k ? height : 0;
    if (up + down) shifts[x.id] = up + down;
  });
  // Insert before the section at slot k (the store counts the moved section's old place too).
  const index = k < list.length ? root.children.findIndex((c) => c.id === list[k].id) : root.children.length;
  const r0 = L.rects[0];
  return { parentId: root.id, index, shifts, indicator: { x: r0.left, y: y - 4, w: r0.width, h: 3, squares } };
}

/** The top-level section a block is in, if any. */
function sectionOf(root: Block, b: Block): Block | null {
  let cur: Block | null = b;
  while (cur) {
    const at = findParent(root, cur.id);
    if (!at) return null;
    if (at.parent.id === root.id) return cur.type === "section" ? cur : null;
    cur = at.parent;
  }
  return null;
}

/**
 * Edges of a squares grid in screen px: column lefts/rights and row tops/bottoms.
 * Measured from the grid's own tracks (not from drawn squares, which are left out under blocks),
 * scaled by the canvas zoom.
 */
export function squareEdges(grid: HTMLElement) {
  const r = grid.getBoundingClientRect();
  if (!grid.offsetWidth) return null;
  const zoom = r.width / grid.offsetWidth;
  const cs = getComputedStyle(grid);
  const sizes = (v: string) => v.split(/\s+/).map(parseFloat).filter((n) => Number.isFinite(n));
  const colW = sizes(cs.gridTemplateColumns);
  const rowH = sizes(cs.gridTemplateRows);
  if (!colW.length || !rowH.length) return null;
  const gapX = (parseFloat(cs.columnGap) || 0) * zoom;
  const gapY = (parseFloat(cs.rowGap) || 0) * zoom;
  const starts = (list: number[], origin: number, gap: number) => {
    const out: number[] = [];
    let at = origin;
    for (const n of list) {
      out.push(at);
      at += n * zoom + gap;
    }
    return out;
  };
  const lefts = starts(colW, r.left, gapX);
  const tops = starts(rowH, r.top, gapY);
  const cellW = colW[0] * zoom;
  // Rows past the last one are extrapolated as squares, so a drop can make the section taller.
  const pitchY = cellW + gapY;
  const last = rowH.length - 1;
  const top = (row: number) => (row <= rowH.length ? tops[row - 1] : tops[last] + rowH[last] * zoom + gapY + (row - rowH.length - 1) * pitchY);
  const bottom = (row: number) => (row <= rowH.length ? tops[row - 1] + rowH[row - 1] * zoom : top(row) + cellW);
  return {
    cols: colW.length,
    pitch: { x: cellW + gapX, y: pitchY },
    left: (c: number) => lefts[c - 1],
    right: (c: number) => lefts[c - 1] + colW[c - 1] * zoom,
    top,
    bottom,
    colAt: (x: number) => {
      let c = 1;
      for (let i = 0; i < lefts.length; i++) if (x >= lefts[i] - 4) c = i + 1;
      return c;
    },
    rowAt: (y: number) => {
      let row = 1;
      for (let i = 0; i < tops.length; i++) if (y >= tops[i] - 4) row = i + 1;
      const end = bottom(rowH.length);
      if (y > end) row = rowH.length + Math.ceil((y - end) / pitchY);
      return row;
    },
  };
}

type Edges = NonNullable<ReturnType<typeof squareEdges>>;

/** The screen rectangle a cell takes: one box over all its squares, to show the element's full size while dragging. */
function squaresOf(edges: Edges, cell: Cell): Rect[] {
  const x = edges.left(cell.col);
  const y = edges.top(cell.row);
  return [{ x, y, w: edges.right(cell.col + cell.w - 1) - x, h: edges.bottom(cell.row + cell.h - 1) - y }];
}

/** A section's preview at screen y `top`: one box, the full page width and as tall as the rows it takes. */
function sectionPreview(info: DragInfo, top: number): Rect[] | undefined {
  const grid = document.querySelector<HTMLElement>("[data-filler] .sb-section-grid") ?? document.querySelector<HTMLElement>(".sb-section-grid");
  const edges = grid && squareEdges(grid);
  if (!edges || !info.shape?.length) return undefined;
  const size = edges.right(1) - edges.left(1);
  const gap = edges.pitch.x - size;
  const rows = Math.max(...info.shape.map((c) => c.row + c.h - 1));
  // A narrowed section keeps its columns on desktop and tablet; on mobile every section is full width.
  const f = edges.cols === CELL_COLS ? (info.frame ?? { col: 1, w: CELL_COLS }) : { col: 1, w: edges.cols };
  const x = edges.left(f.col);
  return [{ x, y: top, w: edges.right(f.col + f.w - 1) - x, h: rows * (size + gap) - gap }];
}

function cellTarget(section: Block, px: number, py: number, bp: Breakpoint, info: DragInfo): DropTarget | null {
  const grid = childrenEl(section.id);
  const edges = grid && squareEdges(grid);
  if (!edges) return null;
  // Top-left square under the dragged block's top-left corner (a few px in, so it snaps to the nearest).
  const frame = frameFor(section, bp);
  const want = clampCell({ col: edges.colAt(px - info.grab.x + 6), row: edges.rowAt(py - info.grab.y + 6), ...info.size }, frame);
  // The block lands exactly there, on top of any block already on those squares (it becomes the top layer).
  const cell = want;
  const x = edges.left(cell.col);
  const y = edges.top(cell.row);
  return {
    parentId: section.id,
    index: section.children.length,
    cell,
    indicator: { x, y, w: edges.right(cell.col + cell.w - 1) - x, h: edges.bottom(cell.row + cell.h - 1) - y, box: true, squares: squaresOf(edges, cell) },
  };
}

/**
 * A drop on the squares below the last section. They carry on the last section's grid, so the block
 * joins that section on the square it was dropped on and the section grows to fit it. With no
 * section yet, the store makes one with the block at `cell`.
 */
const SIDE = 12; // px at a section's left and right edges that mean "beside the section", not "in it"

/** The screen box of `cell` on a squares grid, as a drop indicator. */
function boxOf(edges: Edges, cell: Cell): DropTarget["indicator"] {
  const x = edges.left(cell.col);
  const y = edges.top(cell.row);
  return { x, y, w: edges.right(cell.col + cell.w - 1) - x, h: edges.bottom(cell.row + cell.h - 1) - y, box: true, squares: squaresOf(edges, cell) };
}

/**
 * The block as a section of its own at `side` of `section`, which gives up as many columns as the
 * block is wide (its blocks rescale into the rest). Null when they can't, or the section is too narrow.
 */
function apartTarget(root: Block, section: Block, side: "e" | "w", py: number, bp: Breakpoint, info: DragInfo): DropTarget | null {
  if (bp === "mobile" || info.type === "section" || section.locked) return null;
  const index = root.children.findIndex((c) => c.id === section.id);
  const grid = childrenEl(section.id);
  const edges = grid && squareEdges(grid);
  if (index < 0 || !edges) return null;
  const f = sectionFrame(section);
  const w = Math.min(info.size.w, f.w - 1);
  if (w < 1) return null;
  const cells = layoutCells(section, bp);
  if (info.movingId) cells.delete(info.movingId);
  const shrunk = side === "e" ? { col: f.col, w: f.w - w } : { col: f.col + w, w: f.w - w };
  if (!fitCols(cells, f, shrunk, side)) return null;
  const frame = side === "e" ? { col: f.col + f.w - w, w } : { col: f.col, w };
  const rows = sectionRows(section, cells, bp);
  const cell = clampCell({ col: frame.col, row: edges.rowAt(py - info.grab.y + 6), w, h: info.size.h }, frame);
  return { parentId: root.id, index: index + (side === "e" ? 1 : 0), cell, apart: { index: index + (side === "e" ? 1 : 0), frame, rows, shrink: { id: section.id, frame: shrunk, side } }, indicator: boxOf(edges, cell) };
}

/** On the free squares beside a narrowed section: the block in a new section that takes those columns. */
function gapTarget(root: Block, px: number, py: number, info: DragInfo): DropTarget | null {
  if (info.type === "section") return null;
  for (const el of document.querySelectorAll<HTMLElement>("[data-gap-filler]")) {
    const r = el.getBoundingClientRect();
    if (px < r.left || px > r.right || py < r.top || py > r.bottom) continue;
    const grid = el.querySelector<HTMLElement>(".sb-section-grid");
    const edges = grid && squareEdges(grid);
    if (!edges) return null;
    const frame = { col: Number(el.dataset.gapCol), w: Number(el.dataset.gapW) };
    const index = Math.min(Number(el.dataset.gapIndex), root.children.length);
    const rows = Number(el.dataset.gapRows) || 1;
    const cell = clampCell({ col: edges.colAt(px - info.grab.x + 6), row: edges.rowAt(py - info.grab.y + 6), ...info.size }, frame);
    return { parentId: root.id, index, cell, apart: { index, frame, rows }, indicator: boxOf(edges, cell) };
  }
  return null;
}

/**
 * Pointer off the page, level with a section that runs to that edge of the page: the block goes
 * beside that section, which makes room for it.
 */
export function outsideTarget(root: Block, px: number, py: number, bp: Breakpoint, info: DragInfo): DropTarget | null {
  if (bp === "mobile" || info.type === "section") return null;
  const page = childrenEl(root.id)?.getBoundingClientRect();
  if (!page || py < page.top || py > page.bottom) return null;
  const side = px < page.left ? "w" : px > page.right ? "e" : null;
  if (!side || Math.min(Math.abs(px - page.left), Math.abs(px - page.right)) > 320) return null;
  for (const c of root.children) {
    if (c.hidden || hiddenAt(c, bp) || !isCellParent(c) || c.id === info.movingId) continue;
    const f = sectionFrame(c);
    if (side === "w" ? f.col !== 1 : f.col + f.w - 1 !== CELL_COLS) continue;
    const r = blockEl(c.id)?.getBoundingClientRect();
    if (r && py >= r.top && py <= r.bottom) return apartTarget(root, c, side, py, bp, info);
  }
  return null;
}

function fillerTarget(root: Block, px: number, py: number, bp: Breakpoint, info: DragInfo): DropTarget | null {
  if (info.type === "section") return null;
  const grid = document.querySelector<HTMLElement>("[data-filler] .sb-section-grid");
  if (!grid || py < grid.getBoundingClientRect().top) return null;
  const edges = squareEdges(grid);
  if (!edges) return null;
  const at = clampCell({ col: edges.colAt(px - info.grab.x + 6), row: edges.rowAt(py - info.grab.y + 6), ...info.size }, { col: 1, w: colsOf(bp) });
  const indicator = { x: edges.left(at.col), y: edges.top(at.row), w: edges.right(at.col + at.w - 1) - edges.left(at.col), h: edges.bottom(at.row + at.h - 1) - edges.top(at.row), box: true, squares: squaresOf(edges, at) };
  const last = [...root.children].reverse().find((c) => !c.hidden && !hiddenAt(c, bp));
  if (last && isCellParent(last)) {
    // Rows the section shows without the block being moved, so moving its bottom block down lines up.
    const cells = layoutCells(last, bp);
    if (info.movingId) cells.delete(info.movingId);
    const offset = sectionRows(last, cells, bp);
    return { parentId: last.id, index: last.children.length, cell: clampCell({ ...at, row: at.row + offset }, frameFor(last, bp)), indicator };
  }
  return { parentId: root.id, index: root.children.length, cell: at, indicator };
}

function besideTarget(root: Block, block: Block, px: number, py: number, bp: Breakpoint): DropTarget | null {
  const at = findParent(root, block.id);
  const el = blockEl(block.id);
  if (!at || !el) return null;
  const r = el.getBoundingClientRect();
  const sideBySide = usesCells(at.parent) ? gridCols(at.parent, bp) > 1 : spanAt(block, bp) < 12;
  const before = sideBySide ? px < r.left + r.width / 2 : py < r.top + r.height / 2;
  return {
    parentId: at.parent.id,
    index: at.index + (before ? 0 : 1),
    indicator: sideBySide
      ? { x: before ? r.left - 4 : r.right + 2, y: r.top, w: 2, h: r.height }
      : { x: r.left, y: before ? r.top - 4 : r.bottom + 2, w: r.width, h: 2 },
  };
}

function insideTarget(container: Block, px: number, py: number): DropTarget | null {
  const content = childrenEl(container.id);
  if (!content) return null;
  const cr = content.getBoundingClientRect();
  const kids = container.children
    .map((c, index) => ({ index, el: blockEl(c.id) }))
    .filter((k): k is { index: number; el: HTMLElement } => !!k.el);

  if (!kids.length) {
    return { parentId: container.id, index: 0, indicator: { x: cr.left, y: cr.top, w: cr.width, h: Math.max(cr.height, 40), box: true } };
  }
  for (const k of kids) {
    const r = k.el.getBoundingClientRect();
    if (py < r.top) {
      return { parentId: container.id, index: k.index, indicator: { x: cr.left, y: r.top - 4, w: cr.width, h: 2 } };
    }
    if (py <= r.bottom && px < r.left + r.width / 2) {
      return { parentId: container.id, index: k.index, indicator: { x: r.left - 4, y: r.top, w: 2, h: r.height } };
    }
  }
  const last = kids[kids.length - 1].el.getBoundingClientRect();
  return { parentId: container.id, index: container.children.length, indicator: { x: cr.left, y: last.bottom + 2, w: cr.width, h: 2 } };
}

/**
 * Drop target for a pointer over a row in the Layers panel.
 * Top third: before the row. Bottom third: after it. Middle of a container: inside, at the end.
 * Inside a section the rows are its layers, top first, so before a row means drawn over that block.
 */
export function computeLayerTarget(root: Block, overId: string, py: number, movingId: string | null): DropTarget | null {
  const over = findBlock(root, overId);
  const el = layerEl(overId);
  if (!over || !el || blocked(root, overId, movingId)) return null;
  const r = el.getBoundingClientRect();
  const at = findParent(root, overId);
  if (!at) return null;
  const rel = (py - r.top) / r.height;
  const indent = parseFloat(el.style.paddingLeft || "0");
  if (isContainer(over) && rel > 0.3 && rel < 0.7) {
    // Into a section: on top of its layers.
    return { parentId: over.id, index: over.children.length, layer: isCellParent(over) ? 0 : undefined, indicator: { x: r.left, y: r.top, w: r.width, h: r.height, box: true } };
  }
  const before = isContainer(over) ? rel <= 0.3 : rel < 0.5;
  if (isCellParent(at.parent)) {
    const list = stackOrder(at.parent).reverse().filter((c) => c.id !== movingId);
    const pos = list.findIndex((c) => c.id === overId) + (before ? 0 : 1);
    return {
      parentId: at.parent.id,
      index: at.parent.children.length,
      layer: pos,
      indicator: { x: r.left + indent, y: before ? r.top - 1 : r.bottom - 1, w: r.width - indent, h: 2 },
    };
  }
  return {
    parentId: at.parent.id,
    index: at.index + (before ? 0 : 1),
    indicator: { x: r.left + indent, y: before ? r.top - 1 : r.bottom - 1, w: r.width - indent, h: 2 },
  };
}
