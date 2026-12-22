import { BLOCKS, emptyRoot, makeBlock } from "../blocks";
import type { Block, Cell } from "../schema";
import type { SiteTheme } from "../theme";
import { DEFAULT_THEME } from "../theme";

/**
 * Building kit for the starter templates. Every template is plain blocks on a section's squares
 * (18 across on desktop, 6 on mobile), so everything stays editable and exports like any page.
 *
 * Layout conventions, so templates share one rhythm:
 * - Columns 1 and 18 are left empty on desktop as the page's side margins; content sits on 2–17.
 * - Sections leave their first row empty as breathing room, and usually the last one too.
 * - Every block also gets a mobile spot, worked out per section (see `mobileLayout`): content is read
 *   left column first, stacked full width, buttons in pairs, with tight gaps.
 */

export type TemplatePage = { name: string; route: string; build: () => Block };
export type SiteTemplate = { id: string; name: string; kind: string; hint: string; theme: SiteTheme; pages: TemplatePage[] };

export type Props = Record<string, unknown>;
type Motion = NonNullable<Block["motion"]>;

/** Options for a placed block. `m` fixes its mobile spot (otherwise it is worked out). */
export type At = { motion?: Motion; m?: Partial<Cell>; name?: string; children?: Block[] };

const merge = (type: string, props: Props) => ({ ...structuredClone(BLOCKS[type].defaultProps), ...props });

/** A block on a section's squares: column, row, width, height (desktop). */
export function at(type: string, props: Props, col: number, row: number, w: number, h: number, o: At = {}): Block {
  const b = makeBlock(type, {
    props: merge(type, props),
    span: { desktop: Math.max(1, Math.min(12, Math.round((w * 2) / 3))) },
    place: { desktop: { col, row, w, h } },
    children: o.children ?? [],
  });
  if (o.motion) b.motion = structuredClone(o.motion);
  if (o.name) b.name = o.name;
  if (o.m) (b as Block & { _m?: Partial<Cell> })._m = o.m;
  return b;
}

/** A child of a card or stack (flows top to bottom). */
export const flow = (type: string, props: Props, motion?: Motion): Block => {
  const b = makeBlock(type, { props: merge(type, props), span: { desktop: 12 } });
  if (motion) b.motion = structuredClone(motion);
  return b;
};

/* ─── Motion ─── */

const EASE: Motion["easing"] = [0.16, 1, 0.3, 1];
const motion = (trigger: Motion["trigger"], durationMs: number, delayMs: number, tracks: [string, number[]][]): Motion => ({
  trigger,
  durationMs,
  delayMs,
  staggerMs: 0,
  easing: EASE,
  once: true,
  respectReducedMotion: true,
  tracks: tracks.map(([prop, v]) => ({ prop: prop as Motion["tracks"][number]["prop"], keys: v.map((n, i) => ({ t: i / (v.length - 1), v: n })) })),
});

/** Slides up and fades in, on page load (hero) or when scrolled into view. */
export const rise = (delayMs = 0, onLoad = false) => motion(onLoad ? "load" : "inView", 1000, delayMs, [["opacity", [0, 1]], ["y", [36, 0]]]);
/** Fades in softly. */
export const fade = (delayMs = 0, onLoad = false) => motion(onLoad ? "load" : "inView", 1200, delayMs, [["opacity", [0, 1]]]);
/** Images settle from a slight zoom as they come into view. */
export const settle = (delayMs = 0, onLoad = false) => motion(onLoad ? "load" : "inView", 1400, delayMs, [["opacity", [0, 1]], ["scale", [1.06, 1]]]);
/** Cards lift a little under the pointer. */
export const lift = (): Motion => ({ ...motion("hover", 240, 0, [["y", [0, -6]]]), easing: [0, 0, 0.2, 1] });

/* ─── Mobile layout ─── */

type Item = { b: Block; d: Cell };
/** Words in a block and its children, to tell a short caption from a paragraph. */
const wordsIn = (b: Block): number => String(b.props.text ?? "").length + b.children.reduce((n, c) => n + wordsIn(c), 0);
const deskOf = (b: Block) => b.place!.desktop!;
const overlapCols = (a: Cell, b: Cell) => a.col < b.col + b.w && b.col < a.col + a.w;

/** Mobile height of a block: media keeps its shape, text starts compact (rows grow to fit content). */
function mobileH(b: Block, d: Cell): number {
  if (["image", "video", "carousel", "chart"].includes(b.type)) return Math.max(3, Math.min(6, Math.round((6 * d.h) / d.w)));
  if (b.type === "heading") return Math.max(1, Math.ceil(d.h / 2));
  if (b.type === "text") return d.h <= 2 ? 1 : Math.ceil(d.h / 2);
  if (b.type === "stack") return Math.max(1, Math.ceil(d.h * 0.8));
  if (b.type === "card" || b.type === "accordion" || b.type === "tabs") return Math.max(2, Math.ceil(d.h * 0.8));
  return 1;
}

/**
 * Mobile spots for a section's blocks. The section is cut into bands where no block crosses; inside a
 * band, blocks whose columns overlap read together, left group first. Blocks stack full width;
 * buttons on the same desktop row sit side by side (two to a row).
 */
export function mobileLayout(children: Block[]) {
  const items: Item[] = children.map((b) => ({ b, d: deskOf(b) }));
  const fixed = items.filter((i) => (i.b as Block & { _m?: Partial<Cell> })._m);
  const loose = items.filter((i) => !fixed.includes(i)).sort((a, b) => a.d.row - b.d.row || a.d.col - b.d.col);

  // Regions: runs of rows with no empty row between. Inside one, a block nearly as wide as the page
  // splits it into the part above and the part below; each part reads column group by column group.
  const regions: Item[][] = [];
  let end = 0;
  for (const it of loose) {
    if (!regions.length || it.d.row > end + 1) regions.push([]);
    regions[regions.length - 1].push(it);
    end = Math.max(end, it.d.row + it.d.h - 1);
  }
  // Three or more narrow columns (stats, people, product tiles, footer columns) go two to a row.
  const ordered: (Item | { grid: Item[][] })[] = [];
  const readGroups = (part: Item[]) => {
    // A narrow block (a price) reads with the wider block just left of it on the same row.
    const span = (it: Item): Cell => {
      if (it.d.w > 2) return it.d;
      const left = part.find((o) => o !== it && o.d.w > 2 && o.d.row === it.d.row && o.d.col + o.d.w >= it.d.col - 1 && o.d.col < it.d.col);
      return left ? { ...it.d, col: left.d.col, w: it.d.col + it.d.w - left.d.col } : it.d;
    };
    const groups: Item[][] = [];
    for (const it of part) {
      const hits = groups.filter((g) => g.some((o) => overlapCols(span(o), span(it))));
      for (const hit of hits) groups.splice(groups.indexOf(hit), 1);
      groups.push([it, ...hits.flat()]);
    }
    groups.sort((a, b) => Math.min(...a.map((i) => i.d.col)) - Math.min(...b.map((i) => i.d.col)));
    groups.forEach((g) => g.sort((a, b) => a.d.row - b.d.row || a.d.col - b.d.col));
    const narrow = groups.length >= 3 && groups.every((g) => g.every((i) => i.d.w <= 5 && !["card", "accordion", "tabs", "carousel", "chart", "video"].includes(i.b.type) && !(i.b.type === "stack" && wordsIn(i.b) > 48)));
    if (narrow) ordered.push({ grid: groups });
    else for (const g of groups) ordered.push(...g);
  };
  for (const region of regions) {
    let part: Item[] = [];
    for (const it of region) {
      if (it.d.w >= 14) {
        readGroups(part.filter((p) => p.d.row < it.d.row));
        part = part.filter((p) => p.d.row >= it.d.row);
        ordered.push(it);
      } else part.push(it);
    }
    readGroups(part);
  }

  let row = Math.min(2, loose[0]?.d.row ?? 1);
  // Fixed spots first, so loose blocks start below any fixed ones placed at the top.
  for (const f of fixed) {
    const m = (f.b as Block & { _m?: Partial<Cell> })._m!;
    const cell = { col: m.col ?? 1, row: m.row ?? 1, w: m.w ?? 6, h: m.h ?? 1 };
    f.b.place = { ...f.b.place, mobile: cell };
    row = Math.max(row, cell.row + cell.h);
  }
  const put = (it: Item, col: number, w: number, h: number) => (it.b.place = { ...it.b.place, mobile: { col, row, w, h } });
  let prev: Item | null = null;
  for (let i = 0; i < ordered.length; i++) {
    const e = ordered[i];
    if ("grid" in e) {
      const first = e.grid[0][0];
      if (prev && first.d.row > prev.d.row + prev.d.h) row += 1;
      for (let k = 0; k < e.grid.length; k += 2) {
        let tallest = 0;
        e.grid.slice(k, k + 2).forEach((g, side) => {
          let r = row;
          for (const it of g) {
            const h = ["image", "video"].includes(it.b.type) ? Math.max(2, Math.min(5, Math.round((3 * it.d.h) / it.d.w))) : 1;
            it.b.place = { ...it.b.place, mobile: { col: 1 + side * 3, row: r, w: 3, h } };
            r += h;
          }
          tallest = Math.max(tallest, r - row);
        });
        row += tallest + (k + 2 < e.grid.length && e.grid[k].length > 1 ? 1 : 0);
      }
      prev = e.grid[e.grid.length - 1].slice(-1)[0];
      continue;
    }
    const it = e;
    if (prev && it.d.row > prev.d.row + prev.d.h) row += 1; // a gap on desktop keeps a small one
    if (it.b.type === "button" || it.b.type === "popup") {
      // Buttons sharing a desktop row pair up.
      const mates = [it];
      const nextItem = () => ordered[i + 1] as Item | { grid: Item[][] } | undefined;
      for (let n = nextItem(); n && !("grid" in n) && ["button", "popup"].includes(n.b.type) && n.d.row === it.d.row && mates.length < 2; n = nextItem()) {
        mates.push(n);
        i++;
      }
      const w = mates.length === 1 ? 6 : 3;
      mates.forEach((m, k) => put(m, 1 + k * 3, w, 1));
      row += 1;
      prev = mates[mates.length - 1];
      continue;
    }
    const h = mobileH(it.b, it.d);
    const next = ordered[i + 1];
    if (next && !("grid" in next) && next.d.row === it.d.row && next.d.col > it.d.col && next.b.type !== "button") {
      if (next.d.w <= 2 && it.d.w > 2) {
        // A narrow block after it (a price) keeps its place on the right.
        const wide = String(next.b.props.text ?? "").length > 4 ? 2 : 1;
        put(it, 1, 6 - wide, h);
        put(next, 7 - wide, wide, h);
        i++;
        row += h;
        prev = next;
        continue;
      }
      if (it.d.w <= 2) {
        // A narrow block before it (a number) stays on its left.
        const nh = mobileH(next.b, next.d);
        put(it, 1, 1, nh);
        put(next, 2, 5, nh);
        i++;
        row += nh;
        prev = next;
        continue;
      }
    }
    put(it, 1, 6, h);
    row += h;
    prev = it;
  }
  for (const it of items) delete (it.b as Block & { _m?: Partial<Cell> })._m;
}

/* ─── Sections and pages ─── */

export function section(rows: number, children: Block[], props: Props = {}): Block {
  mobileLayout(children);
  return makeBlock("section", { props: { ...merge("section", {}), rows, ...props }, span: { desktop: 12 }, children });
}

/** A section with a background colour that runs to the window edges. */
export const band = (bg: string, rows: number, children: Block[], props: Props = {}) =>
  section(rows, children, { fullBleed: true, ...props, style: { bg, ...((props.style as Props) ?? {}) } });

export const page = (...sections: Block[]): Block => ({ ...emptyRoot(), children: sections });

/* ─── Content props ─── */

type Align = "start" | "center" | "end";

/** A heading. `size` (px, desktop) makes it a display headline; it scales down on smaller screens. */
export const h = (text: string, level: "h1" | "h2" | "h3" | "h4", o: { align?: Align; size?: number; weight?: number; color?: string; italic?: boolean; tight?: boolean; caps?: boolean } = {}) => ({
  text,
  level,
  align: o.align ?? "start",
  style: {
    ...(o.size ? { size: o.size } : {}),
    ...(o.weight ? { weight: o.weight } : {}),
    ...(o.color ? { color: o.color } : {}),
    ...(o.italic ? { italic: true } : {}),
    ...(o.caps ? { transform: "uppercase" } : {}),
    ...(o.size && o.size >= 56 ? { lineHeight: o.tight === false ? 1.08 : 0.98, letterSpacing: o.caps ? -0.01 : -0.035 } : {}),
  },
});

export const t = (text: string, size: "sm" | "md" | "lg" = "md", o: { align?: Align; color?: string; weight?: number; lh?: number } = {}) => ({
  text,
  size,
  align: o.align ?? "start",
  style: { ...(o.color ? { color: o.color } : {}), ...(o.weight ? { weight: o.weight } : {}), ...(o.lh ? { lineHeight: o.lh } : {}) },
});

/** Small uppercase label above a heading. */
export const eyebrow = (text: string, o: { align?: Align; color?: string } = {}) => ({
  text,
  size: "sm",
  align: o.align ?? "start",
  style: { transform: "uppercase", letterSpacing: 0.16, weight: 600, color: o.color ?? "theme:accent" },
});

export const btn = (label: string, href: string, variant: "primary" | "secondary" | "text" = "primary", style: Props = {}) => ({
  label,
  href,
  variant,
  fullWidth: variant !== "text",
  style,
});

/** A quiet link (nav items): no underline. */
export const link = (label: string, href: string, style: Props = {}) => ({ label, href, variant: "text", style: { underline: false, weight: 500, ...style } });

export const img = (alt: string, style: Props = {}) => ({ src: "", alt, fit: false, style });

/* ─── Shared pieces ─── */

/**
 * Logo left, up to three quiet links, a button on the right. On mobile: logo and button on the
 * first row, the links on the second.
 */
export function nav(links: [string, string][], cta: [string, string] | null, o: { bg?: string; dark?: boolean; ctaVariant?: "primary" | "secondary"; pin?: boolean } = {}) {
  const ls = links.slice(0, 3);
  const children = [
    at("logo", { height: 30, version: o.dark ? "dark" : "main" }, 2, 1, 5, 1, { m: { col: 1, row: 1, w: cta ? 3 : 6, h: 1 } }),
    ...ls.map(([label, href], i) => at("button", link(label, href), (cta ? 9 : 11) + i * 2, 1, 2, 1, { m: { col: 1 + i * 2, row: 2, w: 2, h: 1 } })),
    ...(cta ? [at("button", btn(cta[0], cta[1], o.ctaVariant ?? "primary"), 15, 1, 3, 1, { m: { col: 4, row: 1, w: 3, h: 1 } })] : []),
  ];
  return section(1, children, { ...(o.pin ? { pin: "top" } : {}), ...(o.bg ? { fullBleed: true, style: { bg: o.bg } } : {}) });
}

/**
 * Footer: an optional closing call to action, three columns of details, an oversized wordmark and a
 * fine print line. `cols` are [title, lines] pairs; `cta` is [headline, button label, link].
 */
export function footer(brand: string, cols: [string, string][], fine: string, o: { bg?: string; light?: boolean; size?: number; weight?: number; cta?: [string, string, string] } = {}) {
  const bg = o.bg ?? "theme:dark";
  const top = o.cta ? 5 : 0;
  return band(bg, 7 + top, [
    ...(o.cta
      ? [
          at("heading", h(o.cta[0], "h2", { size: 88, weight: o.weight ?? 400 }), 2, 2, 11, 2, { motion: rise() }),
          at("button", btn(o.cta[1], o.cta[2], o.light ? "primary" : "secondary"), 14, 3, 4, 1, { motion: rise(150) }),
          at("divider", { thickness: 1 }, 2, 5, 16, 1),
        ]
      : []),
    ...cols.slice(0, 3).flatMap(([title, body], i) => [
      at("text", eyebrow(title, { color: o.light ? "theme:muted" : "theme:onDark" }), 2 + i * 4, top + 2, 4, 1),
      at("text", t(body, "sm", { lh: 1.8 }), 2 + i * 4, top + 3, 4, 2),
    ]),
    at("button", btn("Back to top ↑", "#", "text", { underline: false }), 15, top + 2, 3, 1),
    at("divider", { thickness: 1 }, 2, top + 5, 16, 1),
    at("heading", h(brand, "h1", { size: o.size ?? 132, weight: o.weight ?? 400 }), 2, top + 6, 11, 1),
    at("text", t(fine, "sm", { align: "end" }), 13, top + 6, 5, 1),
  ]);
}

/** A title with a line of text under it, as one block (a stack), so they sit tight together. */
export const titled = (title: string, body: string, col: number, row: number, w: number, hgt = 1, o: { level?: "h3" | "h4"; weight?: number; size?: "sm" | "md"; delay?: number } = {}) =>
  at("stack", { gap: 4 }, col, row, w, hgt, {
    motion: rise(o.delay ?? 0),
    children: [flow("heading", h(title, o.level ?? "h4", { weight: o.weight ?? 600 })), flow("text", t(body, o.size ?? "sm"))],
  });

/** Numbered rows with a hairline between: 01 Title — text. Takes 2 rows each, from `row`. */
export function indexList(items: [string, string][], row: number, o: { col?: number; w?: number; numbers?: boolean } = {}) {
  const col = o.col ?? 2;
  const w = o.w ?? 16;
  return items.flatMap(([title, body], i) => {
    const r = row + i * 2;
    const numW = o.numbers === false ? 0 : 2;
    const titleW = Math.round((w - numW) * 0.42);
    return [
      at("divider", { thickness: 1 }, col, r, w, 1),
      ...(numW ? [at("text", t(String(i + 1).padStart(2, "0"), "sm", { color: "theme:accent", weight: 600 }), col, r + 1, numW, 1, { motion: fade(i * 80) })] : []),
      at("heading", h(title, "h3", { weight: 500 }), col + numW, r + 1, titleW, 1, { motion: rise(i * 80) }),
      at("text", t(body, "md"), col + numW + titleW + 1, r + 1, w - numW - titleW - 1, 1, { motion: rise(i * 80 + 60) }),
    ];
  });
}

/** Big numbers in a row: [figure, label]. Takes 2 rows from `row`. */
export function stats(items: [string, string][], row: number, o: { col?: number; w?: number; color?: string; size?: number } = {}) {
  const col = o.col ?? 2;
  const each = Math.floor((o.w ?? 16) / items.length);
  return items.flatMap(([n, label], i) => [
    at("heading", h(n, "h2", { size: o.size ?? 64, weight: 500, color: o.color }), col + i * each, row, each, 1, { motion: rise(i * 100) }),
    at("text", t(label, "sm", { color: "theme:muted" }), col + i * each, row + 1, each - 1, 1, { motion: fade(i * 100 + 100) }),
  ]);
}

/** A card with a small label, a title and a line of text. */
export const card = (label: string, title: string, body: string, col: number, row: number, w: number, hgt: number, style: Props = {}, motionDelay = 0) =>
  at("card", { padding: 32, gap: 12, style: { bg: "theme:surface", ...style } }, col, row, w, hgt, {
    motion: rise(motionDelay),
    children: [
      ...(label ? [flow("text", eyebrow(label, { color: "theme:accent" }))] : []),
      flow("heading", h(title, "h3", { weight: 500 })),
      flow("text", t(body, "md")),
    ],
  });

/** Template theme from a palette, fonts and brand name. */
export const theme = (brandName: string, colors: SiteTheme["colors"], headingFont: string, bodyFont: string, baseSize = 17, radius = 0): SiteTheme => ({
  ...DEFAULT_THEME,
  colors,
  swatches: [],
  brandName,
  headingFont,
  bodyFont,
  baseSize,
  radius,
});

/**
 * The opening section of an inner page: label, big title and an intro, with an image on the right
 * when `image` (its alt text) is given.
 */
export function pageHero(label: string, title: string, intro: string, o: { size?: number; weight?: number; image?: string; caps?: boolean; rows?: number } = {}) {
  const rows = o.rows ?? (o.image ? 8 : 6);
  const titleRows = title.includes("\n") ? 3 : 2;
  return section(rows, [
    at("text", eyebrow(label), 2, 2, 8, 1, { motion: fade(0, true) }),
    at("heading", h(title, "h1", { size: o.size ?? 112, weight: o.weight, caps: o.caps }), 2, 3, o.image ? 10 : 15, titleRows, { motion: rise(100, true) }),
    at("text", t(intro, "lg"), 2, 3 + titleRows, o.image ? 7 : 8, 1, { motion: rise(200, true) }),
    ...(o.image ? [at("image", img(o.image), 13, 2, 5, rows - 2, { motion: settle(150, true) })] : []),
  ]);
}

/** A row of client or partner names set as quiet wordmarks (swap for logo images). One row. */
export const nameRow = (names: string[], row: number, o: { col?: number; w?: number; font?: string; color?: string } = {}) => {
  const col = o.col ?? 2;
  const each = Math.floor((o.w ?? 16) / names.length);
  return names.map((n, i) =>
    at("text", { text: n, size: "lg", align: "center", style: { weight: 700, letterSpacing: -0.02, color: o.color ?? "theme:muted", ...(o.font ? { font: o.font } : {}) } }, col + i * each, row, each, 1, { motion: fade(i * 80) }),
  );
};

/** A quote with the person's name under it. Takes 4 rows from `row`. */
export const quote = (text: string, who: string, row: number, o: { col?: number; w?: number; size?: number; italic?: boolean; align?: "start" | "center"; weight?: number } = {}) => [
  at("heading", h(text, "h2", { size: o.size ?? 44, weight: o.weight ?? 400, italic: o.italic, align: o.align ?? "center" }), o.col ?? 3, row, o.w ?? 14, 3, { motion: rise() }),
  at("text", t(who, "sm", { align: o.align ?? "center", color: "theme:muted" }), o.col ?? 3, row + 3, o.w ?? 14, 1, { motion: fade(150) }),
];
