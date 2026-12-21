import { cleanRoute } from "../pages";
import type { Block } from "../schema";
import { at, flow, page, section } from "../templates/kit";
import { DEFAULT_THEME, FONTS, luminance, type SiteTheme, type ThemeColorKey } from "../theme";
import type { PageSnap, SnapItem, SnapSection, SnapStyle } from "./types";

/**
 * Turns what was read from a live site into a builder site: a theme, and one page of blocks per
 * page found. Blocks land on each section's squares (18 across, 8px apart) where they sat on the
 * original page; mobile spots are worked out the way the templates do it.
 */

export type ImportedPage = { name: string; route: string; root: Block; source: string };
export type ImportedSite = {
  name: string;
  theme: SiteTheme;
  pages: ImportedPage[];
  /** Picture and video files the pages use (to copy into the project's files). */
  files: string[];
  siteTitle: string;
  description: string;
  favicon?: string;
  /** Things that didn't come across, in plain words. */
  notes: string[];
};

const COLS = 18;
const GAP = 8;
const MAX_ROWS = 150;

/* ─── Colours and fonts ─── */

const isHex = (c?: string): c is string => !!c && /^#[0-9a-f]{6}$/i.test(c);
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const distance = (a: string, b: string) => {
  const [x, y] = [rgb(a), rgb(b)];
  return Math.sqrt(x.reduce((s, v, i) => s + (v - y[i]) ** 2, 0));
};
/** Grey-ish: no strong hue. */
const neutral = (c: string) => {
  const [r, g, b] = rgb(c);
  return Math.max(r, g, b) - Math.min(r, g, b) < 28;
};

/** Values with a weight; the heaviest first. */
class Tally {
  private m = new Map<string, number>();
  add(k: string | undefined, w = 1) {
    if (k) this.m.set(k, (this.m.get(k) ?? 0) + w);
  }
  top(skip: (k: string) => boolean = () => false): string | undefined {
    return [...this.m.entries()].filter(([k]) => !skip(k)).sort((a, b) => b[1] - a[1])[0]?.[0];
  }
}

/** A font from the builder's list for the site's font: the same one if offered, else a close kind. */
export function matchFont(name: string | undefined, serif?: boolean): string {
  if (name) {
    const n = name.toLowerCase();
    const same = FONTS.find((f) => f.name.toLowerCase() === n);
    if (same) return same.name;
    if (/mono|code|courier/.test(n)) return "JetBrains Mono";
    if (/display|bebas|oswald|anton|league gothic/.test(n)) return serif ? "Playfair Display" : "Syne";
    if (/grotesk|grotesque/.test(n)) return "Space Grotesk";
    if (/poppins|montserrat|gotham|avenir|futura|proxima|circular|geometric/.test(n)) return "Poppins";
    if (/manrope|jakarta|outfit|sora|dm sans/.test(n)) return FONTS.find((f) => n.includes(f.name.toLowerCase()))?.name ?? "DM Sans";
    if (/playfair|didot|bodoni|canela|tiempos|freight/.test(n)) return "Playfair Display";
    if (/garamond|caslon|baskerville|georgia|times|merriweather|minion|serif/.test(n) && !/sans/.test(n)) return "Lora";
    if (/slab|serif|garamond|georgia/.test(n) && !/sans/.test(n)) return "Lora";
    if (/system|segoe|-apple|blinkmac|helvetica|arial|roboto|sf pro/.test(n)) return "Inter";
  }
  return serif ? "Lora" : "Inter";
}

function themeFrom(snaps: PageSnap[], name: string): SiteTheme {
  const bgs = new Tally();
  const texts = new Tally();
  const buttons = new Tally();
  const buttonText = new Tally();
  const headFonts = new Tally();
  const bodyFonts = new Tally();
  const serifs = new Map<string, boolean>();
  const sizes = new Tally();
  const radii = new Tally();
  for (const s of snaps) {
    bgs.add(s.pageBg, 4);
    for (const sec of s.sections) {
      if (sec.bg) bgs.add(sec.bg, sec.h / 200);
      for (const it of sec.items) {
        const st = it.style;
        if (st.font) serifs.set(st.font, !!st.serif);
        if (it.kind === "heading") {
          headFonts.add(st.font, it.level === 1 ? 3 : 1);
          texts.add(st.color, (it.text ?? "").length * 2);
        }
        if (it.kind === "text") {
          const len = (it.text ?? "").length;
          texts.add(st.color, len);
          bodyFonts.add(st.font, len);
          sizes.add(String(st.size), len);
        }
        if (it.kind === "button" && st.bg) {
          buttons.add(st.bg);
          buttonText.add(st.color);
        }
        if (it.kind === "image" || it.kind === "card") radii.add(String(st.radius ?? 0));
      }
    }
  }
  const background = snaps[0]?.pageBg && isHex(snaps[0].pageBg) ? snaps[0].pageBg : DEFAULT_THEME.colors.background;
  const lightPage = (luminance(background) ?? 1) > 0.5;
  const text = texts.top((c) => !isHex(c) || distance(c, background) < 60) ?? snaps[0]?.textColor ?? (lightPage ? "#16181d" : "#ffffff");
  const muted = texts.top((c) => c === text || !isHex(c) || distance(c, background) < 60 || !neutral(c)) ?? (lightPage ? "#555a63" : "#a1a7b3");
  const accent = buttons.top((c) => !isHex(c) || distance(c, background) < 40 || neutral(c)) ?? buttons.top((c) => distance(c, background) < 40) ?? (lightPage ? text : "#ffffff");
  const surface = bgs.top((c) => !isHex(c) || c === background || distance(c, background) > 60) ?? (lightPage ? "#f4f3ef" : "#1a1d25");
  const dark = bgs.top((c) => !isHex(c) || (luminance(c) ?? 1) > 0.12) ?? ((luminance(text) ?? 1) < 0.12 ? text : lightPage ? "#16181d" : "#06070a");
  const onAccent = buttonText.top((c) => !isHex(c) || distance(c, accent) < 60) ?? ((luminance(accent) ?? 0) > 0.5 ? "#16181d" : "#ffffff");
  const headingFont = matchFont(headFonts.top(), serifs.get(headFonts.top() ?? ""));
  const bodyFont = matchFont(bodyFonts.top(), serifs.get(bodyFonts.top() ?? ""));
  const base = Number(sizes.top());
  return {
    ...DEFAULT_THEME,
    colors: { background, surface, text, muted, accent, onAccent, dark, onDark: (luminance(dark) ?? 0) > 0.5 ? "#16181d" : "#ffffff" },
    swatches: [],
    headingFont,
    bodyFont,
    baseSize: base >= 13 && base <= 22 ? base : 16,
    radius: Math.min(32, Number(radii.top() ?? 0)) || 0,
    brandName: name,
  };
}

/** A theme colour reference when the colour is one of the theme's, else the colour itself. */
function colorRef(c: string | undefined, theme: SiteTheme, keys: ThemeColorKey[] = ["text", "muted", "accent", "background", "surface", "dark", "onDark", "onAccent"]): string | undefined {
  if (!isHex(c)) return undefined;
  for (const k of keys) if (theme.colors[k].toLowerCase() === c.toLowerCase()) return `theme:${k}`;
  return c;
}

/* ─── Pages ─── */

/** "About us | Acme" and "Acme – Services" → the part that isn't the site's name. */
function pageNames(snaps: PageSnap[]) {
  const parts = snaps.map((s) => s.title.split(/\s+[|–—·•:-]\s+/).map((p) => p.trim()).filter(Boolean));
  const counts = new Tally();
  for (const p of parts) new Set(p).forEach((x) => counts.add(x));
  const common = snaps.length > 1 ? counts.top() : undefined;
  const commonCount = common ? parts.filter((p) => p.includes(common)).length : 0;
  const siteName = common && commonCount > snaps.length / 2 ? common : (parts[0]?.[parts[0].length - 1] ?? "");
  return {
    siteName,
    name: (i: number, route: string) => {
      if (route === "/") return "Home";
      const own = parts[i].filter((p) => p !== siteName);
      if (own.length && own[0].length <= 40) return own[0];
      const last = route.split("/").filter(Boolean).pop() ?? "Page";
      return last.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
    },
  };
}

/** The builder address for a page of the old site. */
export function routeFor(url: string): string {
  try {
    const u = new URL(url);
    let path = decodeURIComponent(u.pathname).replace(/\/(index|default)\.(html?|php|aspx?)$/i, "/").replace(/\.(html?|php|aspx?)$/i, "");
    path = path.replace(/\/+$/, "");
    if (!path) return "/";
    const r = cleanRoute(path);
    return r === "/" ? "/" : r;
  } catch {
    return "/";
  }
}

/** Key that two addresses of the same page share (no hash, query, trailing slash or www). */
export const pageKey = (url: string) => {
  try {
    const u = new URL(url);
    return `${u.hostname.replace(/^www\./, "")}${u.pathname.replace(/\/(index|default)\.(html?|php|aspx?)$/i, "/").replace(/\/+$/, "")}`.toLowerCase();
  } catch {
    return url;
  }
};

const RESERVED = /^\/(assets|api|_next)(\/|$)/;

/* ─── Blocks ─── */

type Ctx = { theme: SiteTheme; routes: Map<string, string>; files: Set<string>; logoFound: boolean };

/** Links to pages that were imported point at their new address; other links stay as they were. */
function hrefFor(href: string | undefined, ctx: Ctx): string {
  if (!href) return "#";
  if (href === "#" || /^(mailto|tel):/i.test(href)) return href;
  const route = ctx.routes.get(pageKey(href));
  return route ?? href;
}

/** Links inside rich text: [words](https://old.site/about) → [words](/about). */
const richLinks = (text: string, ctx: Ctx) => text.replace(/\]\(([^)\s]+)\)/g, (_m, h: string) => `](${hrefFor(h, ctx)})`);

function textStyle(st: SnapStyle, ctx: Ctx, o: { heading?: boolean } = {}) {
  const font = st.font ? matchFont(st.font, st.serif) : undefined;
  const themeFont = o.heading ? ctx.theme.headingFont : ctx.theme.bodyFont;
  return {
    ...(st.size ? { size: st.size } : {}),
    ...(st.weight ? { weight: st.weight } : {}),
    ...(st.color ? { color: colorRef(st.color, ctx.theme) } : {}),
    ...(font && font !== themeFont ? { font } : {}),
    ...(st.italic ? { italic: true } : {}),
    ...(st.upper ? { transform: "uppercase" } : {}),
    ...(st.lineHeight && st.lineHeight > 0.8 && st.lineHeight < 3 ? { lineHeight: st.lineHeight } : {}),
    ...(st.letterSpacing ? { letterSpacing: st.letterSpacing } : {}),
  };
}

function boxStyle(st: SnapStyle, ctx: Ctx) {
  return {
    ...(st.bg ? { bg: colorRef(st.bg, ctx.theme) } : {}),
    ...(st.radius ? { radius: Math.min(st.radius, 999) } : {}),
    ...(st.borderWidth ? { borderWidth: st.borderWidth, borderColor: colorRef(st.borderColor, ctx.theme) ?? "" } : {}),
  };
}

const embedOk = (src: string) => /^https:\/\//.test(src) && !/doubleclick|googletagmanager|facebook\.com\/tr|recaptcha|hotjar|intercom/.test(src);

type Made = { type: string; props: Record<string, unknown>; kids?: Made[] };

/** Block type and props for one thing read from the page (a card's with its contents), or null to leave it out. */
function propsFor(it: SnapItem, ctx: Ctx): Made | null {
  const st = it.style;
  switch (it.kind) {
    case "heading": {
      const level = `h${Math.min(4, Math.max(1, it.level ?? 2))}`;
      return { type: "heading", props: { text: richLinks(it.text ?? "", ctx), level, align: st.align ?? "start", style: { ...textStyle(st, ctx, { heading: true }), ...boxStyle(st, ctx) } } };
    }
    case "text":
      return { type: "text", props: { text: richLinks(it.text ?? "", ctx), size: "md", align: st.align ?? "start", style: { ...textStyle(st, ctx), ...boxStyle(st, ctx) } } };
    case "button": {
      const filled = !!st.bg;
      const outlined = !filled && !!st.borderWidth;
      const variant = filled ? "primary" : outlined ? "secondary" : "text";
      const style = {
        ...textStyle(st, ctx),
        ...(filled ? { bg: colorRef(st.bg, ctx.theme) } : {}),
        ...(st.radius ? { radius: Math.min(st.radius, 999) } : {}),
        ...(outlined ? { borderWidth: st.borderWidth, borderColor: colorRef(st.borderColor, ctx.theme) ?? "" } : {}),
        ...(variant === "text" ? { underline: false } : {}),
      };
      return { type: "button", props: { label: it.label ?? "Link", href: hrefFor(it.href, ctx), variant, fullWidth: variant !== "text", newTab: !!it.newTab, style } };
    }
    case "image":
      if (!it.src) return null;
      ctx.files.add(it.src);
      return { type: "image", props: { src: it.src, alt: it.alt ?? "", fit: !it.cover, height: Math.max(40, Math.min(1600, Math.round(it.h))), style: boxStyle(st, ctx) } };
    case "video":
      if (!it.src) return null;
      ctx.files.add(it.src);
      if (it.poster) ctx.files.add(it.poster);
      return { type: "video", props: { src: it.src, poster: it.poster ?? "", autoplay: true, loop: true, muted: true, controls: false } };
    case "embed":
      if (!it.src || !embedOk(it.src)) return null;
      return { type: "embed", props: { mode: "url", url: it.src, title: it.alt ?? "", height: Math.max(80, Math.min(2000, Math.round(it.h))) } };
    case "divider":
      return { type: "divider", props: { thickness: Math.max(1, Math.min(8, st.borderWidth ?? 1)), style: st.bg ? { bg: colorRef(st.bg, ctx.theme) } : {} } };
    case "stack": {
      const kids = (it.children ?? []).map((c) => propsFor(c, ctx)).filter((x): x is Made => !!x);
      if (!kids.length) return null;
      return { type: "stack", props: { padding: 0, gap: cardGap(it.children ?? []), align: "stretch", style: {} }, kids };
    }
    case "card": {
      const kids = (it.children ?? []).map((c) => (c.kind === "card" ? null : propsFor(c, ctx))).filter((x): x is Made => !!x);
      if (!kids.length) return null;
      return { type: "card", props: { padding: Math.max(0, Math.min(80, st.padding ?? 20)), gap: cardGap(it.children ?? []), align: "stretch", style: { ...boxStyle(st, ctx), bg: st.bg ? colorRef(st.bg, ctx.theme) : "", ...(st.shadow ? { shadow: "md" } : {}) } }, kids };
    }
  }
  return null;
}

/** The usual space between the things in a card. */
function cardGap(items: SnapItem[]): number {
  const gaps = items
    .slice(1)
    .map((c, i) => c.y - (items[i].y + items[i].h))
    .filter((g) => g >= 0)
    .sort((a, b) => a - b);
  return gaps.length ? Math.max(0, Math.min(48, Math.round(gaps[Math.floor(gaps.length / 2)]))) : 12;
}

function blockFor(it: SnapItem, ctx: Ctx, cell: { col: number; row: number; w: number; h: number }, inHeader: boolean): Block | null {
  const { col, row, w, h } = cell;
  // The first picture in the top bar that links home (or sits at its left) is the logo.
  if (it.kind === "image" && it.src && inHeader && !ctx.logoFound && (it.homeLink || col <= 4)) {
    ctx.logoFound = true;
    ctx.theme.logo = it.src;
    ctx.files.add(it.src);
    return at("logo", { height: Math.max(12, Math.min(240, Math.round(it.h))), align: "start", href: "/" }, col, row, w, h);
  }
  const p = propsFor(it, ctx);
  if (!p) return null;
  const children = p.kids?.map((k) => flow(k.type, k.type === "button" ? { ...k.props, fullWidth: false } : k.props));
  return at(p.type, p.props, col, row, w, p.type === "divider" ? 1 : h, children ? { children } : {});
}

const TEXTY = new Set(["heading", "text"]);
/** Same column: left edges or centres line up, and they overlap across. */
const sameColumn = (a: SnapItem, b: SnapItem) =>
  a.x < b.x + b.w && b.x < a.x + a.w && (Math.abs(a.x - b.x) < 24 || Math.abs(a.x + a.w / 2 - (b.x + b.w / 2)) < 24 || Math.abs(a.x + a.w - (b.x + b.w)) < 24);

/**
 * Headings and lines of text set close under each other (a date over a title over a line) become
 * one stack, so they stay that close: on squares each would take at least a whole square's height.
 */
export function stackUp(items: SnapItem[]): SnapItem[] {
  const rest = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const out: SnapItem[] = [];
  while (rest.length) {
    const first = rest.shift()!;
    if (!TEXTY.has(first.kind)) {
      out.push(first);
      continue;
    }
    const group = [first];
    for (let i = 0; i < rest.length; i++) {
      const last = group[group.length - 1];
      const it = rest[i];
      if (it.y > last.y + last.h + 28) break;
      if (!TEXTY.has(it.kind) || !sameColumn(last, it) || it.y < last.y + last.h - 4) continue;
      // Something else sits in between: not one stack.
      const between = rest.slice(0, i).some((o) => sameColumn(o, it) && o.y >= last.y + last.h - 4 && o.y < it.y);
      if (between) break;
      group.push(it);
      rest.splice(i, 1);
      i--;
    }
    if (group.length === 1) {
      out.push(first);
      continue;
    }
    const x = Math.min(...group.map((g) => g.x));
    const y = group[0].y;
    const right = Math.max(...group.map((g) => g.x + g.w));
    const bottom = Math.max(...group.map((g) => g.y + g.h));
    out.push({ kind: "stack", x, y, w: right - x, h: bottom - y, children: group, style: {} });
  }
  return out;
}

/** Squares taken, to keep blocks from overlapping. */
class Occupied {
  private rows = new Map<number, Set<number>>();
  free(c: { col: number; row: number; w: number; h: number }) {
    for (let r = c.row; r < c.row + c.h; r++) for (let x = c.col; x < c.col + c.w; x++) if (this.rows.get(r)?.has(x)) return false;
    return true;
  }
  take(c: { col: number; row: number; w: number; h: number }) {
    for (let r = c.row; r < c.row + c.h; r++) {
      if (!this.rows.has(r)) this.rows.set(r, new Set());
      for (let x = c.col; x < c.col + c.w; x++) this.rows.get(r)!.add(x);
    }
  }
}

/**
 * A picture filling (nearly) the whole band with other things laid over it (a hero, a full-screen
 * slideshow) is the band's background, not a block: blocks can't sit on top of each other.
 */
export function backdrop(sec: SnapSection): SnapSection {
  const covers = (i: SnapItem) => i.kind === "image" && !!i.src && i.w >= sec.w * 0.8 && i.h >= Math.min(sec.h, 2000) * 0.7;
  const big = sec.items.filter(covers);
  if (!big.length) return sec;
  const rest = sec.items.filter((i) => !covers(i));
  const over = rest.some((i) => big.some((b) => i.x < b.x + b.w && b.x < i.x + i.w && i.y < b.y + b.h && b.y < i.y + i.h));
  if (!over) return sec;
  return { ...sec, bgImage: sec.bgImage ?? big[0].src, items: rest };
}

function sectionFor(sec: SnapSection, top: number, bottom: number, width: number, ctx: Ctx, isTop: boolean): Block | null {
  sec = backdrop(sec);
  const pitch = (width - (COLS - 1) * GAP) / COLS + GAP;
  const inHeader = isTop && (sec.tag === "header" || sec.tag === "nav" || !!sec.pinned || sec.h < 200);
  // Reading order: top to bottom, then left to right.
  const list = stackUp(sec.items.filter((i) => i.w > 0 && i.h > 0)).sort((a, b) => Math.round((a.y - b.y) / 12) || a.x - b.x);
  const taken = new Occupied();
  const children: Block[] = [];
  for (const it of list) {
    const y = Math.max(0, it.y - top);
    // Labels (menu links, buttons) take every square they touch, so their words fit on one line.
    const label = it.kind === "button";
    const c0 = Math.max(0, Math.min(COLS - 1, label ? Math.floor(it.x / pitch + 0.15) : Math.round(it.x / pitch)));
    // The right edge rounds up a little, so labels and short lines don't end up squeezed.
    let c1 = Math.max(c0 + 1, Math.min(COLS, Math.ceil((it.x + it.w) / pitch - (label ? 0.1 : 0.3))));
    // A short label narrower than a square still gets one.
    const r0 = Math.max(0, Math.round(y / pitch));
    const isMedia = it.kind === "image" || it.kind === "video" || it.kind === "embed";
    const r1 = Math.max(r0 + 1, Math.round((y + it.h) / pitch));
    let cell = { col: c0 + 1, row: r0 + 1, w: c1 - c0, h: isMedia ? r1 - r0 : Math.max(1, Math.min(r1 - r0, it.kind === "text" || it.kind === "stack" || it.kind === "card" ? 40 : 6)) };
    if (cell.row + cell.h - 1 > MAX_ROWS) continue;
    // Taken already: try a little to the right on the same row (menus), then further down.
    if (!taken.free(cell)) {
      let placed = false;
      for (let dx = 1; dx <= 2 && !placed; dx++) {
        const moved = { ...cell, col: cell.col + dx };
        if (moved.col + moved.w - 1 <= COLS && taken.free(moved)) {
          cell = moved;
          placed = true;
        }
      }
      if (!placed && cell.w > 1) {
        const narrower = { ...cell, col: cell.col + 1, w: cell.w - 1 };
        if (taken.free(narrower)) {
          cell = narrower;
          placed = true;
        }
      }
      while (!placed && cell.row + cell.h - 1 <= MAX_ROWS) {
        cell = { ...cell, row: cell.row + 1 };
        placed = taken.free(cell);
      }
      if (!placed) continue;
    }
    c1 = cell.col + cell.w - 1;
    if (c1 > COLS) continue;
    const b = blockFor(it, ctx, cell, inHeader);
    if (!b) continue;
    taken.take(cell);
    children.push(b);
  }
  const lowest = children.reduce((m, b) => Math.max(m, b.place!.desktop!.row + b.place!.desktop!.h - 1), 0);
  const rows = Math.max(1, Math.min(MAX_ROWS, Math.max(lowest, Math.round((bottom - top) / pitch))));
  if (!children.length && !sec.bg && !sec.bgImage) return null;
  const props: Record<string, unknown> = {};
  const style: Record<string, unknown> = {};
  if (sec.bg && sec.bg.toLowerCase() !== ctx.theme.colors.background.toLowerCase()) style.bg = colorRef(sec.bg, ctx.theme);
  if (sec.bgImage) {
    style.bgImage = sec.bgImage;
    if (sec.bgDim) style.bgDim = sec.bgDim;
    ctx.files.add(sec.bgImage);
  }
  // A see-through top bar with light words was laid over a dark picture: it gets the dark colour.
  if (inHeader && !style.bg && !style.bgImage) {
    const words = sec.items.flatMap((i) => (i.kind === "stack" || i.kind === "card" ? (i.children ?? []) : [i])).map((i) => i.style.color).filter(isHex);
    const light = words.filter((c) => (luminance(c) ?? 0) > 0.6).length;
    if (words.length && light > words.length / 2 && (luminance(ctx.theme.colors.background) ?? 1) > 0.5) style.bg = "theme:dark";
  }
  if (style.bg || style.bgImage) props.fullBleed = true;
  if (Object.keys(style).length) props.style = style;
  if (sec.pinned && isTop) props.pin = "top";
  return section(rows, children, props);
}

function pageFor(snap: PageSnap, ctx: Ctx): Block {
  const secs = snap.sections.filter((s) => s.items.length || s.bg || s.bgImage);
  const blocks: Block[] = [];
  let prevBottom = 0;
  secs.forEach((sec, i) => {
    // Bands can overlap (a top bar laid over the first picture): each starts where the one above ended.
    const top = Math.max(sec.y, i === 0 ? 0 : prevBottom);
    const nextTop = secs[i + 1]?.y ?? sec.y + sec.h;
    const bottom = Math.max(top + 1, Math.min(sec.y + sec.h, Math.max(nextTop, top + 1)));
    // Items above the band's start (under an overlapping bar) are moved down to its first row.
    const b = sectionFor(sec, top, Math.max(bottom, ...sec.items.map((it) => it.y + it.h)), snap.width, ctx, i === 0);
    prevBottom = Math.max(prevBottom, sec.y + sec.h);
    if (b) blocks.push(b);
  });
  const root = page(...blocks);
  root.props = { ...root.props, ...(snap.title ? { seoTitle: snap.title.slice(0, 120) } : {}), ...(snap.description ? { seoDescription: snap.description.slice(0, 300) } : {}) };
  return root;
}

/** The whole site: theme from every page, then each page's blocks. */
export function convertSite(snaps: PageSnap[]): ImportedSite {
  const names = pageNames(snaps);
  const host = (() => {
    try {
      return new URL(snaps[0].url).hostname.replace(/^www\./, "");
    } catch {
      return "Imported site";
    }
  })();
  const name = names.siteName || host;
  const theme = themeFrom(snaps, name);

  // Addresses first, so links between pages can point at the new ones.
  const routes = new Map<string, string>();
  const usedRoutes = new Set<string>();
  const list: { snap: PageSnap; route: string; i: number }[] = [];
  snaps.forEach((snap, i) => {
    let route = i === 0 ? "/" : routeFor(snap.url);
    if (route === "/" && i > 0) return; // the home page again under another address
    if (RESERVED.test(route)) route = `/page${route}`;
    if ((route.match(/\//g) ?? []).length > 4) route = `/${route.split("/").filter(Boolean).slice(-3).join("-")}`;
    let r = route;
    for (let n = 2; usedRoutes.has(r); n++) r = `${route}-${n}`;
    usedRoutes.add(r);
    routes.set(pageKey(snap.url), r);
    list.push({ snap, route: r, i });
  });

  const ctx: Ctx = { theme, routes, files: new Set(), logoFound: false };
  const pages = list.map(({ snap, route, i }) => {
    ctx.logoFound = false;
    return { name: names.name(i, route), route, root: pageFor(snap, ctx), source: snap.url };
  });

  const forms = snaps.reduce((n, s) => n + s.forms, 0);
  const notes: string[] = [];
  if (forms) notes.push(`${forms === 1 ? "A form was" : `${forms} forms were`} found. Forms aren't copied: add a Form block where you need one.`);
  return {
    name,
    theme,
    pages,
    files: [...ctx.files],
    siteTitle: names.siteName || snaps[0]?.title || "",
    description: snaps[0]?.description ?? "",
    favicon: snaps[0]?.favicon,
    notes,
  };
}
