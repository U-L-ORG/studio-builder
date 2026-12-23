import { makeBlock, BLOCKS } from "../blocks";
import { startDate } from "../countdown";
import { EFFECTS } from "../effects/model";
import type { Block } from "../schema";
import { at, btn, eyebrow, fade, flow, h, img, rise, settle, t, type At, type Props } from "../templates/kit";

/**
 * Shared pieces of the ready-made sections, on top of the templates' kit.
 *
 * Rules every section follows, so it looks right on any site it is dropped into:
 * - Colours are theme references only, and corners and fonts come from the theme, so the brand kit restyles it.
 * - On a dark or accent band, text and buttons use that band's own "text on…" colour. The accent colour is
 *   never used on a dark band: in some brand kits the two are the same colour.
 * - Links are "#" until they are filled in (the Site check lists them).
 */

export type SectionKind =
  | "Headers" | "Heroes"
  | "About" | "Statements" | "How it works" | "History"
  | "Services" | "Features" | "Products" | "Price lists" | "Menus" | "Listings" | "Events" | "Countdowns" | "Comparisons"
  | "Portfolio" | "Galleries" | "Before and after" | "Videos"
  | "Testimonials" | "Numbers" | "Client logos" | "Awards and press" | "Promises"
  | "Teams" | "Jobs"
  | "Calls to action" | "Contact" | "FAQs"
  | "Scroll showpieces" | "Moving strips"
  | "Footers";

/** Kinds of business a section is written for. Sections without one suit any. */
export const SECTORS = ["Restaurant", "Shop", "Fitness", "Law", "Health", "Beauty", "Hotel", "Property", "Events", "Creative", "Software", "Trades", "Education"] as const;
export type Sector = (typeof SECTORS)[number];

export type LibrarySection = { id: string; kind: SectionKind; label: string; hint: string; build: () => Block; sectors?: readonly Sector[] };

/** Writes a kind's sections on one line each: id, name, hint, the section, and who it is for. */
export const of =
  (kind: SectionKind) =>
  (id: string, label: string, hint: string, build: () => Block, ...sectors: Sector[]): LibrarySection => ({ id, kind, label, hint, build, ...(sectors.length ? { sectors } : {}) });

/** What the band behind a block is: the page itself (or a light surface), the dark colour, or the accent. */
export type Ground = "page" | "dark" | "accent";
/** A phone spot: column, row, width, height (6 squares across). */
export const spot = (col: number, row: number, w: number, hgt: number) => ({ col, row, w, h: hgt });
const on = { dark: "theme:onDark", accent: "theme:onAccent" } as const;

/** Small label above a title, in a colour that reads on the band. */
export const label = (text: string, ground: Ground = "page", align: "start" | "center" | "end" = "start") => eyebrow(text, { align, color: ground === "page" ? "theme:accent" : on[ground] });

/** A filled button that stands out on the band. */
export const cta = (text: string, ground: Ground = "page") =>
  ground === "dark" ? btn(text, "#", "primary", { bg: "theme:onDark", color: "theme:dark" }) : btn(text, "#");

/** Label and big title, from row 2: takes row 2 for the label and `rows` rows for the title.
 * `phone`: also fix them to the top on phones, for sections that give every block its phone spot. */
export const title = (small: string, big: string, o: { ground?: Ground; col?: number; w?: number; rows?: number; size?: number; align?: "start" | "center"; phone?: boolean } = {}) => [
  at("text", label(small, o.ground, o.align), o.col ?? 2, 2, o.w ?? 10, 1, { motion: fade(), ...(o.phone ? { m: { col: 1, row: 2, w: 6, h: 1 } } : {}) }),
  at("heading", h(big, "h2", { size: o.size ?? 60, align: o.align }), o.col ?? 2, 3, o.w ?? 10, o.rows ?? 2, { motion: rise(), ...(o.phone ? { m: { col: 1, row: 3, w: 6, h: 1 } } : {}) }),
];

/** A block inside a card or stack that takes `n` of its 12 columns on every device, so two can share a line. */
export const part = (type: string, props: Props, n: number): Block =>
  makeBlock(type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props }, span: { desktop: n, tablet: n, mobile: n } });

/** One line of a menu or price list: the name with its price on the right, and a description under it. */
export const priced = (name: string, price: string, about: string, col: number, row: number, w: number, o: At & { delay?: number } = {}) =>
  at("stack", { gap: 2 }, col, row, w, 1, {
    motion: rise(o.delay ?? 0),
    ...o,
    children: [
      part("heading", h(name, "h4", { weight: 600 }), 8),
      part("text", t(price, "md", { align: "end", weight: 600 }), 4),
      ...(about ? [part("text", t(about, "sm"), 12)] : []),
    ],
  });

/** Ready-made effects (lib/effects) by id, as props: fx("aurora"), fx(["drift", 60], "tilt"). */
export const fx = (...ids: (string | [string, number])[]): Props => ({
  fx: Object.fromEntries(
    ids.map((x) => {
      const [id, amount] = typeof x === "string" ? [x, undefined] : x;
      const effect = EFFECTS.find((e) => e.id === id);
      if (!effect) throw new Error(`No effect called ${id}`);
      return [effect.slot, { id, ...(amount === undefined ? {} : { amount }) }];
    }),
  ),
});

export const photo = (alt: string, col: number, row: number, w: number, hgt: number, o: At & { style?: Props; fx?: Props } = {}) => {
  const { style, fx: effects, ...rest } = o;
  return at("image", { ...img(alt, style), ...effects }, col, row, w, hgt, { motion: settle(), ...rest });
};

/** A picture inside a card or stack, `height` px tall. */
export const pic = (alt: string, height: number, props: Props = {}) => flow("image", { src: "", alt, fit: false, height, ...props });

/** A card for `tiles`, filled with a theme colour. */
export const panel = (children: Block[], o: { bg?: string; pad?: number; gap?: number; props?: Props; style?: Props } = {}): Block =>
  makeBlock("card", { props: { ...structuredClone(BLOCKS.card.defaultProps), padding: o.pad ?? 32, gap: o.gap ?? 12, style: { bg: o.bg ?? "theme:surface", ...o.style }, ...o.props }, span: { desktop: 12 }, children });

/** A countdown's settings. It starts two weeks ahead, so no other text in a section may name a date. */
export const timer = (message: string, props: Props = {}): Props => ({ until: startDate(), message, ...props });

/** A plain group for `tiles`, without a fill. */
export const group = (children: Block[], gap = 8, props: Props = {}): Block => makeBlock("stack", { props: { ...structuredClone(BLOCKS.stack.defaultProps), gap, ...props }, span: { desktop: 12 }, children });

/** Equal columns that stay equally tall: `cols` on desktop, two on tablets when there are four or more, one on phones. `filter`: `filtered()`, for tiles with a category. */
export const tiles = (children: Block[], cols: number, col: number, row: number, w: number, hgt: number, o: At & { gap?: number; tablet?: number; mobile?: number; filter?: Props } = {}) => {
  const { gap, tablet, mobile, filter, ...rest } = o;
  return at("grid", { ...filter, colsDesktop: cols, colsTablet: tablet ?? (cols >= 4 ? 2 : cols), colsMobile: mobile ?? 1, gap: gap ?? 16 }, col, row, w, hgt, { motion: rise(), ...rest, children });
};

/** Buttons above `tiles` that show one category at a time; `under` puts a tile in one. */
export const filtered = (props: Props = {}): Props => ({ filter: true, ...props });
export const under = (category: string, b: Block): Block => ({ ...b, props: { ...b.props, category } });

/** Lines with a tick in front. */
export const ticks = (...lines: string[]) => lines.map((l) => `✓  ${l}`).join("\n");

/** A hairline across the content, or part of it. */
export const rule = (row: number, col = 2, w = 16, m?: ReturnType<typeof spot>) => at("divider", { thickness: 1 }, col, row, w, 1, { m });

export { at, fade, flow, h, rise, settle, t };
