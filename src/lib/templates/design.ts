import type { Block } from "../schema";
import { colorValue, contrastRatio, luminance, type SiteTheme, type Swatch } from "../theme";
import { BLOCKS, makeBlock } from "../blocks";
import { headingSizeAt } from "../styles";
import { lineWidth } from "./font-widths";
import { at, flow, h as heading, img, link, page, section, t, theme as makeTheme, type At, type Props, type SiteTemplate } from "./kit";

/**
 * Page layouts for the templates, on top of the kit. `design(theme, look)` returns one function per layout
 * (navigation, first screens, content sections, footers); a template picks a different set of them and
 * writes its own words, so sites of one type don't share a structure.
 *
 * What the layouts take care of:
 * - Headlines are sized to their longest line (see `fit`), in the font's real width, so a line never wraps on
 *   desktop, and sections are as tall as their words need.
 * - Text on a coloured band or card uses a colour that can be read on it.
 * - Lines inside a headline are cut with "\n".
 */

type Motion = NonNullable<Block["motion"]>;

export type Look = {
  /** Headline weight, 400 to 700 (400 for fonts with one weight). */
  weight?: number;
  caps?: boolean;
  /** The small line above a title. */
  label?: "caps" | "mono" | "dot" | "dash" | "plain" | "serif" | "tag";
  /** How blocks come in. */
  move?: "rise" | "fade" | "blur" | "slide";
  /** What pictures do. */
  picture?: "drift" | "wipe" | "unzoom" | "hoverzoom" | "tone" | "slowzoom";
  /** How the first headline comes in, instead of `move`. */
  headline?: "letters" | "words" | "focus" | "typewriter";
  /** Corner radius of buttons and of pictures; the theme's own when left out. */
  button?: number;
  corner?: number;
  /** Colours of the empty picture boxes, used in turn ("theme:accent", "swatch:clay"). */
  tones?: string[];
};

/** Average letter width of each font at headline weight, per em: [as typed, capitals]. For how many lines a text takes; `lineWidth` is exact. */
const WIDTH: Record<string, [number, number]> = {
  Inter: [0.496, 0.621], "DM Sans": [0.497, 0.589], Manrope: [0.488, 0.582], "Plus Jakarta Sans": [0.489, 0.599], "Space Grotesk": [0.502, 0.568],
  Poppins: [0.523, 0.597], "Work Sans": [0.517, 0.62], "IBM Plex Sans": [0.478, 0.589], Outfit: [0.464, 0.593], Sora: [0.528, 0.646],
  "Playfair Display": [0.476, 0.611], Fraunces: [0.504, 0.653], Lora: [0.498, 0.627], "DM Serif Display": [0.461, 0.553], "Instrument Serif": [0.38, 0.45],
  "Bebas Neue": [0.38, 0.38], Syne: [0.55, 0.68], "JetBrains Mono": [0.6, 0.6], Archivo: [0.48, 0.613], "Bricolage Grotesque": [0.502, 0.598],
  Epilogue: [0.523, 0.6], Figtree: [0.472, 0.598], "Red Hat Display": [0.468, 0.603], Urbanist: [0.46, 0.574], "Cormorant Garamond": [0.416, 0.594],
  "EB Garamond": [0.43, 0.621], "IBM Plex Serif": [0.504, 0.635], Marcellus: [0.477, 0.595], Newsreader: [0.467, 0.648], Spectral: [0.474, 0.658],
  Anton: [0.42, 0.45], "Barlow Condensed": [0.38, 0.43], Cinzel: [0.594, 0.66], Italiana: [0.44, 0.537], Oswald: [0.42, 0.5], Unbounded: [0.66, 0.79], "IBM Plex Mono": [0.6, 0.6],
};

/** Width in px of `n` squares on a 1440px page. */
const px = (n: number) => n * 80 - 8;
/** Squares needed for this many px of content. */
const squares = (height: number) => Math.max(1, Math.ceil((height - 4) / 80));

/** Shared options of every section: its background and effects. */
export type Band = { bg?: string; fx?: Props; name?: string; id?: string };
type Btn = [label: string, href: string];
/** A product, project, class or person: name, a line about it, and a price or date. */
export type Item = [name: string, line: string, extra?: string];
type Pair = [string, string];
type Triple = [string, string, string];

/** A block inside a card or stack that takes `n` of its 12 columns on every device, so two share a line. */
const part = (type: string, props: Props, n: number): Block => makeBlock(type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props }, span: { desktop: n, tablet: n, mobile: n } });

const EASE: Motion["easing"] = [0.16, 1, 0.3, 1];
const PRICE = /^\s*(from |ab )?[$€£¥]?\s?\d/i;

/** A template's theme with named extra colours: `extra` becomes swatches used as "swatch:<name>". */
export function palette(brand: string, colors: [background: string, surface: string, text: string, muted: string, accent: string, onAccent: string, dark: string, onDark: string], fonts: [string, string], o: { size?: number; radius?: number; extra?: Record<string, string> } = {}): SiteTheme {
  const [background, surface, text, muted, accent, onAccent, dark, onDark] = colors;
  const swatches: Swatch[] = Object.entries(o.extra ?? {}).map(([id, value]) => ({ id, name: id[0].toUpperCase() + id.slice(1), value }));
  return { ...makeTheme(brand, { background, surface, text, muted, accent, onAccent, dark, onDark }, fonts[0], fonts[1], o.size ?? 16, o.radius ?? 0), swatches };
}

export function design(theme: SiteTheme, look: Look = {}) {
  const weight = look.weight ?? 500;
  const [lower, upper] = WIDTH[theme.headingFont] ?? [0.52, 0.65];
  const letter = (look.caps ? upper - 0.01 : lower - 0.03) * 1.07;
  const corner = look.corner !== undefined ? { radius: look.corner } : {};
  let toneAt = 0;

  /* ─── Colour ─── */
  const value = (c?: string) => colorValue(c || "theme:background", theme) ?? theme.colors.background;
  const contrast = (a: string, b: string) => contrastRatio(value(a), value(b)) ?? 21;
  /** The colour main text has on a fill, as the renderer picks it. */
  const ink = (bg?: string) => {
    if (bg === "theme:accent") return "theme:onAccent";
    if (bg && (luminance(value(bg)) ?? 1) < 0.3) return "theme:onDark";
    if (bg && contrast("theme:text", bg) < 4.5) return "theme:dark";
    return "theme:text";
  };
  /** A colour of its own for a small label: the accent where it can be read, else the text colour. */
  const spark = (bg?: string) => (bg !== "theme:accent" && contrast("theme:accent", bg || "theme:background") >= 4.5 ? "theme:accent" : ink(bg));
  /** Light fills on dark sites need their text set: the renderer only switches it on dark fills. */
  const fill = (bg?: string): Props => (bg ? { bg, ...(ink(bg) === "theme:dark" ? { color: "theme:dark" } : {}) } : {});

  /* ─── Motion ─── */
  const clip = (tracks: [string, number[]][], ms: number, delayMs: number, onLoad: boolean): Motion => ({
    trigger: onLoad ? "load" : "inView",
    durationMs: ms,
    delayMs,
    staggerMs: 0,
    easing: EASE,
    once: true,
    respectReducedMotion: true,
    tracks: tracks.map(([prop, v]) => ({ prop: prop as Motion["tracks"][number]["prop"], keys: v.map((n, i) => ({ t: i / (v.length - 1), v: n })) })),
  });
  const move = (delay = 0, onLoad = false): Motion => {
    const extra: Record<string, [string, number[]][]> = { rise: [["y", [36, 0]]], fade: [], blur: [["blur", [14, 0]], ["y", [12, 0]]], slide: [["x", [-44, 0]]] };
    return clip([["opacity", [0, 1]], ...extra[look.move ?? "rise"]], 1000, delay, onLoad);
  };

  /* ─── Words ─── */
  const lines = (text: string) => text.split("\n");
  /** The words as shown, without the marks for links, bold and italics. */
  const bare = (text: string) => text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[_*]/g, "");
  /** The biggest size at which the longest of `parts` fits `width` px, with a little to spare. */
  const sizeFor = (parts: string[], width: number) =>
    Math.floor(width / Math.max(...parts.map((part) => {
      const line = look.caps ? bare(part).toUpperCase() : bare(part);
      return ((lineWidth(theme.headingFont, line) ?? line.length * (letter / 1.07 + 0.01)) - line.length * 0.01) * 1.06;
    })));
  /**
   * A heading with sizes for tablet and phone too: as large as its lines allow there, and never so large
   * that a word is cut. `w`: squares it takes on desktop; `inset`: padding of the card around it.
   */
  const h: typeof heading = (text, level, o = {}) => {
    const props = heading(text, level, o);
    const size = o.size;
    if (!size || size < 34) return props;
    const { w = 16, inset = 0 } = o as { w?: number; inset?: number };
    const words = bare(text).split(/\s+/);
    const ls = lines(text);
    const at = (bp: "tablet" | "mobile", width: number, most: number, least: number) => {
      const usual = Math.min(size, headingSizeAt(size, level, bp));
      const whole = Math.min(sizeFor(ls, width), most);
      return Math.max(20, Math.min(size, whole >= least ? whole : Math.min(usual, sizeFor(words, width))));
    };
    const scaled = headingSizeAt(size, level, "tablet");
    const tablet = at("tablet", w * 45.5 - 8 - inset * 2, scaled, Math.min(scaled, 34));
    const mobile = at("mobile", 346 - inset * 2, size >= 56 ? Math.max(40, Math.min(130, size * 0.44)) : headingSizeAt(size, level, "mobile"), 34);
    return { ...props, style: { ...props.style, fit: { size, tablet, mobile } } } as typeof props;
  };
  /** The biggest size, up to `max`, at which the longest line still fits `w` squares. */
  const fit = (text: string, w: number, max: number) => Math.max(20, Math.min(max, sizeFor(lines(text), px(w))));
  const headRows = (text: string, size: number) => squares(lines(text).length * size * (size >= 56 ? 1 : 1.14) + 12);
  const wrapped = (text: string, w: number, size: number, per: number) => lines(text).reduce((n, l) => n + Math.max(1, Math.ceil((l.length * size * per * 1.06) / px(w))), 0);
  const base = theme.baseSize;
  const bodySize = { sm: base * 0.875, md: base, lg: base * 1.2 };
  const [bodyWidth] = WIDTH[theme.bodyFont] ?? [0.52];
  const textRows = (text: string, w: number, size: "sm" | "md" | "lg" = "md", lh = 1.6) => squares(wrapped(text, w, bodySize[size], bodyWidth) * bodySize[size] * lh);
  /** Rows a long title takes at a set size, wrapping by itself. */
  const flowRows = (text: string, w: number, size: number) => squares(wrapped(text, w, size, letter) * size * (size >= 56 ? 1 : 1.16));

  type Head = { col?: number; w?: number; max?: number; align?: "start" | "center" | "end"; level?: "h1" | "h2" | "h3"; delay?: number; load?: boolean; color?: string; weight?: number; rows?: number; wrap?: boolean };
  /** A headline at `row`; `next` is the first free row under it. */
  const head = (text: string, row: number, o: Head = {}) => {
    const w = o.w ?? 16;
    const size = o.wrap ? (o.max ?? 44) : fit(text, w, o.max ?? 72);
    const rows = o.rows ?? (o.wrap ? flowRows(text, w, size) : headRows(text, size));
    const first = o.load && look.headline;
    const b = at(
      "heading",
      { ...h(text, o.level ?? (o.load ? "h1" : "h2"), { size, weight: o.weight ?? weight, caps: look.caps, align: o.align, color: o.color, ...{ w } }), ...(first ? { textFx: look.headline, textFxTrigger: "load" } : {}) },
      o.col ?? 2,
      row,
      w,
      rows,
      first ? {} : { motion: move(o.delay ?? 0, o.load) },
    );
    return { b, next: row + rows };
  };
  const labelProps = (text: string, bg?: string, align: "start" | "center" | "end" = "start"): Props => {
    const color = spark(bg);
    const one = (words: string, style: Props, size = "sm") => ({ text: words, size, align, style: { color, ...style } });
    switch (look.label) {
      case "mono": return one(text, { font: "JetBrains Mono", transform: "uppercase", letterSpacing: 0.04 });
      case "dot": return one(`● ${text}`, { weight: 500 });
      case "dash": return one(`— ${text}`, { weight: 500 });
      case "plain": return one(text, { weight: 600 }, "md");
      case "serif": return one(text, { font: theme.headingFont, italic: true }, "lg");
      case "tag": return one(`/ ${text}`, { transform: "uppercase", weight: 700, letterSpacing: 0.06 });
      default: return one(text, { transform: "uppercase", letterSpacing: 0.16, weight: 600 });
    }
  };
  const label = (text: string, row: number, o: { col?: number; w?: number; bg?: string; align?: "start" | "center" | "end"; load?: boolean; delay?: number } = {}) =>
    at("text", labelProps(text, o.bg, o.align), o.col ?? 2, row, o.w ?? 8, 1, { motion: move(o.delay ?? 0, o.load) });
  /** A paragraph at `row`; `next` is the first free row under it. */
  const para = (text: string, row: number, o: { col?: number; w?: number; size?: "sm" | "md" | "lg"; align?: "start" | "center" | "end"; delay?: number; load?: boolean; color?: string; lh?: number } = {}) => {
    const w = o.w ?? 7;
    const rows = textRows(text, w, o.size, o.lh);
    return { b: at("text", t(text, o.size ?? "md", { align: o.align, color: o.color, lh: o.lh }), o.col ?? 2, row, w, rows, { motion: move(o.delay ?? 0, o.load) }), next: row + rows };
  };

  /* ─── Buttons and pictures ─── */
  const buttonWidth = (text: string) => (text.length <= 12 ? 3 : text.length <= 22 ? 4 : 5);
  const button = (b: Btn, variant: "primary" | "secondary" | "text" = "primary", bg?: string): Props => {
    const hidden = variant === "primary" && bg && bg !== "theme:accent" && contrast("theme:accent", bg) < 1.8;
    return {
      label: b[0],
      href: b[1],
      variant,
      fullWidth: variant !== "text",
      style: { ...(look.button !== undefined && variant !== "text" ? { radius: look.button } : {}), ...(variant === "text" ? { underline: false } : {}), ...(hidden ? { bg: ink(bg), color: bg } : {}) },
    };
  };
  /** One or two buttons side by side from `col`; the second is outlined. */
  const buttons = (list: (Btn | undefined)[], row: number, o: { col?: number; bg?: string; center?: boolean; load?: boolean; delay?: number } = {}) => {
    const shown = list.filter((b): b is Btn => !!b);
    const total = shown.reduce((n, b) => n + buttonWidth(b[0]), 0);
    let col = o.center ? Math.max(1, Math.round((18 - total) / 2) + 1) : (o.col ?? 2);
    return shown.map((b, i) => {
      const w = buttonWidth(b[0]);
      const out = at("button", button(b, i ? "secondary" : "primary", o.bg), col, row, w, 1, { motion: move((o.delay ?? 200) + i * 60, o.load) });
      col += w;
      return out;
    });
  };
  const quiet = (b: Btn, col: number, row: number, w = 3) => at("button", button(b, "text"), col, row, w, 1);
  /** The picture colour of a spot in rows of pictures, so that the same one is never under itself. */
  const toneIn = (from: number, c: number, r: number) => {
    const n = look.tones?.length ?? 0;
    return n ? look.tones![(from + c + r * (n === 2 ? 1 : 2)) % n] : undefined;
  };
  /** Skips the next picture tone when it is the colour of the band behind it. */
  const against = (bg?: string) => {
    if (bg && look.tones && look.tones.length > 1 && look.tones[toneAt % look.tones.length] === bg) toneAt++;
  };
  const pic = (alt: string, col: number, row: number, w: number, hgt: number, o: { delay?: number; load?: boolean; tone?: string; radius?: number; z?: number; still?: boolean } & At = {}) => {
    const { delay = 0, load = false, tone, radius, z, still, ...rest } = o;
    const own = tone ?? (look.tones?.length ? look.tones[toneAt++ % look.tones.length] : undefined);
    const flat = w === 18 ? { radius: 0 } : corner;
    const fx = still || !look.picture ? {} : { fx: { picture: { id: look.picture } } };
    const b = at("image", { ...img(alt, { ...flat, ...(radius !== undefined ? { radius } : {}), ...(own ? { bg: own } : {}) }), ...fx }, col, row, w, hgt, {
      ...(look.picture === "wipe" || look.picture === "unzoom" ? {} : { motion: clip([["opacity", [0, 1]], ["scale", [1.05, 1]]], 1300, delay, load) }),
      ...rest,
    });
    if (z) b.place = { ...b.place, z };
    return b;
  };
  const rule = (row: number, col = 2, w = 16) => at("divider", { thickness: 1 }, col, row, w, 1);

  /* ─── Sections ─── */
  /** Ends a section: leaves room under the last block on phones, and sets its band. */
  const sec = (rows: number, children: Block[], o: Band = {}, more: Props = {}): Block => {
    const s = section(rows, children, {
      ...(o.bg ? { fullBleed: true } : {}),
      ...(o.fx ? { fx: o.fx } : {}),
      ...more,
      style: { ...fill(o.bg), ...((more.style as Props) ?? {}) },
    });
    const bottom = Math.max(...children.map((c) => c.place!.mobile!.row + c.place!.mobile!.h - 1));
    if (!("mobileRows" in more)) s.props.mobileRows = bottom + 1;
    if (o.name) s.name = o.name;
    return s;
  };
  /** Title block of a content section: label, headline, and a quiet link on the right. */
  const top = (o: { l?: string; h: string; t?: string; go?: Btn; bg?: string; max?: number; center?: boolean }, row = 2) => {
    const out: Block[] = [];
    let r = row;
    const align = o.center ? "center" : "start";
    if (o.l) out.push(label(o.l, r++, { bg: o.bg, align, ...(o.center ? { col: 4, w: 12 } : {}) }));
    const title = head(o.h, r, { w: o.center ? 16 : o.go ? 12 : 14, max: o.max ?? 64, align });
    out.push(title.b);
    if (o.go) out.push(quiet(o.go, 14, title.next - 1, 4));
    r = title.next;
    if (o.t) {
      const p = para(o.t, r, { w: o.center ? 10 : 8, col: o.center ? 5 : 2, size: "lg", align, delay: 80 });
      out.push(p.b);
      r = p.next;
    }
    return { out, next: r + 1 };
  };
  /** Name and line under a picture, with the price at the right when there is one. */
  const caption = ([name, line, extra]: Item, col: number, row: number, w: number, delay = 0, level: "h3" | "h4" = "h4"): Block[] => {
    const price = extra && PRICE.test(extra) && extra.length <= 9;
    const beside = price && w >= 5;
    const tw = beside ? w - 2 : w;
    const body = extra && !price ? `${line}${line ? " · " : ""}${extra}` : line;
    const nameWeight = theme.headingFont === "Anton" || weight < 500 ? weight : Math.min(weight, 600);
    return [
      at("stack", { gap: 4 }, col, row, tw, 1, { motion: move(delay), children: [flow("heading", heading(name, level, { weight: nameWeight })), ...(body ? [flow("text", t(body, "sm"))] : []), ...(price && !beside ? [flow("text", t(extra!, "sm", { weight: 600 }))] : [])] }),
      ...(beside ? [at("text", t(extra!, "md", { align: "end", weight: 600 }), col + tw, row, 2, 1, { motion: move(delay) })] : []),
    ];
  };
  const card = (children: Block[], col: number, row: number, w: number, hgt: number, o: { bg?: string; pad?: number; gap?: number; delay?: number; fx?: Props; load?: boolean; border?: boolean; z?: number; align?: string } = {}) => {
    const bg = o.bg ?? "theme:surface";
    const b = at("card", { padding: o.pad ?? 32, gap: o.gap ?? 12, ...(o.align ? { align: o.align } : {}), ...(o.fx ? { fx: o.fx } : {}), style: { ...(o.border ? { bg: "", borderWidth: 1, borderColor: "theme:muted", radius: look.corner ?? theme.radius } : fill(bg)), ...(look.corner !== undefined ? { radius: Math.min(look.corner, 36) } : {}) } }, col, row, w, hgt, { motion: move(o.delay ?? 0, o.load), children });
    if (o.z) b.place = { ...b.place, z: o.z };
    return b;
  };
  const inCard = {
    label: (text: string, bg = "theme:surface") => flow("text", labelProps(text, bg)),
    title: (text: string, size?: number, level: "h2" | "h3" | "h4" = "h3") => flow("heading", h(text, level, { weight, size, caps: look.caps && !!size, ...{ w: 6, inset: 32 } })),
    text: (text: string, size: "sm" | "md" | "lg" = "md", lh?: number) => flow("text", t(text, size, { lh })),
    button: (b: Btn, variant: "primary" | "secondary" = "primary", bg = "theme:surface") => flow("button", button(b, variant, bg)),
  };
  const spread = (n: number, col = 2, w = 16): [number, number][] => {
    // Whole squares; when they don't divide evenly the last ones are a square wider.
    const each = Math.floor(w / n);
    const over = w - each * n;
    let c = col;
    return Array.from({ length: n }, (_, i) => {
      const width = each + (i >= n - over ? 1 : 0);
      const out: [number, number] = [c, width];
      c += width;
      return out;
    });
  };

  /* ═══ Navigation ═══ */
  const phone = (col: number, row: number, w: number) => ({ m: { col, row, w, h: 1 } });
  const navLinks = (links: Btn[], col: number, step = 2, row = 1) => links.map(([l, href], i) => at("button", link(l, href), col + i * step, row, step, 1, phone(1 + (i % 3) * 2, 2 + Math.floor(i / 3), 2)));
  const nav = {
    /** Logo left, links and button right. */
    bar: (links: Btn[], go: Btn, o: { bg?: string; pin?: boolean; outline?: boolean } = {}) =>
      section(1, [
        at("logo", { height: 30, version: ink(o.bg) === "theme:onDark" ? "dark" : "main" }, 2, 1, 5, 1, phone(1, 1, 3)),
        ...navLinks(links, 15 - links.length * 2),
        at("button", button(go, o.outline ? "secondary" : "primary", o.bg), 15, 1, 3, 1, phone(4, 1, 3)),
      ], { ...(o.pin ? { pin: "top", pinShadow: true } : {}), ...(o.bg ? { fullBleed: true, style: fill(o.bg) } : {}) }),
    /** Links left, logo in the middle. */
    middle: (links: Btn[], go: Btn, o: { bg?: string; pin?: boolean; plain?: boolean } = {}) =>
      section(1, [
        ...navLinks(links.slice(0, 3), 2),
        at("logo", { height: 34, align: "center" }, 8, 1, 4, 1, phone(1, 1, 3)),
        at("button", button(go, o.plain ? "text" : "secondary", o.bg), 15, 1, 3, 1, phone(4, 1, 3)),
      ], { ...(o.pin ? { pin: "top", pinHide: true } : {}), ...(o.bg ? { fullBleed: true, style: fill(o.bg) } : {}) }),
    /** Big centred name over a row of links between two hairlines. */
    masthead: (links: Btn[], o: { bg?: string; size?: number } = {}) => {
      const each = 3;
      const from = Math.floor((18 - links.length * each) / 2) + 1;
      return section(2, [at("logo", { height: o.size ?? 64, align: "center" }, 3, 1, 14, 1, phone(1, 1, 6)), ...navLinks(links, from, each, 2)], o.bg ? { fullBleed: true, style: fill(o.bg) } : {});
    },
    /** Name, a line about it, and links as plain text. For portfolios. */
    line: (about: string, links: Btn[], o: { bg?: string } = {}) =>
      section(1, [
        at("logo", { height: 26 }, 2, 1, 4, 1, phone(1, 1, 3)),
        at("text", t(about, "sm", { lh: 1.4 }), 6, 1, 5, 1, phone(4, 1, 3)),
        ...navLinks(links.slice(0, 3), 18 - Math.min(3, links.length) * 2),
      ], o.bg ? { fullBleed: true, style: fill(o.bg) } : {}),
    /** A thin strip of news. Goes above any of the others. */
    notice: (text: string, bg = "theme:dark") => section(1, [at("text", t(text, "sm", { align: "center", weight: 500 }), 2, 1, 16, 1, phone(1, 1, 6))], { fullBleed: true, style: fill(bg) }),
    /** Contact details beside the logo, links on a second row. For local businesses. */
    local: (details: [Pair, Pair], links: Btn[], go: Btn, o: { bg?: string } = {}) => {
      const w = Math.floor(16 / links.length);
      return section(2, [
        at("logo", { height: 36 }, 2, 1, 6, 1, phone(1, 1, 3)),
        ...details.map(([a, b], i) => at("text", t(`${a}\n**${b}**`, "sm", { lh: 1.5 }), 8 + i * 3, 1, 3, 1, { m: { col: 1 + i * 3, row: 2, w: 3, h: 1 } })),
        at("button", button(go, "primary", o.bg), 14, 1, 4, 1, phone(4, 1, 3)),
        ...links.map(([l, href], i) => at("button", link(l, href), 2 + i * w, 2, w, 1, phone(1 + (i % 3) * 2, 3 + Math.floor(i / 3), 2))),
      ], o.bg ? { fullBleed: true, style: fill(o.bg) } : {});
    },
  };

  /* ═══ First screens ═══ */
  type Hero = Band & { l: string; h: string; t: string; b?: Btn; b2?: Btn; pics?: string[]; max?: number };
  const hero = {
    /** Words beside a tall picture. `flip`: picture on the left, to the page's edge. */
    split: (o: Hero & { flip?: boolean; edge?: boolean; height?: number }) => {
      const col = o.flip ? 9 : 2;
      const a = head(o.h, 3, { col, w: 9, max: o.max ?? 120, load: true, delay: 80 });
      const p = para(o.t, a.next, { col, w: 7, size: "lg", load: true, delay: 160 });
      const rows = Math.max(o.height ?? 9, p.next + 1);
      const image = o.flip ? pic(o.pics![0], 1, 1, 7, rows, { load: true, radius: 0 }) : o.edge ? pic(o.pics![0], 12, 1, 7, rows, { load: true, radius: 0 }) : pic(o.pics![0], 12, 2, 6, rows - 2, { load: true });
      return sec(rows, [label(o.l, 2, { col, bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { col, bg: o.bg, load: true }), image], o);
    },
    /** Everything centred, a wide picture under it. */
    center: (o: Hero & { height?: number }) => {
      const a = head(o.h, 3, { max: o.max ?? 128, align: "center", load: true, delay: 80 });
      const p = para(o.t, a.next, { col: 5, w: 10, size: "lg", align: "center", load: true, delay: 160 });
      const r = p.next + (o.b ? 2 : 1);
      const hgt = o.height ?? 7;
      return sec(r + hgt, [label(o.l, 2, { col: 4, w: 12, align: "center", bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { center: true, bg: o.bg, load: true }), ...(o.pics ? [pic(o.pics[0], 2, r, 16, hgt, { load: true, delay: 150 })] : [])], o);
    },
    /** One headline across the whole page, details in a row under it, then a picture edge to edge. */
    poster: (o: Hero & { height?: number }) => {
      const a = head(o.h, 2, { max: o.max ?? 260, load: true });
      const p = para(o.t, a.next + 1, { col: 7, w: 6, load: true, delay: 160 });
      const r = Math.max(p.next, a.next + 2) + 1;
      const hgt = o.height ?? 8;
      return sec(r + hgt - 1, [a.b, label(o.l, a.next + 1, { w: 4, bg: o.bg, load: true }), p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 14, a.next + 1, 4, 1, { motion: move(220, true) })] : []), pic(o.pics![0], 1, r, 18, hgt, { load: true, delay: 150 })], o, { mobileRows: 0 });
    },
    /** A picture with a card laid over its corner. */
    overlap: (o: Hero & { card?: string; height?: number }) => {
      const bg = o.card ?? "theme:accent";
      const size = fit(o.h, 7, o.max ?? 84);
      const body = lines(o.h).length * size * 1.05 + textRows(o.t, 7, "md") * 80 + 190;
      const hgt = squares(body);
      const rows = Math.max(o.height ?? 10, hgt + 3);
      return sec(rows + 1, [
        pic(o.pics![0], 6, 1, 13, rows - 1, { load: true, radius: 0, z: 1 }),
        card([inCard.label(o.l, bg), flow("heading", h(o.h, "h1", { size, weight, caps: look.caps, ...{ w: 8, inset: 44 } })), inCard.text(o.t), ...(o.b ? [inCard.button(o.b, "primary", bg)] : [])], 2, rows - hgt + 1, 8, hgt, { bg, pad: 44, gap: 18, load: true, delay: 150, z: 2 }),
      ], o, { layered: true });
    },
    /** Words beside three staggered pictures. */
    collage: (o: Hero) => {
      const a = head(o.h, 3, { w: 8, max: o.max ?? 100, load: true, delay: 80 });
      const p = para(o.t, a.next, { w: 6, size: "lg", load: true, delay: 160 });
      const rows = Math.max(10, p.next + 2);
      const [x, y, z] = o.pics!;
      return sec(rows, [label(o.l, 2, { bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { bg: o.bg, load: true }), pic(x, 10, 2, 4, rows - 3, { load: true }), pic(y, 14, 3, 4, 4, { load: true, delay: 100 }), pic(z, 14, 7, 4, rows - 7, { load: true, delay: 200 })], o);
    },
    /** Words at the foot of a dark band; its background picture (Style tab) goes behind them. */
    photo: (o: Hero & { facts?: Pair[]; rows?: number }) => {
      const bg = o.bg ?? "theme:dark";
      const size = fit(o.h, 16, o.max ?? 150);
      const tall = headRows(o.h, size);
      const from = Math.max(3, (o.rows ?? 10) - tall - (o.facts ? 4 : 2));
      const a = head(o.h, from + 1, { max: size, load: true, delay: 80 });
      const p = para(o.t, a.next, { w: 7, size: "lg", load: true, delay: 160 });
      const facts = (o.facts ?? []).map(([n, l], i) => at("text", t(`**${n}**  ${l}`, "sm"), spread(o.facts!.length)[i][0], p.next + 1, spread(o.facts!.length)[i][1], 1, { motion: move(300 + i * 60, true) }));
      return sec(p.next + (o.facts ? 1 : 0), [label(o.l, from, { bg, load: true }), a.b, p.b, ...(o.b ? [at("button", button(o.b, "primary", bg), 14, a.next, 4, 1, { motion: move(240, true) })] : []), ...(o.facts ? [rule(p.next), ...facts] : [])], { ...o, bg, fx: o.fx ?? { bg: { id: "bgdrift" } } }, { style: { bgDim: 45 } });
    },
    /** Headline with a column of facts at the right. */
    facts: (o: Hero & { facts: Pair[] }) => {
      const a = head(o.h, 3, { w: 12, max: o.max ?? 132, load: true, delay: 80 });
      const p = para(o.t, a.next, { w: 7, size: "lg", load: true, delay: 160 });
      const list = o.facts.slice(0, 4).flatMap(([n, l], i) => [at("stack", { gap: 0 }, 15, 2 + i * 2, 3, 1, { motion: move(200 + i * 80, true), children: [flow("heading", h(n, "h3", { size: 34, weight })), flow("text", t(l, "sm"))] }), ...(i < o.facts.length - 1 ? [rule(3 + i * 2, 15, 3)] : [])]);
      const r = Math.max(p.next + 1, o.facts.length * 2 + 1);
      return sec(r + (o.pics ? 8 : 1), [label(o.l, 2, { bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { bg: o.bg, load: true }), ...list, ...(o.pics ? [pic(o.pics[0], 2, r + 1, 11, 7, { load: true }), pic(o.pics[1] ?? o.pics[0], 13, r + 1, 5, 7, { load: true, delay: 100 })] : [])], o);
    },
    /** All of it inside one big rounded panel. */
    panel: (o: Hero & { panel?: string }) => {
      const bg = o.panel ?? "theme:dark";
      const size = fit(o.h, 13, o.max ?? 124);
      const hgt = squares(lines(o.h).length * size + textRows(o.t, 9, "lg") * 60 + (o.b ? 220 : 140));
      const inner = [
        flow("text", labelProps(o.l, bg, "center")),
        flow("heading", h(o.h, "h1", { size, weight, caps: look.caps, align: "center", ...{ w: 18, inset: 48 } })),
        flow("text", t(o.t, "lg", { align: "center" })),
        ...(o.b ? [flow("button", { ...button(o.b, "primary", bg), fullWidth: false })] : []),
      ];
      const r = 1 + hgt;
      return sec(r + (o.pics ? 5 : 0), [card(inner, 1, 1, 18, hgt, { bg, pad: 48, gap: 28, load: true, align: "center", fx: { pointer: { id: "glow" } } }), ...(o.pics ?? []).slice(0, 3).map((a, i) => pic(a, [1, 7, 13][i], r, 6, 4, { load: true, delay: i * 100 }))], o);
    },
    /** Centred headline, a strip of giant moving words, three pictures. */
    ticker: (o: Hero & { words: string[]; size?: number }) => {
      const a = head(o.h, 3, { max: o.max ?? 110, align: "center", load: true, delay: 80 });
      const p = para(o.t, a.next, { col: 5, w: 10, size: "lg", align: "center", load: true, delay: 160 });
      const size = o.size ?? 120;
      const r = p.next + 2;
      const sh = squares(size * 1.3);
      return sec(r + sh + 7, [label(o.l, 2, { col: 4, w: 12, align: "center", bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { center: true, bg: o.bg, load: true }), strip(o.words, r, size, sh), ...[[2, 4], [6, 8], [14, 4]].map(([c, w], i) => pic(o.pics![i], c, r + sh + 1, w, 5, { delay: i * 100 }))], o);
    },
    /** Sliding pictures edge to edge, the words in two columns under them. */
    slides: (o: Hero & { height?: number }) => {
      const hgt = o.height ?? 8;
      const a = head(o.h, hgt + 2, { w: 9, max: o.max ?? 92, load: true, delay: 80 });
      const p = para(o.t, hgt + 2, { col: 12, w: 6, size: "lg", load: true, delay: 160 });
      const end = Math.max(a.next, p.next + 1);
      return sec(end, [at("carousel", { slides: o.pics!.map((alt) => ({ src: "", alt, caption: "" })), height: px(hgt), arrows: true, dots: true, autoplay: true, style: { radius: 0 } }, 1, 1, 18, hgt), a.b, p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 12, p.next, buttonWidth(o.b[0]), 1, { motion: move(240, true) })] : [])], o);
    },
    /** Centred words between two tall pictures. */
    triptych: (o: Hero) => {
      const a = head(o.h, 3, { col: 6, w: 8, max: o.max ?? 88, align: "center", load: true, delay: 80 });
      const p = para(o.t, a.next, { col: 7, w: 6, align: "center", load: true, delay: 160 });
      const rows = Math.max(10, p.next + 2);
      return sec(rows, [pic(o.pics![0], 1, 1, 4, rows - 2, { load: true, radius: 0 }), label(o.l, 2, { col: 6, w: 8, align: "center", bg: o.bg, load: true }), a.b, p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 8, p.next, 4, 1, { motion: move(240, true) })] : []), pic(o.pics![1], 15, 3, 4, rows - 2, { load: true, radius: 0, delay: 120 })], o);
    },
    /** One product in front of a giant word, with details on both sides. */
    product: (o: Hero & { word: string; left: Pair; right: Pair }) => {
      const size = fit(o.word, 18, 330);
      const wr = headRows(o.word, size);
      const word = at("heading", h(o.word, "h1", { size, weight, caps: look.caps, align: "center", color: spark(o.bg), ...{ w: 18 } }), 1, 2, 18, wr, { motion: move(0, true) });
      word.place = { ...word.place, z: 1 };
      const r = 2 + wr;
      const side = ([a, b]: Pair, col: number, align: "start" | "end") => at("stack", { gap: 6 }, col, r + 1, 4, 2, { motion: move(300, true), children: [flow("heading", h(a, "h3", { weight, align })), flow("text", t(b, "md", { align }))] });
      const p = para(o.t, r + 6, { col: 2, w: 4, size: "sm", load: true, delay: 300 });
      return sec(r + 8, [word, pic(o.pics![0], 7, 3, 6, r + 4, { load: true, delay: 150, z: 2 }), side(o.left, 2, "start"), side(o.right, 14, "end"), p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 14, r + 6, 4, 1, { motion: move(300, true) })] : [])], o, { layered: true });
    },
    /** The site opens on a list of names in large type. */
    index: (o: Hero & { items: Triple[]; href: string }) => {
      const p = para(o.t, 2, { col: 8, w: 8, size: "lg", load: true });
      const title = head(o.h, p.next + 1, { max: o.max ?? 96, load: true, delay: 80 });
      const r = title.next + 1;
      return sec(r + o.items.length * 2, [label(o.l, 2, { w: 5, bg: o.bg, load: true }), p.b, title.b, ...bigRows(o.items, r, o.href, true)], o);
    },
    /** Words left, a card with the details and a button right, pictures under both. */
    booking: (o: Hero & { card: { title: string; lines: Pair[]; b: Btn }; panel?: string }) => {
      const bg = o.panel ?? "theme:surface";
      const a = head(o.h, 3, { w: 10, max: o.max ?? 110, load: true, delay: 80 });
      const p = para(o.t, a.next, { w: 7, size: "lg", load: true, delay: 160 });
      const rows = Math.max(p.next + 1, 3 + o.card.lines.length + 2);
      return sec(rows + (o.pics ? 7 : 1), [
        label(o.l, 2, { bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { bg: o.bg, load: true }),
        card([inCard.title(o.card.title, 30), ...o.card.lines.flatMap(([k, v]) => [flow("divider", { thickness: 1 }), flow("text", t(`**${k}**\n${v}`, "md"))]), inCard.button(o.card.b, "primary", bg)], 13, 2, 5, rows - 2, { bg, pad: 32, gap: 14, load: true, delay: 200 }),
        ...(o.pics ? [pic(o.pics[0], 2, rows + 1, 16, 6, { load: true })] : []),
      ], o);
    },
    /** Tiles: a big coloured one with the headline, pictures and a figure around it. */
    bento: (o: Hero & { fact: Pair; note: Pair; tiles?: [string, string, string] }) => {
      const [b1, b2, b3] = o.tiles ?? ["theme:accent", "theme:surface", "theme:dark"];
      const size = fit(o.h, 8, o.max ?? 92);
      const hgt = Math.max(6, squares(lines(o.h).length * size + textRows(o.t, 8, "lg") * 72 + 190));
      const tile = (n: Pair, bg: string, col: number, row: number, w: number, delay: number) => card([flow("heading", h(n[0], "h2", { size: fit(n[0], w - 1, 64), weight, ...{ w, inset: 28 } })), inCard.text(n[1])], col, row, w, 3, { bg, pad: 28, load: true, delay });
      return sec(hgt + 5, [
        card([inCard.label(o.l, b1), flow("heading", h(o.h, "h1", { size, weight, caps: look.caps, ...{ w: 9, inset: 40 } })), flow("text", t(o.t, "lg")), ...(o.b ? [flow("button", { ...button(o.b, "primary", b1), fullWidth: false })] : [])], 2, 2, 9, hgt, { bg: b1, pad: 40, gap: 18, load: true }),
        pic(o.pics![0], 11, 2, 7, hgt - 3, { load: true, delay: 80 }),
        tile(o.fact, b2, 11, hgt - 1, 4, 140), pic(o.pics![1], 15, hgt - 1, 3, 3, { load: true, delay: 180 }),
        pic(o.pics![2], 2, hgt + 2, 5, 3, { load: true, delay: 200 }), tile(o.note, b3, 7, hgt + 2, 11, 240),
      ], o);
    },
    /** Headline pushed right, a picture hanging lower left. */
    offset: (o: Hero) => {
      const a = head(o.h, 2, { col: 5, w: 13, max: o.max ?? 140, load: true, delay: 80 });
      const p = para(o.t, a.next + 1, { col: 11, w: 6, size: "lg", load: true, delay: 160 });
      const rows = Math.max(a.next + 7, p.next + 3);
      return sec(rows, [label(o.l, 2, { w: 3, bg: o.bg, load: true }), a.b, pic(o.pics![0], 1, a.next + 1, 9, rows - a.next - 1, { load: true, radius: 0 }), p.b, ...buttons([o.b, o.b2], p.next, { col: 11, bg: o.bg, load: true })], o);
    },
    /** Short centred headline over a wide video. */
    video: (o: Hero & { ratio?: string }) => {
      const a = head(o.h, 2, { max: o.max ?? 150, align: "center", load: true });
      return sec(a.next + 11, [a.b, at("video", { src: "", poster: "", autoplay: true, loop: true, muted: true, controls: false, ratio: "16 / 9", style: { ...corner } }, 2, a.next + 1, 16, 8), label(o.l, a.next + 9, { w: 5, bg: o.bg }), at("text", t(o.t, "md"), 7, a.next + 9, 7, 1), ...(o.b ? [at("button", button(o.b, "primary", o.bg), 14, a.next + 9, 4, 1)] : [])], o);
    },
    /** One figure taking most of the screen. */
    number: (o: Hero & { figure: string }) => {
      const size = fit(o.figure, 11, 420);
      const fr = headRows(o.figure, size);
      const a = head(o.h, 3, { col: 13, w: 5, max: o.max ?? 44, wrap: true, load: true, delay: 100 });
      const p = para(o.t, a.next, { col: 13, w: 5, load: true, delay: 160 });
      const rows = Math.max(fr + 2, p.next + 1);
      return sec(rows + (o.pics ? 7 : 0), [at("text", { ...labelProps(o.l, o.bg), size: "md" }, 13, 2, 5, 1), at("heading", h(o.figure, "h2", { size, weight, caps: look.caps, color: spark(o.bg), ...{ w: 11 } }), 2, 2, 11, fr, { motion: move(0, true) }), a.b, p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 13, p.next, buttonWidth(o.b[0]), 1, { motion: move(240, true) })] : []), ...(o.pics ? [pic(o.pics[0], 1, rows + 1, 18, 7)] : [])], o, o.pics ? { mobileRows: 0 } : {});
    },
    /** A person's portrait and their words. */
    quote: (o: Hero & { who: string }) => {
      const a = head(o.h, 3, { col: 8, w: 10, max: o.max ?? 60, wrap: true, load: true, delay: 80 });
      const p = para(o.t, a.next + 1, { col: 8, w: 7, size: "lg", load: true, delay: 160 });
      const rows = Math.max(9, p.next + 2);
      return sec(rows, [pic(o.pics![0], 2, 2, 5, rows - 2, { load: true }), label(o.l, 2, { col: 8, bg: o.bg, load: true }), a.b, at("text", t(o.who, "md", { weight: 600 }), 8, a.next, 8, 1, { motion: move(120, true) }), p.b, ...buttons([o.b, o.b2], p.next, { col: 8, bg: o.bg, load: true })], o);
    },
    /** Picture edge to edge, then the name in the largest type that fits. */
    wordmark: (o: Hero & { word: string; height?: number }) => {
      const hgt = o.height ?? 7;
      const size = fit(o.word, 16, 380);
      const wr = headRows(o.word, size);
      const a = head(o.h, hgt + wr + 2, { w: 8, max: o.max ?? 44, load: true, delay: 100 });
      const p = para(o.t, hgt + wr + 2, { col: 11, w: 7, load: true, delay: 160 });
      const end = Math.max(a.next, p.next + 1);
      return sec(end, [pic(o.pics![0], 1, 1, 18, hgt, { load: true }), at("heading", h(o.word, "h2", { size, weight, caps: look.caps, align: "center" }), 2, hgt + 1, 16, wr, { motion: move(0, true) }), a.b, p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 11, p.next, buttonWidth(o.b[0]), 1, { motion: move(240, true) })] : [])], o);
    },
    /** Each line of the headline starts further right, with a picture tucked in. */
    steps: (o: Hero) => {
      const ls = lines(o.h).slice(0, 3);
      const cols = [2, 5, 8].slice(0, ls.length);
      const size = Math.min(o.max ?? 170, ...ls.map((l, i) => fit(l, 18 - cols[i], o.max ?? 170)));
      const each = headRows("x", size);
      const heads = ls.map((l, i) => at("heading", h(l, i ? "h2" : "h1", { size, weight, caps: look.caps, ...{ w: 18 - cols[i] } }), cols[i], 2 + i * each, 18 - cols[i], each, { motion: move(i * 120, true), m: { col: 1, row: 2 + i, w: 6, h: 1 } }));
      const r = 3 + ls.length * each;
      const p = para(o.t, r + 1, { col: 2, w: 5, size: "lg", load: true, delay: 300 });
      const rows = Math.max(r + 6, p.next + 2);
      return sec(rows, [...heads, label(o.l, r, { w: 5, bg: o.bg, load: true }), p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 2, p.next, buttonWidth(o.b[0]), 1, { motion: move(340, true) })] : []), pic(o.pics![0], 8, r, 7, rows - r, { load: true }), pic(o.pics![1], 15, r, 3, Math.max(3, rows - r - 3), { load: true, delay: 120 })], o);
    },
    /** Words only, on a moving background. */
    words: (o: Hero) => {
      const a = head(o.h, 4, { max: o.max ?? 200, load: true, delay: 80 });
      const p = para(o.t, a.next + 1, { col: 2, w: 8, size: "lg", load: true, delay: 160 });
      return sec(p.next + 2, [label(o.l, 3, { bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { bg: o.bg, load: true })], o);
    },
    /** Two photos to compare with a handle. */
    compare: (o: Hero & { before: string; after: string; tags?: Pair }) => {
      const a = head(o.h, 3, { max: o.max ?? 110, align: "center", load: true, delay: 80 });
      const p = para(o.t, a.next, { col: 5, w: 10, size: "lg", align: "center", load: true, delay: 160 });
      return sec(p.next + 9, [label(o.l, 2, { col: 4, w: 12, align: "center", bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { center: true, load: true, bg: o.bg }), at("compare", { before: "", beforeAlt: o.before, beforeLabel: o.tags?.[0] ?? "Before", after: "", afterAlt: o.after, afterLabel: o.tags?.[1] ?? "After", height: 560, style: { ...corner } }, 3, p.next + 2, 14, 7)], o);
    },
    /** Four pictures in a row at different heights, the words under them. */
    skyline: (o: Hero) => {
      const spots = [[1, 3, 4, 5], [5, 1, 5, 7], [10, 2, 4, 6], [14, 4, 5, 4]];
      const a = head(o.h, 9, { w: 11, max: o.max ?? 116, load: true, delay: 80 });
      const p = para(o.t, 9, { col: 14, w: 4, load: true, delay: 160 });
      return sec(Math.max(a.next, p.next + 1), [...o.pics!.slice(0, 4).map((x, i) => pic(x, spots[i][0], spots[i][1], spots[i][2], spots[i][3], { load: true, delay: i * 90, radius: 0 })), a.b, p.b, ...(o.b ? [at("button", button(o.b, "primary", o.bg), 14, p.next, 4, 1, { motion: move(240, true) })] : [])], o);
    },
    /** Pictures scattered above and under a centred headline; two of them float. */
    scatter: (o: Hero) => {
      const [a1, b1, c1, d1, e1, f1] = o.pics!;
      const float = (b: Block) => { b.props.fx = { ...((b.props.fx as Props) ?? {}), loop: { id: "float", amount: 30 } }; return b; };
      const a = head(o.h, 6, { col: 3, w: 14, max: o.max ?? 150, align: "center", load: true, delay: 80 });
      const p = para(o.t, a.next, { col: 6, w: 8, size: "lg", align: "center", load: true, delay: 160 });
      const r = p.next + (o.b ? 2 : 1);
      return sec(r + 5, [
        pic(a1, 2, 1, 4, 3, { load: true }), float(pic(b1, 8, 1, 3, 2, { load: true, delay: 120 })), pic(c1, 13, 2, 5, 3, { load: true, delay: 200 }),
        label(o.l, 5, { col: 5, w: 8, align: "center", bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { center: true, bg: o.bg, load: true }),
        pic(d1, 1, r, 4, 4, { load: true, delay: 160, radius: 0 }), float(pic(e1, 6, r + 1, 5, 4, { load: true, delay: 240 })), pic(f1, 13, r, 4, 3, { load: true, delay: 300 }),
      ], o);
    },
    /** A wall of pictures from edge to edge; the words are its first tile. */
    wall: (o: Hero & { tile?: string }) => {
      const bg = o.tile ?? "theme:surface";
      const size = fit(o.h, 5, o.max ?? 72);
      const hgt = Math.max(4, squares(lines(o.h).length * size * 1.05 + textRows(o.t, 5, "md") * 78 + (o.b ? 200 : 130)));
      const [a1, b1, c1, d1, e1] = o.pics!;
      const flat = { load: true, radius: 0 };
      return sec(hgt + 5, [
        card([inCard.label(o.l, bg), flow("heading", h(o.h, "h1", { size, weight, caps: look.caps, ...{ w: 6, inset: 32 } })), inCard.text(o.t), ...(o.b ? [flow("button", { ...button(o.b, "primary", bg), fullWidth: false })] : [])], 1, 1, 6, hgt, { bg, pad: 36, gap: 16, load: true }),
        pic(a1, 7, 1, 6, hgt + 1, flat), pic(b1, 13, 1, 6, hgt - 1, { ...flat, delay: 100 }),
        pic(c1, 1, hgt + 1, 6, 5, { ...flat, delay: 150 }), pic(d1, 7, hgt + 2, 6, 4, { ...flat, delay: 200 }), pic(e1, 13, hgt, 6, 6, { ...flat, delay: 250 }),
      ], o);
    },
  };

  /* ═══ Content ═══ */
  /** Moving words, `size` px tall. The strip is a container, so it needs the font by name. */
  const strip = (words: string[], row: number, size: number, rows = 1, props: Props = {}) =>
    at("marquee", { items: words.map((text) => ({ src: "", text: look.caps ? text.toUpperCase() : text })), size: Math.min(300, size * 2), gap: Math.round(size * 0.7), fade: false, speed: "slow", ...props, style: { font: theme.headingFont } }, 1, row, 18, rows);
  /** Large names between hairlines, two rows each. */
  const bigRows = (items: Triple[], row: number, href: string, load = false) =>
    items.flatMap(([name, line, extra], i) => {
      const r = row + i * 2;
      return [rule(r), at("heading", h(name, "h3", { size: fit(name, 9, 60), weight, caps: look.caps, ...{ w: 9 } }), 2, r + 1, 9, 1, { motion: move(i * 60, load) }), at("text", t(line, "md"), 11, r + 1, 4, 1, { motion: move(i * 60 + 40, load) }), at("button", button([`${extra} →`, href], "text"), 15, r + 1, 3, 1)];
    });

  const show = {
    /** Pictures with names under them, 2 to 4 across. */
    grid: (o: Band & { l?: string; h?: string; t?: string; go?: Btn; items: Item[]; cols?: 2 | 3 | 4; tall?: number }) => {
      const cols = o.cols ?? 3;
      const tall = o.tall ?? { 2: 6, 3: 5, 4: 4 }[cols];
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const each = tall + 2;
      const spots = spread(cols);
      const tone0 = toneAt;
      const kids = o.items.flatMap((it, i) => {
        const [c, w] = spots[i % cols];
        const r = head0.next + Math.floor(i / cols) * each;
        return [pic(`${it[0]}, ${it[1]}`, c, r, w, tall, { tone: toneIn(tone0, i % cols, Math.floor(i / cols)), delay: (i % cols) * 90 }), ...caption(it, c, r + tall, w, (i % cols) * 90 + 60)];
      });
      return sec(head0.next + Math.ceil(o.items.length / cols) * each - 1, [...head0.out, ...kids], o);
    },
    /** Four or more pictures of different sizes, left and right in turn. */
    stagger: (o: Band & { l?: string; h?: string; go?: Btn; items: Item[] }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      let row = head0.next;
      const kids: Block[] = [];
      for (let i = 0; i < o.items.length; i += 2) {
        const wide = (i / 2) % 2 === 0;
        const a = o.items[i], b = o.items[i + 1];
        const [aw, ah, bw, bh] = wide ? [9, 6, 6, 4] : [6, 4, 9, 6];
        const aTop = row + (wide ? 0 : 2), bTop = row + (wide ? 2 : 0);
        kids.push(pic(`${a[0]}, ${a[1]}`, 2, aTop, aw, ah), ...caption(a, 2, aTop + ah, aw, 60));
        if (b) kids.push(pic(`${b[0]}, ${b[1]}`, 18 - bw, bTop, bw, bh, { delay: 100 }), ...caption(b, 18 - bw, bTop + bh, bw, 160));
        row += 8;
      }
      return sec(row - 1, [...head0.out, ...kids], o);
    },
    /** One big picture and a list beside it. */
    feature: (o: Band & { l?: string; h: string; pic: string; items: Item[]; b?: Btn; flip?: boolean }) => {
      const pc = o.flip ? 11 : 2, tc = o.flip ? 2 : 11;
      const title = head(o.h, 3, { col: tc, w: 7, max: 56 });
      const kids = o.items.flatMap(([n, line, extra], i) => {
        const r = title.next + i;
        return [at("stack", { gap: 2 }, tc, r, extra ? 5 : 7, 1, { motion: move(i * 70), children: [flow("heading", h(n, "h4", { weight: 600 })), flow("text", t(line, "sm"))] }), ...(extra ? [at("text", t(extra, "md", { align: "end", weight: 600 }), tc + 5, r, 2, 1, { motion: move(i * 70) })] : [])];
      });
      const end = title.next + o.items.length;
      const rows = Math.max(9, end + (o.b ? 1 : 0) + 1);
      against(o.bg);
      return sec(rows, [pic(o.pic, pc, 2, 7 + (o.flip ? 0 : 1), rows - 2), ...(o.l ? [label(o.l, 2, { col: tc, w: 7, bg: o.bg })] : []), title.b, ...kids, ...(o.b ? [at("button", button(o.b, "primary", o.bg), tc, end, buttonWidth(o.b[0]), 1)] : [])], o);
    },
    /** Large names in rows with a line and a link. */
    rows: (o: Band & { l?: string; h?: string; go?: Btn; items: Triple[]; href: string }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      return sec(head0.next + o.items.length * 2, [...head0.out, ...bigRows(o.items, head0.next, o.href)], o);
    },
    /** A small picture, name, text and a link in every row. */
    listing: (o: Band & { l?: string; h?: string; go?: Btn; items: [string, string, string, Btn][] }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const kids = o.items.flatMap(([n, body, meta, b], i) => {
        const r = head0.next + i * 4;
        return [pic(`${n}: ${meta}`, 2, r, 5, 3), at("stack", { gap: 6 }, 8, r, 6, 3, { motion: move(80), children: [flow("text", labelProps(meta, o.bg)), flow("heading", h(n, "h3", { size: 34, weight })), flow("text", t(body, "md"))] }), at("button", button(b, "secondary", o.bg), 18 - buttonWidth(b[0]), r + 1, buttonWidth(b[0]), 1)];
      });
      return sec(head0.next + o.items.length * 4 - 1, [...head0.out, ...kids], o);
    },
    /** Slides the visitor swipes. */
    slider: (o: Band & { l?: string; h: string; go?: Btn; pics: string[]; height?: number }) => {
      const head0 = top(o);
      const hgt = o.height ?? 7;
      return sec(head0.next + hgt, [...head0.out, at("carousel", { slides: o.pics.map((alt) => ({ src: "", alt, caption: alt })), height: px(hgt), arrows: true, dots: true, style: { ...corner } }, 2, head0.next, 16, hgt)], o);
    },
    /** Five pictures fitted together. */
    mosaic: (o: Band & { l?: string; h?: string; go?: Btn; pics: string[] }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const r = head0.next;
      const spots = [[2, 0, 6, 7], [8, 0, 5, 3], [13, 0, 5, 4], [8, 3, 5, 4], [13, 4, 5, 3]];
      return sec(r + 7, [...head0.out, ...o.pics.slice(0, 5).map((x, i) => pic(x, spots[i][0], r + spots[i][1], spots[i][2], spots[i][3], { delay: i * 70 }))], o);
    },
    /** Pictures of different heights in three columns. For 6 or 9. */
    wall: (o: Band & { l?: string; h?: string; go?: Btn; pics: string[]; edge?: boolean }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: o.edge ? 1 : 2 };
      const spots = o.edge ? spread(3, 1, 18) : spread(3);
      const tall = o.pics.length >= 9 ? [[5, 3, 5], [4, 5, 4], [3, 5, 5]] : [[5, 4], [3, 6], [4, 5]];
      const from = [head0.next, head0.next, head0.next];
      const kids = o.pics.slice(0, tall[0].length * 3).map((x, i) => {
        const c = i % 3, hgt = tall[c][Math.floor(i / 3)];
        const b = pic(x, spots[c][0], from[c], spots[c][1], hgt, { tone: toneIn(toneAt, c, Math.floor(i / 3)), delay: c * 90, ...(o.edge ? { radius: 0 } : {}) });
        from[c] += hgt;
        return b;
      });
      return sec(Math.max(...from) - (o.edge ? 1 : 0), [...head0.out, ...kids], o);
    },
    /** One project: a wide picture, its name in large type, a line and a link. */
    project: (o: Band & { name: string; line: string; pic: string; go: Btn; flip?: boolean; height?: number }) => {
      const hgt = o.height ?? 7;
      const a = head(o.name, hgt + 2, { col: 2, w: 9, max: 84 });
      return sec(Math.max(a.next, hgt + 3), [pic(o.pic, o.flip ? 1 : 4, 1, 15, hgt, { radius: 0 }), a.b, at("text", t(o.line, "md"), 11, hgt + 2, 4, 1, { motion: move(80) }), quiet(o.go, 15, hgt + 2, 3)], { ...o, name: "Project" });
    },
    /** A picture edge to edge. */
    wide: (alt: string, rows = 7, o: Band = {}) => sec(rows, [pic(alt, 1, 1, 18, rows)], o, { mobileRows: 0 }),
    /** Moving words. */
    strip: (words: string[], o: Band & { size?: number; right?: boolean } = {}) => {
      const size = o.size ?? 36;
      const rows = squares(size * 1.35);
      return sec(rows, [strip(words, 1, size, rows, o.right ? { direction: "right" } : {})], o, { mobileRows: 0 });
    },
    /** A few lines in large type, label at the left. */
    statement: (o: Band & { l: string; h: string; t?: string; b?: Btn; max?: number; fill?: boolean }) => {
      const a = head(o.h, 2, { col: 6, w: 12, max: o.max ?? 48, wrap: true });
      if (o.fill) { a.b.props.textFx = "fill"; delete a.b.motion; }
      const p = o.t ? para(o.t, a.next + 1, { col: 6, w: 7 }) : { b: null, next: a.next };
      return sec(p.next + 1, [label(o.l, 2, { w: 4, bg: o.bg }), a.b, ...(p.b ? [p.b] : []), ...(o.b ? [at("button", button(o.b, "secondary", o.bg), 14, a.next + 1, 4, 1)] : [])], o);
    },
    /** The same, centred, with room around it. */
    manifesto: (o: Band & { l?: string; h: string; t?: string; b?: Btn; max?: number }) => {
      const a = head(o.h, o.l ? 3 : 2, { col: 3, w: 14, max: o.max ?? 60, wrap: true, align: "center" });
      const p = o.t ? para(o.t, a.next, { col: 6, w: 8, align: "center" }) : { b: null, next: a.next };
      return sec(p.next + (o.b ? 1 : 0), [...(o.l ? [label(o.l, 2, { col: 4, w: 12, align: "center", bg: o.bg })] : []), a.b, ...(p.b ? [p.b] : []), ...(o.b ? buttons([o.b], p.next, { center: true, bg: o.bg }) : [])], o);
    },
    /** Picture and words side by side. `edge`: the picture runs to the page's edge. */
    split: (o: Band & { l: string; h: string; t: string; b?: Btn; pic: string; flip?: boolean; edge?: boolean; list?: string[]; height?: number }) => {
      const col = o.flip ? 2 : 11;
      const a = head(o.h, 3, { col, w: 7, max: 64 });
      const p = para(o.t, a.next, { col, w: 6 });
      const items = (o.list ?? []).map((x, i) => at("text", t(`✓  ${x}`, "md", { weight: 500 }), col, p.next + i, 7, 1, { motion: move(100 + i * 60) }));
      const end = p.next + items.length;
      const rows = Math.max(o.height ?? 9, end + (o.b ? 2 : 1));
      against(o.bg);
      const image = o.edge ? pic(o.pic, o.flip ? 10 : 1, 1, 9, rows, { radius: 0 }) : pic(o.pic, o.flip ? 10 : 2, 2, 8, rows - 2);
      return sec(rows, [image, label(o.l, 2, { col, w: 7, bg: o.bg }), a.b, p.b, ...items, ...(o.b ? [at("button", button(o.b, "primary", o.bg), col, end, buttonWidth(o.b[0]), 1)] : [])], o);
    },
    /** Short texts in columns under a hairline. */
    columns: (o: Band & { l?: string; h?: string; items: Pair[]; numbers?: boolean }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const spots = spread(o.items.length);
      const deep = Math.max(...o.items.map(([n, b], i) => squares(flowRows(n, spots[i][1] - 1, 26) * 34 + textRows(b, spots[i][1] - 1) * 76)));
      return sec(head0.next + 1 + deep + (o.numbers ? 1 : 0), [
        ...head0.out,
        ...o.items.flatMap(([n, b], i) => {
          const [c, w] = spots[i];
          let r = head0.next;
          return [rule(r++, c, w - 1), ...(o.numbers ? [at("text", labelProps(String(i + 1).padStart(2, "0"), o.bg), c, r++, w - 1, 1)] : []), at("stack", { gap: 8 }, c, r, w - 1, deep, { motion: move(i * 90), children: [flow("heading", h(n, "h3", { weight })), flow("text", t(b, "md"))] })];
        }),
      ], o);
    },
    /** Coloured cards. `fills` are used in turn. */
    cards: (o: Band & { l?: string; h?: string; t?: string; go?: Btn; items: Triple[]; cols?: 2 | 3 | 4; fills?: string[]; fx?: Props; tall?: number; border?: boolean }) => {
      const cols = o.cols ?? 3;
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const spots = spread(cols);
      const inner = Math.min(...spots.map(([, w]) => w)) - 1;
      const deep = Math.max(o.tall ?? 3, ...o.items.map(([, n, b]) => squares(flowRows(n, inner, 28) * 36 + textRows(b, inner) * 74 + 130)));
      return sec(head0.next + Math.ceil(o.items.length / cols) * deep, [
        ...head0.out,
        ...o.items.map(([l, n, b], i) => {
          const bg = o.border ? (o.bg ?? "theme:background") : (o.fills ?? ["theme:surface"])[i % (o.fills?.length ?? 1)];
          const [c, w] = spots[i % cols];
          return card([inCard.label(l, bg), inCard.title(n, 28), inCard.text(b)], c, head0.next + Math.floor(i / cols) * deep, w, deep, { bg, border: o.border, delay: (i % cols) * 90, fx: { pointer: { id: "glow" } } });
        }),
      ], { bg: o.bg, name: o.name });
    },
    /** Big numerals with a step under each. */
    steps: (o: Band & { l?: string; h: string; items: Pair[] }) => {
      const head0 = top(o);
      const spots = spread(o.items.length);
      const size = 120;
      const deep = Math.max(...o.items.map(([, b], i) => squares(40 + textRows(b, spots[i][1] - 1) * 74)));
      return sec(head0.next + 2 + deep, [...head0.out, ...o.items.flatMap(([n, b], i) => [at("heading", h(String(i + 1), "h3", { size, weight, color: spark(o.bg) }), spots[i][0], head0.next, spots[i][1] - 1, 2, { motion: move(i * 100) }), at("stack", { gap: 6 }, spots[i][0], head0.next + 2, spots[i][1] - 1, deep, { motion: move(i * 100 + 60), children: [flow("heading", h(n, "h3", { weight })), flow("text", t(b, "md"))] })])], o);
    },
    /** Years or hours down the left, what happened at the right. */
    timeline: (o: Band & { l?: string; h: string; items: Triple[] }) => {
      const title = head(o.h, 3, { w: 6, max: 56 });
      let r = 2;
      const kids = o.items.flatMap(([when, n, b], i) => {
        const deep = squares(36 + textRows(b, 6) * 74);
        const out = [rule(r, 9, 9), at("heading", h(when, "h3", { weight, color: spark(o.bg) }), 9, r + 1, 3, 1, { motion: move(i * 60) }), at("stack", { gap: 4 }, 12, r + 1, 6, deep, { motion: move(i * 60 + 40), children: [flow("heading", h(n, "h3", { weight })), flow("text", t(b, "md"))] })];
        r += deep + 1;
        return out;
      });
      return sec(Math.max(r, title.next), [...(o.l ? [label(o.l, 2, { w: 6, bg: o.bg })] : []), title.b, ...kids], o);
    },
    /** A section that holds still while its steps change. */
    story: (items: Pair[], o: Band & { side?: boolean; left?: boolean } = {}) =>
      sec(9, [at("story", { kind: o.side ? "side" : "swap", side: o.left ? "left" : "right", items: items.map(([title, text]) => ({ title, text, src: "", alt: `${title}` })) }, 2, 2, 16, 7)], o),
    /** Figures in a row. */
    stats: (items: Pair[], o: Band & { size?: number } = {}) => {
      const spots = spread(items.length);
      const size = Math.min(o.size ?? 84, ...items.map(([n], i) => fit(n, spots[i][1], o.size ?? 84)));
      const rows = squares(size * 1.05);
      return sec(rows + 3, items.flatMap(([n, l], i) => [at("heading", h(n, "h2", { size, weight, ...{ w: spots[i][1] } }), spots[i][0], 2, spots[i][1], rows, { motion: move(i * 90) }), at("text", t(l, "md"), spots[i][0], 2 + rows, spots[i][1] - 1, 1, { motion: move(i * 90 + 60) })]), o);
    },
    /** One quote, centred, or beside a portrait. */
    quote: (o: Band & { h: string; who: string; pic?: string; max?: number }) => {
      if (o.pic) {
        const a = head(o.h, 2, { col: 7, w: 11, max: o.max ?? 48, wrap: true });
        const rows = Math.max(7, a.next + 2);
        return sec(rows, [pic(o.pic, 2, 2, 4, rows - 2), a.b, at("text", t(o.who, "md", { weight: 600 }), 7, a.next, 10, 1, { motion: move(120) })], o);
      }
      const a = head(o.h, 2, { col: 3, w: 14, max: o.max ?? 52, wrap: true, align: "center" });
      return sec(a.next + 1, [a.b, at("text", t(o.who, "md", { align: "center", weight: 600 }), 4, a.next, 12, 1, { motion: move(120) })], o);
    },
    /** Three quotes in cards. */
    quotes: (o: Band & { l?: string; h?: string; items: Pair[]; fills?: string[] }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const spots = spread(o.items.length);
      const deep = Math.max(...o.items.map(([q], i) => squares(flowRows(q, spots[i][1] - 1, 22) * 78 + 150)));
      return sec(head0.next + deep, [...head0.out, ...o.items.map(([q, who], i) => {
        const bg = (o.fills ?? [o.bg === "theme:surface" ? "theme:background" : "theme:surface"])[i % (o.fills?.length ?? 1)];
        return card([flow("text", t("★★★★★", "md", { color: spark(bg) })), flow("heading", h(`“${q}”`, "h4", { size: 22, weight: Math.min(weight, 500) })), inCard.text(who, "sm")], spots[i][0], head0.next, spots[i][1], deep, { bg, gap: 16, delay: i * 90 });
      })], o);
    },
    /** Price cards; the one marked `true` stands out. */
    tiers: (o: Band & { l?: string; h?: string; t?: string; items: [name: string, price: string, per: string, perks: string[], best?: boolean][]; b: Btn }) => {
      const head0 = o.h ? top({ ...o, h: o.h }) : { out: [], next: 2 };
      const spots = spread(o.items.length);
      const deep = squares(Math.max(...o.items.map(([, , , p]) => p.length)) * base * 2 + 290);
      return sec(head0.next + deep, [...head0.out, ...o.items.map(([n, price, per, perks, best], i) => {
        const bg = best ? "theme:accent" : o.bg === "theme:surface" ? "theme:background" : "theme:surface";
        return card([inCard.label(n, bg), flow("heading", h(price, "h2", { size: fit(price, spots[i][1] - 1, 64), weight, ...{ w: spots[i][1], inset: 34 } })), inCard.text(per, "sm"), inCard.text(perks.map((p) => `✓  ${p}`).join("\n"), "md", 1.9), inCard.button(o.b, best ? "primary" : "secondary", bg)], spots[i][0], head0.next, spots[i][1], deep, { bg, pad: 34, delay: i * 90, fx: best ? { pointer: { id: "tilt", amount: 30 } } : undefined });
      })], o);
    },
    /** Names, prices and descriptions in two columns, by group. */
    prices: (o: Band & { l?: string; h: string; t?: string; groups: [string, Triple[]][] }) => {
      const head0 = top(o);
      const heights = [head0.next, head0.next];
      const kids = o.groups.flatMap(([title, rows], g) => {
        const k = g % 2, col = k ? 11 : 2;
        let r = heights[k];
        const out = [at("heading", h(title, "h3", { size: 32, weight }), col, r++, 7, 1, { motion: move() }), ...rows.flatMap(([n, price, about]) => {
          const row = r++;
          return [at("stack", { gap: 2 }, col, row, 5, 1, { motion: move(), children: [flow("heading", h(n, "h4", { weight: 600 })), ...(about ? [flow("text", t(about, "sm"))] : [])] }), at("text", t(price, "md", { align: "end", weight: 600 }), col + 5, row, 2, 1, { motion: move() })];
        })];
        heights[k] = r + 1;
        return out;
      });
      return sec(Math.max(...heights) - 1, [...head0.out, ...kids], o);
    },
    /** People: portrait, name, role. */
    team: (o: Band & { l?: string; h?: string; t?: string; go?: Btn; items: Item[]; cols?: 2 | 3 | 4; tall?: number }) => show.grid({ ...o, cols: o.cols ?? 4, tall: o.tall ?? 5 }),
    /** Questions beside a title, or centred. */
    faq: (o: Band & { l?: string; h: string; items: Pair[]; center?: boolean; b?: Btn }) => {
      const list = (col: number, row: number, w: number) => at("accordion", { items: o.items.map(([title, text]) => ({ title, text })), single: true, openFirst: true }, col, row, w, o.items.length + 1, { motion: move(80) });
      if (o.center) {
        const head0 = top({ ...o, center: true });
        return sec(head0.next + o.items.length + 1, [...head0.out, list(4, head0.next, 12)], o);
      }
      const a = head(o.h, 3, { w: 6, max: 60 });
      return sec(Math.max(o.items.length + 3, a.next + 2), [...(o.l ? [label(o.l, 2, { w: 6, bg: o.bg })] : []), a.b, ...(o.b ? [at("button", button(o.b, "secondary", o.bg), 2, a.next, buttonWidth(o.b[0]), 1)] : []), list(9, 2, 9)], o);
    },
    /** Titles that switch the text under them. */
    tabs: (o: Band & { l?: string; h: string; items: Pair[]; pills?: boolean }) => {
      const head0 = top(o);
      return sec(head0.next + 4, [...head0.out, at("tabs", { items: o.items.map(([title, text]) => ({ title, text })), variant: o.pills ? "pills" : "underline" }, 2, head0.next, 16, 4, { motion: move() })], o);
    },
    /** Address, opening hours and a map. */
    visit: (o: Band & { l: string; h: string; address: string; t?: string; b?: Btn; hours?: [string, string][][] }) => {
      const a = head(o.h, 3, { w: 7, max: 60 });
      const p = para(o.t ?? o.address, a.next, { w: 6, size: "lg" });
      const rows = Math.max(9, p.next + 5);
      return sec(rows, [label(o.l, 2, { bg: o.bg, w: 7 }), a.b, p.b, at("openingHours", { ...(o.hours ? { week: o.hours.map((d) => d.map(([from, to]) => ({ from, to }))) } : {}) }, 2, p.next, 6, 3), ...(o.b ? [at("button", button(o.b, "primary", o.bg), 2, p.next + 3, buttonWidth(o.b[0]), 1)] : []), at("mapEmbed", { address: o.address, load: "click", height: px(rows - 2), style: look.corner !== undefined ? { radius: Math.min(look.corner, 36) } : {} }, 10, 2, 8, rows - 2)], o);
    },
    /** Last invitation, centred. */
    invite: (o: Band & { h: string; t?: string; b: Btn; b2?: Btn; max?: number }) => {
      const a = head(o.h, 2, { max: o.max ?? 120, align: "center" });
      const p = o.t ? para(o.t, a.next, { col: 5, w: 10, size: "lg", align: "center", delay: 80 }) : { b: null, next: a.next };
      return sec(p.next + 1, [a.b, ...(p.b ? [p.b] : []), ...buttons([o.b, o.b2], p.next, { center: true, bg: o.bg })], o);
    },
    /** Last invitation: words left, button right. */
    nudge: (o: Band & { h: string; t: string; b: Btn; max?: number }) => {
      const a = head(o.h, 2, { w: 11, max: o.max ?? 76 });
      const p = para(o.t, a.next, { w: 8, size: "lg", delay: 80 });
      return sec(p.next, [a.b, p.b, at("button", { ...button(o.b, "primary", o.bg), fx: { pointer: { id: "magnet" } } }, 18 - Math.max(4, buttonWidth(o.b[0])), a.next, Math.max(4, buttonWidth(o.b[0])), 1, { motion: move(120) })], o);
    },
    /** Sign-up line with a popup. */
    join: (o: Band & { h: string; t: string; b: string; mail?: string }) => {
      const a = head(o.h, 2, { w: 10, max: 52 });
      const p = para(o.t, a.next, { w: 8, delay: 80 });
      return sec(p.next, [a.b, p.b, at("popup", { opens: "click", label: o.b, variant: "primary", title: o.h.replace(/\n/g, " "), text: o.t, ctaLabel: o.b, ctaHref: `mailto:${o.mail ?? "hello@example.com"}?subject=${encodeURIComponent(o.b)}`, style: look.button !== undefined ? { radius: look.button } : {} }, 14, a.next - 1, 4, 1)], o);
    },
    /** Quiet facts in one line. */
    facts: (items: string[], o: Band = {}) => sec(1, items.map((x, i) => at("text", t(x, "sm", { align: "center", weight: 600 }), spread(items.length)[i][0], 1, spread(items.length)[i][1], 1)), o),
    /** Two photos to compare. */
    compare: (o: Band & { l?: string; h: string; before: string; after: string; tags?: Pair }) => {
      const head0 = top(o);
      return sec(head0.next + 7, [...head0.out, at("compare", { before: "", beforeAlt: o.before, beforeLabel: o.tags?.[0] ?? "Before", after: "", afterAlt: o.after, afterLabel: o.tags?.[1] ?? "After", height: 560, style: { ...corner } }, 2, head0.next, 16, 7)], o);
    },
    /** Tiles of different sizes: [label, title, text]. The first is the largest. */
    bento: (o: Band & { l?: string; h: string; items: [Triple, Triple, Triple, Triple]; pic: string; fills?: string[] }) => {
      const head0 = top(o);
      const r = head0.next;
      const f = o.fills ?? ["theme:accent", "theme:surface", "theme:surface", "theme:dark"];
      const tile = ([l, n, b]: Triple, i: number, c: number, row: number, w: number, hgt: number) => card([inCard.label(l, f[i % f.length]), inCard.title(n, i ? 28 : 48), inCard.text(b)], c, row, w, hgt, { bg: f[i % f.length], delay: i * 80, fx: { pointer: { id: "glow" } } });
      return sec(r + 8, [...head0.out, tile(o.items[0], 0, 2, r, 8, 4), tile(o.items[1], 1, 10, r, 4, 4), tile(o.items[2], 2, 14, r, 4, 4), pic(o.pic, 2, r + 4, 6, 4), tile(o.items[3], 3, 8, r + 4, 10, 4)], { bg: o.bg, name: o.name });
    },
    /** Rows of details: [name, value]. */
    specs: (o: Band & { l?: string; h: string; items: Pair[] }) => {
      const a = head(o.h, 3, { w: 6, max: 56 });
      return sec(Math.max(a.next, 2 + o.items.length), [...(o.l ? [label(o.l, 2, { w: 6, bg: o.bg })] : []), a.b, ...o.items.map(([k, v], i) => at("stack", { gap: 14 }, 9, 2 + i, 9, 1, { motion: move(i * 40), children: [part("divider", { thickness: 1 }, 12), part("text", t(k, "md", { weight: 600 }), 4), part("text", t(v, "md"), 8)] }))], o);
    },
    /** One product to buy: slides, price, options. */
    buy: (o: Band & { l: string; h: string; price: string; t: string; b: Btn; pics: string[]; details: Pair[]; flip?: boolean }) => {
      const pc = o.flip ? 9 : 2, tc = o.flip ? 2 : 12, tw = 6;
      const a = head(o.h, 3, { col: tc, w: tw, max: 60, load: true });
      const p = para(o.t, a.next + 1, { col: tc, w: tw, load: true, delay: 120 });
      const rows = Math.max(10, p.next + 1 + o.details.length + 2);
      return sec(rows, [
        at("carousel", { slides: o.pics.map((alt) => ({ src: "", alt, caption: "" })), height: px(rows - 2), arrows: true, dots: true, style: { ...corner } }, pc, 2, 9, rows - 2),
        label(o.l, 2, { col: tc, w: tw, bg: o.bg, load: true }), a.b, at("text", t(o.price, "lg", { weight: 600 }), tc, a.next, tw, 1, { motion: move(80, true) }), p.b,
        at("button", button(o.b, "primary", o.bg), tc, p.next, tw, 1, { motion: move(160, true) }),
        at("accordion", { items: o.details.map(([title, text]) => ({ title, text })), single: true, openFirst: false }, tc, p.next + 1, tw, o.details.length + 1),
      ], o);
    },
    /** How to reach you: headline, buttons and columns of details. */
    contact: (o: Band & { l: string; h: string; t: string; b: Btn; b2?: Btn; cols: Pair[]; pic?: string; max?: number }) => {
      const w = o.pic ? 10 : 16;
      const a = head(o.h, 3, { w, max: o.max ?? 150, load: true, delay: 80 });
      const p = para(o.t, a.next, { w: 7, size: "lg", load: true, delay: 160 });
      const r = p.next + 2;
      const spots = spread(o.cols.length, 2, w);
      const deep = Math.max(...o.cols.map(([, b], i) => textRows(b, spots[i][1] - 1, "md", 1.7)));
      return sec(r + 1 + deep, [label(o.l, 2, { bg: o.bg, load: true }), a.b, p.b, ...buttons([o.b, o.b2], p.next, { bg: o.bg, load: true }), ...o.cols.flatMap(([k, v], i) => [at("text", labelProps(k, o.bg), spots[i][0], r, spots[i][1], 1), at("text", t(v, "md", { lh: 1.7 }), spots[i][0], r + 1, spots[i][1], deep)]), ...(o.pic ? [pic(o.pic, 13, 2, 5, r + deep - 1, { load: true })] : [])], o);
    },
  };

  /* ═══ Tops of inner pages ═══ */
  const intro = {
    /** Label, big title, a line of text. */
    plain: (l: string, title: string, text: string, o: Band & { max?: number } = {}) => {
      const a = head(title, 3, { max: o.max ?? 150, load: true, delay: 60 });
      const p = para(text, a.next, { w: 8, size: "lg", load: true, delay: 140 });
      return sec(p.next, [label(l, 2, { bg: o.bg, load: true }), a.b, p.b], o);
    },
    center: (l: string, title: string, text: string, o: Band & { max?: number } = {}) => {
      const a = head(title, 3, { max: o.max ?? 120, align: "center", load: true, delay: 60 });
      const p = para(text, a.next, { col: 5, w: 10, size: "lg", align: "center", load: true, delay: 140 });
      return sec(p.next, [label(l, 2, { col: 4, w: 12, align: "center", bg: o.bg, load: true }), a.b, p.b], o);
    },
    /** Title left, text right on the same line. */
    beside: (l: string, title: string, text: string, o: Band & { max?: number } = {}) => {
      const a = head(title, 2, { w: 10, max: o.max ?? 120, load: true });
      const p = para(text, 3, { col: 13, w: 5, load: true, delay: 100 });
      return sec(Math.max(a.next, p.next), [a.b, label(l, 2, { col: 13, w: 5, bg: o.bg, load: true }), p.b], o);
    },
    picture: (l: string, title: string, text: string, alt: string, o: Band & { max?: number } = {}) => {
      const a = head(title, 3, { w: 10, max: o.max ?? 104, load: true, delay: 60 });
      const p = para(text, a.next, { w: 7, size: "lg", load: true, delay: 140 });
      const rows = Math.max(8, p.next + 1);
      return sec(rows, [label(l, 2, { bg: o.bg, load: true }), a.b, p.b, pic(alt, 13, 2, 5, rows - 2, { load: true })], o);
    },
  };

  /* ═══ Footers ═══ */
  const fine = (text: string, row: number, col = 2, w = 10) => at("text", t(text, "sm"), col, row, w, 1);
  const foot = {
    /** Columns of details, then the name as large as the page. */
    giant: (word: string, cols: Pair[], small: string, o: Band = {}) => {
      const bg = o.bg ?? "theme:dark";
      const size = fit(word, 16, 340);
      const wr = headRows(word, size);
      const spots = spread(cols.length);
      return sec(6 + wr, [...cols.flatMap(([k, v], i) => [at("text", labelProps(k, bg), spots[i][0], 2, spots[i][1], 1), at("text", t(v, "md", { lh: 1.8 }), spots[i][0], 3, spots[i][1] - 1, 2)]), at("heading", h(word, "h2", { size, weight, caps: look.caps, align: "center" }), 2, 5, 16, wr, { motion: move() }), fine(small, 5 + wr)], { name: "Footer", ...o, bg });
    },
    /** One line of invitation with a button, columns under a hairline. */
    invite: (title: string, go: Btn, cols: Pair[], small: string, o: Band = {}) => {
      const bg = o.bg ?? "theme:dark";
      const a = head(title, 2, { w: 11, max: 104 });
      const r = a.next + 1;
      const spots = spread(cols.length);
      const w = Math.max(4, buttonWidth(go[0]));
      return sec(r + 5, [a.b, at("button", button(go, "primary", bg), 18 - w, a.next - 1, w, 1, { motion: move(120) }), rule(r), ...cols.flatMap(([k, v], i) => [at("text", labelProps(k, bg), spots[i][0], r + 1, spots[i][1], 1), at("text", t(v, "md", { lh: 1.8 }), spots[i][0], r + 2, spots[i][1] - 1, 2)]), fine(small, r + 4)], { name: "Footer", ...o, bg });
    },
    /** Logo, a row of links and the fine print, centred. */
    small: (links: Btn[], small: string, o: Band = {}) => {
      const from = Math.floor((18 - links.length * 3) / 2) + 1;
      return sec(5, [at("logo", { height: 48, align: "center", version: ink(o.bg) === "theme:onDark" ? "dark" : "main" }, 5, 2, 10, 1, phone(1, 2, 6)), ...links.map(([l, href], i) => at("button", link(l, href), from + i * 3, 3, 3, 1, phone(1 + (i % 2) * 3, 3 + Math.floor(i / 2), 3))), at("text", t(small, "sm", { align: "center" }), 4, 4, 12, 1)], { name: "Footer", ...o });
    },
    /** Logo and text left, two columns of links and social icons right. */
    desk: (about: string, cols: [Pair, Pair], small: string, o: Band = {}) =>
      sec(7, [
        at("logo", { height: 38, version: ink(o.bg) === "theme:onDark" ? "dark" : "main" }, 2, 2, 6, 1),
        at("text", t(about, "md"), 2, 3, 6, 2),
        ...cols.flatMap(([k, v], i) => [at("text", labelProps(k, o.bg), 10 + i * 4, 2, 4, 1), at("text", t(v, "md", { lh: 1.9 }), 10 + i * 4, 3, 4, 2)]),
        rule(5), fine(small, 6, 2, 9),
        at("socialLinks", { links: [{ href: "https://www.instagram.com/", name: "" }, { href: "https://www.facebook.com/", name: "" }, { href: "https://www.linkedin.com/", name: "" }], align: "end" }, 13, 6, 5, 1),
      ], { name: "Footer", ...o }),
    /** Email in very large type. */
    mail: (l: string, email: string, small: string, o: Band = {}) => {
      const size = Math.floor(fit(email, 16, 140) * 0.92);
      const rows = headRows(email, size);
      return sec(5 + rows, [label(l, 2, { bg: o.bg }), at("heading", h(`[${email}](mailto:${email})`, "h2", { size, weight, caps: look.caps }), 2, 3, 16, rows, { motion: move() }), rule(3 + rows), fine(small, 4 + rows), at("button", button(["Back to top ↑", "#"], "text"), 14, 4 + rows, 4, 1)], { name: "Footer", ...o });
    },
  };

  /** Starts the picture colours over, so every build of a page comes out the same. */
  const restart = () => (toneAt = 0);
  return { nav, hero, part: show, intro, foot, restart };
}

export type Design = ReturnType<typeof design>;

/** A whole template: `pages` lists only what is between the navigation and the footer. */
export function template(
  o: { id: string; name: string; kind: string; hint: string; theme: SiteTheme; look?: Look },
  draw: (d: Design) => { nav: () => Block | Block[]; footer: () => Block; pages: [name: string, route: string, sections: () => Block[]][] },
): SiteTemplate {
  const { look, ...rest } = o;
  const d = design(o.theme, look);
  const { nav, footer, pages } = draw(d);
  return {
    ...rest,
    pages: pages.map(([name, route, sections]) => ({
      name,
      route,
      build: () => {
        d.restart();
        return page(...[nav()].flat(), ...sections(), footer());
      },
    })),
  };
}
