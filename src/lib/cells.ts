import type { Block, Breakpoint, Cell } from "./schema";

/**
 * Sections lay their children out on a grid of square cells, 18 across.
 * Blocks snap to whole squares, so a page is built like blocks stacked on a grid.
 * Desktop and tablet use the cells (tablet falls back to the desktop position);
 * mobile stacks the children full width in reading order.
 *
 * A section's `cellGrid` prop says which grid its positions were saved on: 18 (now), 6 (big squares,
 * Dec 2026) or none (the first grid, 24 squares). Older positions are converted when read, so pages
 * keep their look, and written back on the 18-square grid the first time the section is edited
 * (`migrateSection`).
 */
export const CELL_COLS = 18;
/** Squares across on mobile: a third of desktop's, so they stay big enough to touch. */
export const MOBILE_COLS = 6;
export const colsOf = (bp: Breakpoint) => (bp === "mobile" ? MOBILE_COLS : CELL_COLS);
export const CELL_GAP = 8;
export const MIN_ROWS = 1;
/** Marker on a section whose positions are in 18-square units. */
export const CELL_GRID = 18;

/** True when this block lays out its children on cells. */
export const isCellParent = (b: Block | null | undefined): boolean => b?.type === "section";

export const isLegacySection = (b: Block) => b.type === "section" && b.props.cellGrid !== CELL_GRID;

/** How many of today's squares one saved square of this section is. */
const scaleOf = (section: Block) => CELL_COLS / (section.props.cellGrid === 6 ? 6 : 24);

/** A position saved on an older grid, scaled by `f` into today's squares. */
export function fromLegacy(c: Cell, f = CELL_COLS / 24): Cell {
  return {
    col: Math.floor((c.col - 1) * f) + 1,
    row: Math.floor((c.row - 1) * f) + 1,
    w: Math.max(1, Math.round(c.w * f)),
    h: Math.max(1, Math.round(c.h * f)),
  };
}

/** Size a new block takes when dropped on a section, in squares. */
const DEFAULT_SIZE: Record<string, { w: number; h: number }> = {
  heading: { w: 9, h: 2 },
  text: { w: 9, h: 1 },
  button: { w: 3, h: 1 },
  image: { w: 6, h: 6 },
  video: { w: 9, h: 6 },
  card: { w: 6, h: 5 },
  stack: { w: 6, h: 3 },
  grid: { w: 18, h: 6 },
  collection: { w: 18, h: 6 },
  table: { w: 18, h: 6 },
  form: { w: 9, h: 6 },
  spacer: { w: 18, h: 1 },
  tabs: { w: 9, h: 4 },
  accordion: { w: 9, h: 5 },
  carousel: { w: 12, h: 6 },
  popup: { w: 3, h: 1 },
  chart: { w: 9, h: 5 },
  embed: { w: 9, h: 6 },
  divider: { w: 18, h: 1 },
};

export function defaultSize(b: Block): { w: number; h: number } {
  const d = DEFAULT_SIZE[b.type];
  if (d) return d;
  return { w: Math.max(1, Math.min(CELL_COLS, Math.ceil(b.span.desktop * 1.5))), h: 1 };
}

/**
 * The columns a section's box covers on the page's 18 squares (all of them unless it was narrowed
 * from a side). Its blocks stay inside these columns; squares beside a narrow section stay visible.
 * Positions are always in page columns, so a section's squares line up with every other section's.
 */
export type Frame = { col: number; w: number };
export const FULL_FRAME: Frame = { col: 1, w: CELL_COLS };

export function sectionFrame(section: Block | null | undefined): Frame {
  const f = section?.props.frame as { col?: unknown; w?: unknown } | undefined;
  if (!f || typeof f !== "object" || typeof f.col !== "number" || typeof f.w !== "number" || !Number.isFinite(f.col) || !Number.isFinite(f.w)) return FULL_FRAME;
  const w = Math.max(1, Math.min(CELL_COLS, Math.round(f.w)));
  const col = Math.max(1, Math.min(CELL_COLS - w + 1, Math.round(f.col)));
  return { col, w };
}

export const isNarrow = (f: Frame) => f.w < CELL_COLS;

/** True when two cells share at least one square. */
export const overlaps = (a: Cell, b: Cell) => a.col < b.col + b.w && b.col < a.col + a.w && a.row < b.row + b.h && b.row < a.row + a.h;

/** The first spot at or below `cell`, in its column, that overlaps none of `taken`. */
export function freeCell(cell: Cell, taken: Iterable<Cell>, frame: Frame = FULL_FRAME): Cell {
  const list = [...taken];
  let c = clampCell(cell, frame);
  for (let i = 0; i < 400 && list.some((t) => overlaps(c, t)); i++) c = { ...c, row: c.row + 1 };
  return c;
}

export const placeKey = (bp: Breakpoint): "desktop" | "tablet" | "mobile" => bp;

/** The columns a section's blocks can use at a breakpoint: its own on desktop and tablet, all 6 on mobile. */
export function frameFor(section: Block | null | undefined, bp: Breakpoint): Frame {
  return bp === "mobile" ? { col: 1, w: MOBILE_COLS } : sectionFrame(section);
}

/** Blocks that take the full width of a phone (text and media read best that way). */
const FULL_ON_MOBILE = new Set(["heading", "text", "image", "video", "card", "stack", "grid", "collection", "table", "form", "spacer", "divider", "tabs", "accordion", "carousel", "chart", "embed"]);

/** Size of a block on mobile's 6 squares, from its desktop size. Rows still grow to fit content. */
export function mobileSize(b: Block, desk: Cell): { w: number; h: number } {
  const w = FULL_ON_MOBILE.has(b.type) ? MOBILE_COLS : Math.max(2, Math.min(MOBILE_COLS, Math.ceil(desk.w / 3)));
  // Media keeps its shape; everything else keeps its rows (and grows if its content needs more).
  const h = ["image", "video", "carousel", "chart", "embed"].includes(b.type) ? Math.max(1, Math.round((w * desk.h) / desk.w)) : desk.h;
  return { w, h: Math.max(1, Math.min(150, h)) };
}

/**
 * Mobile layout: blocks moved or resized on mobile keep that spot; the rest flow left to right and
 * top to bottom in desktop reading order, each at its mobile size, skipping taken squares.
 */
function layoutMobile(section: Block): Map<string, Cell> {
  const frame = { col: 1, w: MOBILE_COLS };
  const desk = layoutCells(section, "desktop");
  const out = new Map<string, Cell>();
  const order = [...section.children].sort((a, b) => {
    const x = desk.get(a.id)!;
    const y = desk.get(b.id)!;
    return x.row - y.row || x.col - y.col;
  });
  for (const c of order) {
    const p = c.place?.mobile;
    if (p) out.set(c.id, freeCell(clampCell(p, frame), out.values(), frame));
  }
  let row = 1;
  let col = 1;
  for (const c of order) {
    if (out.has(c.id)) continue;
    const { w, h } = mobileSize(c, desk.get(c.id)!);
    let cell: Cell | null = null;
    for (let r = row; !cell && r < row + 400; r++)
      for (let k = r === row ? col : 1; k + w - 1 <= MOBILE_COLS; k++) {
        const t = { col: k, row: r, w, h };
        if (![...out.values()].some((o) => overlaps(o, t))) {
          cell = t;
          break;
        }
      }
    cell ??= { col: 1, row, w, h };
    out.set(c.id, cell);
    row = cell.row;
    col = cell.col + w;
  }
  return out;
}

/** A cell kept on the grid and inside the section's columns (`frame`). */
export function clampCell(c: Cell, frame: Frame = FULL_FRAME): Cell {
  const w = Math.max(1, Math.min(frame.w, Math.round(c.w)));
  const h = Math.max(1, Math.min(150, Math.round(c.h)));
  const col = Math.max(frame.col, Math.min(frame.col + frame.w - w, Math.round(c.col)));
  const row = Math.max(1, Math.min(300, Math.round(c.row)));
  return { col, row, w, h };
}

/**
 * Cell of every child of a section at a breakpoint, in squares. Blocks never share a square:
 * if two stored positions overlap (an old page converted to bigger squares), the later one in
 * reading order moves down to the first free spot. Children without a stored position
 * (added from the library without a drop point) are packed left to right below the others.
 */
export function layoutCells(section: Block, bp: Breakpoint): Map<string, Cell> {
  if (bp === "mobile") return layoutMobile(section);
  const out = new Map<string, Cell>();
  const key = placeKey(bp);
  const legacy = isLegacySection(section);
  const f = scaleOf(section);
  const frame = sectionFrame(section);
  const loose: Block[] = [];
  const placed: { id: string; cell: Cell }[] = [];
  for (const c of section.children) {
    const p = (key === "tablet" ? (c.place?.tablet ?? c.place?.desktop) : c.place?.desktop) ?? null;
    if (p) placed.push({ id: c.id, cell: clampCell(legacy ? fromLegacy(p, f) : p, frame) });
    else loose.push(c);
  }
  placed.sort((a, b) => a.cell.row - b.cell.row || a.cell.col - b.cell.col);
  let bottom = 0;
  for (const { id, cell } of placed) {
    const c = freeCell(cell, out.values(), frame);
    out.set(id, c);
    bottom = Math.max(bottom, c.row + c.h - 1);
  }
  let col = frame.col;
  let row = bottom + 1;
  let rowH = 0;
  for (const c of loose) {
    const size = defaultSize(c);
    const w = Math.min(size.w, frame.w);
    const h = size.h;
    if (col + w > frame.col + frame.w) {
      col = frame.col;
      row += rowH;
      rowH = 0;
    }
    out.set(c.id, { col, row, w, h });
    col += w;
    rowH = Math.max(rowH, h);
  }
  return out;
}

/** The section's own height setting, in squares. */
export function ownRows(section: Block): number {
  const r = section.props.rows;
  if (typeof r !== "number" || !Number.isFinite(r)) return isLegacySection(section) ? 3 : 6;
  return Math.max(MIN_ROWS, isLegacySection(section) ? Math.ceil(r * scaleOf(section)) : Math.round(r));
}

/** Rows a section shows: its own height setting, or more if a child reaches further down. */
export function sectionRows(section: Block, cells: Map<string, Cell>, bp: Breakpoint = "desktop"): number {
  // On mobile the blocks restack, so the desktop height setting doesn't apply (unless it is empty).
  const own = bp === "mobile" && cells.size ? 0 : ownRows(section);
  let bottom = 0;
  for (const c of cells.values()) bottom = Math.max(bottom, c.row + c.h - 1);
  return Math.max(MIN_ROWS, own, bottom);
}

/**
 * Rewrite a section saved on an older grid in 18-square units (positions, tablet
 * positions and height), and mark it. Sections already on the new grid are returned as is.
 */
export function migrateSection(section: Block): Block {
  if (!isLegacySection(section)) return section;
  const desk = layoutCells(section, "desktop");
  const tab = layoutCells(section, "tablet");
  const children = section.children.map((c) => {
    if (!c.place) return c;
    const place = { desktop: c.place.desktop ? desk.get(c.id) : undefined, tablet: c.place.tablet ? tab.get(c.id) : undefined };
    return { ...c, place };
  });
  return { ...section, props: { ...section.props, cellGrid: CELL_GRID, rows: ownRows(section) }, children };
}

/**
 * Write every child's desktop position into the tree and sort children into reading order
 * (top to bottom, then left to right). Reading order is the DOM order, so screen readers,
 * keyboard focus and the mobile stack follow what the page shows on desktop.
 * Call `migrateSection` first: positions written here are in 18-square units.
 */
export function settleSection(input: Block): Block {
  const section = migrateSection(input);
  const cells = layoutCells(section, "desktop");
  const children = section.children.map((c) => {
    const at = cells.get(c.id)!;
    const d = c.place?.desktop;
    return d && d.col === at.col && d.row === at.row && d.w === at.w && d.h === at.h ? c : { ...c, place: { ...c.place, desktop: at } };
  });
  const pos = (c: Block) => c.place!.desktop!;
  const sorted = [...children].sort((a, b) => pos(a).row - pos(b).row || pos(a).col - pos(b).col);
  const same = section === input && sorted.every((c, i) => c === section.children[i]);
  return same ? section : { ...section, children: sorted };
}

/**
 * A section's blocks rescaled from `from` rows to `to` rows, so they grow or shrink with it.
 * Each block keeps its columns; its top and bottom edges move in proportion. Null when that
 * isn't possible (a block would get no rows, or two blocks would share a square): the section
 * can't be made that small without breaking its blocks.
 */
export function scaleRows(cells: Map<string, Cell>, from: number, to: number): Map<string, Cell> | null {
  if (to < MIN_ROWS || from < 1) return null;
  const out = new Map<string, Cell>();
  for (const [id, c] of cells) {
    const top = Math.round(((c.row - 1) * to) / from) + 1;
    const end = Math.round(((c.row + c.h - 1) * to) / from);
    if (end < top) return null;
    const cell = { ...c, row: top, h: end - top + 1 };
    for (const o of out.values()) if (overlaps(o, cell)) return null;
    out.set(id, cell);
  }
  return out;
}

/**
 * A section's blocks rescaled from the columns `from` to the columns `to` (the section was narrowed
 * or widened from a side). Each block keeps its rows; its left and right edges move in proportion.
 * Null when a block would get no columns or two blocks would share a square.
 */
export function scaleCols(cells: Map<string, Cell>, from: Frame, to: Frame): Map<string, Cell> | null {
  if (to.w < 1 || from.w < 1) return null;
  const out = new Map<string, Cell>();
  for (const [id, c] of cells) {
    const left = Math.round(((c.col - from.col) * to.w) / from.w) + to.col;
    const end = Math.round(((c.col + c.w - from.col) * to.w) / from.w) + to.col - 1;
    if (end < left) return null;
    const cell = { ...c, col: left, w: end - left + 1 };
    for (const o of out.values()) if (overlaps(o, cell)) return null;
    out.set(id, cell);
  }
  return out;
}

/**
 * A section's blocks after dragging its top (`n`) or bottom (`s`) edge from `rows` to `want` rows.
 * Making it taller grows the blocks with it. Making it shorter first takes away empty rows on the
 * dragged side (blocks stay as they are); only past the blocks does it shrink them. Null when the
 * blocks can't be made that small.
 */
export function fitRows(cells: Map<string, Cell>, rows: number, want: number, edge: "n" | "s"): Map<string, Cell> | null {
  if (want < MIN_ROWS) return null;
  if (want >= rows) return scaleRows(cells, rows, want);
  const list = [...cells.values()];
  if (!list.length) return new Map(cells);
  let top = Infinity;
  let bottom = 0;
  for (const c of list) {
    top = Math.min(top, c.row);
    bottom = Math.max(bottom, c.row + c.h - 1);
  }
  // Dragging the top edge removes rows above the blocks, so they move up.
  const up = edge === "n" ? Math.min(top - 1, rows - want) : 0;
  const moved = new Map([...cells].map(([id, c]) => [id, { ...c, row: c.row - up }] as const));
  const extent = bottom - up;
  return want >= extent ? moved : scaleRows(moved, extent, want);
}

/**
 * A section's blocks after dragging its left (`w`) or right (`e`) side from columns `from` to `to`.
 * Like `fitRows`: wider grows the blocks; narrower first takes away empty columns on that side.
 */
export function fitCols(cells: Map<string, Cell>, from: Frame, to: Frame, edge: "e" | "w"): Map<string, Cell> | null {
  if (to.w < 1) return null;
  if (to.w >= from.w) return scaleCols(cells, from, to);
  const list = [...cells.values()];
  if (!list.length) return new Map(cells);
  let left = Infinity;
  let right = 0;
  for (const c of list) {
    left = Math.min(left, c.col);
    right = Math.max(right, c.col + c.w - 1);
  }
  const end = to.col + to.w - 1;
  if (edge === "e") {
    if (right <= end) return new Map(cells);
    return scaleCols(cells, { col: from.col, w: right - from.col + 1 }, to);
  }
  if (left >= to.col) return new Map(cells);
  return scaleCols(cells, { col: left, w: from.col + from.w - left }, to);
}

/**
 * How the page's sections share rows. Sections follow each other left to right on the page's 18
 * columns: one that starts right of the previous one's columns sits beside it, otherwise it starts a
 * new row (the same rule CSS grid placement follows). `gaps` are the free columns in a row, with the
 * page index a new section there is inserted at; `rows` is the tallest section's height in squares.
 */
export type Band = { members: { id: string; index: number; frame: Frame }[]; gaps: { index: number; frame: Frame }[]; rows: number };

export function pageBands(root: Block, bp: Breakpoint): Band[] {
  const bands: Band[] = [];
  let cur: Band | null = null;
  let next = CELL_COLS + 1;
  root.children.forEach((c, index) => {
    if (c.hidden) return;
    const frame = isCellParent(c) && bp !== "mobile" ? sectionFrame(c) : FULL_FRAME;
    if (!cur || frame.col < next) {
      cur = { members: [], gaps: [], rows: 0 };
      bands.push(cur);
    }
    cur.members.push({ id: c.id, index, frame });
    cur.rows = Math.max(cur.rows, isCellParent(c) ? sectionRows(c, layoutCells(c, bp)) : 0);
    next = frame.col + frame.w;
  });
  for (const band of bands) {
    let col = 1;
    for (const m of band.members) {
      if (m.frame.col > col) band.gaps.push({ index: m.index, frame: { col, w: m.frame.col - col } });
      col = m.frame.col + m.frame.w;
    }
    const last = band.members[band.members.length - 1];
    if (col <= CELL_COLS) band.gaps.push({ index: last.index + 1, frame: { col, w: CELL_COLS - col + 1 } });
  }
  return bands;
}

/**
 * A block placed as a section of its own beside others: the new section's page index, columns and
 * height, and the section that gives up those columns (shrunk from side `side`), if any.
 */
export type Apart = { index: number; frame: Frame; rows: number; shrink?: { id: string; frame: Frame; side: "e" | "w" } };

/** A section with `rows` empty rows added above its blocks (a section dropped lower down the squares). */
export function shiftSection(input: Block, rows: number): Block {
  const section = migrateSection(input);
  if (rows <= 0 || !isCellParent(section)) return section;
  const cells = layoutCells(section, "desktop");
  const down = (c: Cell | undefined) => (c ? { ...c, row: c.row + rows } : undefined);
  return {
    ...section,
    props: { ...section.props, rows: sectionRows(section, cells) + rows },
    children: section.children.map((c) => ({ ...c, place: { desktop: down(cells.get(c.id)), tablet: down(c.place?.tablet) } })),
  };
}
