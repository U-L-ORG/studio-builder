import { makeBlock, BLOCKS } from "../blocks";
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

export type SectionKind = "Headers" | "Heroes" | "Price lists" | "Menus" | "Testimonials" | "Teams" | "FAQs" | "Footers";
export type LibrarySection = { id: string; kind: SectionKind; label: string; hint: string; build: () => Block };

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

export const photo = (alt: string, col: number, row: number, w: number, hgt: number, o: At & { style?: Props } = {}) =>
  at("image", img(alt, o.style), col, row, w, hgt, { motion: settle(), ...o });

export { at, fade, flow, h, rise, settle, t };
