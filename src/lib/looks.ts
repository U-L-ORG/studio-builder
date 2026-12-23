import type { CSSProperties } from "react";
import type { LookSwitchProps } from "@/site/LookSwitch";
import { isContainer } from "./blocks";
import { isCellParent, layoutCells, stackZ } from "./cells";
import { mix, pageBg, pageTheme, pageVars } from "./page-color";
import type { Project } from "./project";
import type { Block, Breakpoint, Cell } from "./schema";
import { bandVars, boxStyle, num, str, styleOf, textStyle } from "./styles";
import { colorValue, contrastRatio, luminance, type Look, type SiteTheme, type ThemeColorKey } from "./theme";

/**
 * A site's second look: dark for a light site, light for a dark one. Visitors change it with the switch
 * (the lookSwitch block, or a button in the corner of every page).
 *
 * The site's own look is what the page tree says and stays exactly as it is. The other one is worked out here, as
 * a theme (`otherTheme`) and a copy of the page's tree with a few colours changed (`otherPage`), which the same
 * renderer draws. The export compiles both and writes only the differences (see compileSite).
 */

export type { Look };

const isDark = (hex: string | null | undefined) => (luminance(hex ?? undefined) ?? 1) < 0.18;

/** The look a site is made in. */
export const ownLook = (theme: SiteTheme): Look => (isDark(theme.colors.background) ? "dark" : "light");
export const otherLook = (theme: SiteTheme): Look => (ownLook(theme) === "dark" ? "light" : "dark");

const hasSwitch = (b: Block): boolean => !b.hidden && (b.type === "lookSwitch" || b.children.some(hasSwitch));
/** The corner every page's button is in, if there is one. */
export const cornerButton = (project: Project) => (project.settings.look?.button === "left" || project.settings.look?.button === "right" ? project.settings.look.button : undefined);
/** Visitors can change the look: there is a button in the corner, or a switch on one of these pages. */
export const looksOn = (project: Project, roots: Block[]) => !!cornerButton(project) || roots.some(hasSwitch);

// ---------- Colours ----------

type Hsl = [number, number, number];

function toHsl(hex: string): Hsl {
  const h = hex.trim().slice(1);
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  if (!d) return [0, 0, l];
  const hue = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hue * 60, d / (1 - Math.abs(2 * l - 1)), l];
}

function fromHsl([h, s, l]: Hsl): string {
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round((l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

const known = (hex: string | null | undefined): hex is string => luminance(hex ?? undefined) !== null;
/** How far a colour is from grey, 0 to 1. */
const strength = (hex: string) => {
  const [, s, l] = toHsl(hex);
  return s * (1 - Math.abs(2 * l - 1));
};

/** The colour made lighter (on a dark ground) or darker (on a light one) until it stands out by `min`. */
function standOut(color: string, ground: string, min: number): string {
  if ((contrastRatio(color, ground) ?? 21) >= min) return color;
  const [h, s, l] = toHsl(color);
  const step = isDark(ground) ? 0.02 : -0.02;
  for (let at = l + step; at > 0 && at < 1; at += step) {
    const c = fromHsl([h, s, at]);
    if (contrastRatio(c, ground)! >= min) return c;
  }
  return step > 0 ? "#ffffff" : "#000000";
}

/** The same tint, in a depth that suits a dark page. */
const darkTint = (hex: string) => {
  const [h, s] = toHsl(hex);
  return fromHsl([h, Math.min(s, 0.28), 0.14]);
};

/** The theme of the site's other look: worked out from its own colours, with the ones picked by hand in their place. */
export function otherTheme(theme: SiteTheme): SiteTheme {
  const c = pageTheme(theme).colors;
  const look = otherLook(theme);
  const own = theme.otherColors ?? {};
  const seed = [c.dark, c.text, c.background].filter(known);
  let colors: Record<ThemeColorKey, string>;
  if (look === "dark") {
    const deep = known(c.dark) && luminance(c.dark)! < 0.025;
    const [h, s] = toHsl(seed[0] ?? "#16181d");
    const background = own.background ?? (deep ? c.dark : fromHsl([h, Math.min(s, 0.35), 0.09]));
    const ground = known(background) ? background : "#111111";
    const text = known(c.onDark) && contrastRatio(c.onDark, ground)! >= 9 ? c.onDark : mix("#ffffff", ground, 0.93);
    colors = { ...c, background, surface: mix("#ffffff", ground, 0.075), text, muted: mix(text, ground, 0.7), dark: mix("#000000", ground, 0.42), accent: brand(c.accent, ground, text, 2.2) };
  } else {
    const [h, s] = toHsl(known(c.background) ? c.background : "#111111");
    const background = own.background ?? fromHsl([h, Math.min(s, 0.4), 0.98]);
    const ground = known(background) ? background : "#ffffff";
    const text = fromHsl([h, Math.min(s, 0.3), 0.1]);
    colors = { ...c, background, surface: mix(text, ground, 0.05), text, muted: mix(text, ground, 0.7), accent: brand(c.accent, ground, text, 1.6) };
  }
  colors = { ...colors, ...own };
  // Words on a button, once the button's colour had to change.
  if (!own.onAccent && colors.accent !== c.accent && (contrastRatio(colors.onAccent, colors.accent) ?? 21) < 4.5) colors.onAccent = [c.onAccent, c.dark, c.onDark, "#ffffff", "#000000"].find((v) => (contrastRatio(v, colors.accent) ?? 0) >= 4.5)!;
  return { ...theme, colors, autoText: true, flippedFrom: undefined, look };
}

/** The accent, kept as it is while it shows on the page. A black or white one becomes the text's colour. */
function brand(accent: string, ground: string, text: string, min: number): string {
  if (!known(accent) || contrastRatio(accent, ground)! >= min) return accent;
  return strength(accent) < 0.12 ? text : standOut(accent, ground, min);
}

// ---------- The page ----------

/** What a block sits on, in the site's own look and in the other one (null: a picture, or not known). */
type Ground = { was: string | null; now: string | null; button: string | null; band: Record<string, string> };
type Themes = { was: SiteTheme; now: SiteTheme };

/** Theme backgrounds that have a counterpart in the other look. A box in another one keeps its look, words included. */
const TURNS = new Set(["theme:background", "theme:surface", "theme:dark", "theme:accent"]);
const PICTURES = new Set(["image", "video"]);

/** A pale section or card made for a light page: it turns dark with it. Anything stronger is a colour someone wants to see. */
const pale = (hex: string | undefined, g: Ground, t: Themes) =>
  t.now.look === "dark" && known(hex) && luminance(hex)! > 0.6 && strength(hex) < 0.2 && !isDark(g.was) && g.was !== null;

/** Draw this block and everything in it as in the site's own look. */
function keep(b: Block, g: Ground, t: Themes, on?: Breakpoint[]): Block {
  const inside = (x: Block): Block => ({ ...x, props: { ...x.props, style: { ...styleOf(x), look: t.was } }, children: x.children.map(inside) });
  const out = inside(b);
  const colors = Object.fromEntries(Object.entries(pageVars(t.was)).filter(([k]) => /^--(site-(?!font|radius|base$)|fg|btn)/.test(k)));
  return { ...out, props: { ...out.props, ownLook: { vars: { ...colors, ...g.band, color: "var(--site-text)" }, on } } };
}

/** The part of `a` that `b` covers, 0 to 1. */
const covered = (a: Cell, b: Cell) =>
  (Math.max(0, Math.min(a.col + a.w, b.col + b.w) - Math.max(a.col, b.col)) * Math.max(0, Math.min(a.row + a.h, b.row + b.h) - Math.max(a.row, b.row))) / (a.w * a.h);

/** The picture or box of the same section that `b` lies on, and the devices it does on. */
function under(b: Block, parent: Block): { block: Block; on: Breakpoint[] } | null {
  if (!isCellParent(parent)) return null;
  const z = stackZ(parent);
  const below = parent.children
    .filter((k) => k !== b && !k.hidden && z.get(k.id)! < z.get(b.id)! && ((PICTURES.has(k.type) && !!(str(k.props.src) || styleOf(k).bg)) || (isContainer(k) && !!styleOf(k).bg)))
    .sort((x, y) => z.get(y.id)! - z.get(x.id)!);
  for (const block of below) {
    const on = (["desktop", "tablet", "mobile"] as const).filter((bp) => {
      const at = layoutCells(parent, bp);
      const [mine, its] = [at.get(b.id), at.get(block.id)];
      return !!mine && !!its && covered(mine, its) >= 0.5;
    });
    if (on.includes("desktop")) return { block, on };
  }
  return null;
}

/** The ground inside a box with this background. */
function groundOf(bg: unknown, g: Ground, t: Themes): Ground {
  const was = colorValue(bg, t.was) ?? null;
  const now = colorValue(bg, t.now) ?? null;
  return { ...g, was: known(was) ? was : null, now: known(now) ? now : null, button: (bg === "theme:accent" ? t.now.colors.onAccent : g.button) ?? null };
}

function change(b: Block, parent: Block, g: Ground, t: Themes): Block {
  const s = styleOf(b);
  const holds = isContainer(b) || b.type === "section";
  // Words over a photo: the photo doesn't change, so neither do they.
  if (b.type === "section" && s.bgImage) return keep(b, g, t);
  if (b.type === "divider") {
    const line = colorValue(s.bg, t.now);
    return known(line) && g.now && contrastRatio(line, g.now)! < 1.25 ? withStyle(b, { ...s, bg: standOut(line, g.now, 1.5) }) : b;
  }
  if (PICTURES.has(b.type)) return b;
  let here = g;
  let next = s;
  if (s.bg) {
    const box = colorValue(s.bg, t.was);
    if (holds && !TURNS.has(str(s.bg)) && pale(box, g, t)) {
      next = { ...s, bg: darkTint(box!) };
      here = groundOf(next.bg, g, t);
      here.was = box!;
    } else if (known(box) && !TURNS.has(str(s.bg))) return keep(b, g, t);
    else here = groundOf(s.bg, g, t);
  } else {
    const below = under(b, parent);
    if (below) {
      const bg = styleOf(below.block).bg;
      const box = colorValue(bg, t.was);
      if (PICTURES.has(below.block.type) || (!TURNS.has(str(bg)) && known(box) && !pale(box, g, t))) return keep(b, g, t, below.on);
      here = pale(box, g, t) && !TURNS.has(str(bg)) ? { ...g, was: box!, now: darkTint(box!) } : { ...groundOf(bg, g, t), button: g.button };
    }
  }
  // Colours picked by hand, made readable on what is behind them now. No more than they were before.
  const filled = ["button", "dropdown", "popup", "contactButton"].includes(b.type) && str(b.props.variant, "primary") === "primary";
  const behind = !s.bg && filled ? here.button : here.now;
  const color = colorValue(s.color, t.now);
  if (known(color) && behind) {
    const before = filled ? null : contrastRatio(colorValue(s.color, t.was), here.was ?? undefined);
    const need = Math.min(4.5, before ?? 4.5);
    if (contrastRatio(color, behind)! < need) next = { ...next, color: standOut(color, behind, need) };
  }
  let out = next === s ? b : withStyle(b, next);
  if (b.type === "logo" && g.was && here.now && isDark(here.was) !== isDark(here.now)) out = { ...out, props: { ...out.props, version: isDark(here.now) ? "dark" : "light" } };
  if (!b.children.length) return out;
  const inner = holds ? { ...here, band: { ...here.band, ...bandVars(boxStyle(s, t.was)), ...bandVars(textStyle(s, true)) } } : here;
  return { ...out, children: b.children.map((k) => change(k, b, inner, t)) };
}

const withStyle = (b: Block, style: Record<string, unknown>): Block => ({ ...b, props: { ...b.props, surface: undefined, style } });

/** A page in the site's other look: the tree and the theme to draw it with. */
export function otherPage(root: Block, theme: SiteTheme): { root: Block; theme: SiteTheme } {
  const was = pageTheme(theme, root);
  const site = otherTheme(theme);
  const bg = pageBg(root);
  const own = colorValue(bg, theme);
  const start: Ground = { was: "#ffffff", now: null, button: null, band: {} };
  const props = bg && !TURNS.has(bg) && known(own) ? { ...root.props, bg: pale(own, start, { was, now: site }) ? darkTint(own) : own } : root.props;
  const now = pageTheme(site, { ...root, props });
  const g: Ground = { was: known(was.colors.background) ? was.colors.background : null, now: known(now.colors.background) ? now.colors.background : null, button: now.colors.accent, band: bandVars(pageVars(was)) };
  const next = { ...root, props };
  return { root: { ...next, children: root.children.map((b) => change(b, root, g, { was, now })) }, theme: now };
}

// ---------- The switch ----------

const WORDS = {
  en: { label: "Dark look", toDark: "Dark mode", toLight: "Light mode" },
  sr: { label: "Tamni izgled", toDark: "Tamni režim", toLight: "Svetli režim" },
  "sr-Cyrl": { label: "Тамни изглед", toDark: "Тамни режим", toLight: "Светли режим" },
};

type Settings = Pick<LookSwitchProps, "kind" | "words" | "own" | "float">;
const words = (language: string) => (language === "sr" || language === "sr-Cyrl" ? WORDS[language] : WORDS.en);

export function switchSettings(b: Block, project: Project): Settings {
  const kind = str(b.props.kind);
  return { kind: kind === "switch" || kind === "words" ? kind : "icon", words: words(project.settings.language), own: ownLook(project.theme) };
}

export const cornerSettings = (project: Project): Settings => ({ kind: "icon", words: words(project.settings.language), own: ownLook(project.theme), float: cornerButton(project) });

export function switchStyle(b: Block, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  return { "--ls": `${num(b.props.size, 22)}px`, ...boxStyle(s, theme), ...textStyle(s, false) } as CSSProperties;
}

/** Kept in the visitor's browser under this name; the script below reads it before anything is drawn. */
const KEY = "site-look";

/** Sets the look before the first paint: the visitor's choice, else their device's (if the site says so), else the site's own. */
export function lookScript(project: Project): string {
  const own = ownLook(project.theme);
  const device = project.settings.look?.start === "device" ? `matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"` : JSON.stringify(own);
  return `(function(){var l;try{l=localStorage.getItem("${KEY}")}catch(e){}if(l!=="dark"&&l!=="light")l=${device};document.documentElement.dataset.look=l})()`;
}

export const LOOK_CSS = `[data-look="light"] {
  color-scheme: light;
}
[data-look="dark"] {
  color-scheme: dark;
}
[data-look-switch] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5em;
  box-sizing: border-box;
  min-width: 44px;
  min-height: 44px;
  margin: 0;
  padding: 0 10px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--fg);
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.95);
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
}
[data-look-switch] svg {
  flex: none;
  width: var(--ls, 22px);
  height: var(--ls, 22px);
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
[data-look-switch="icon"]:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
[data-look-switch] [data-to="light"],
[data-look="dark"] [data-look-switch] [data-to="dark"] {
  display: none;
}
[data-look="dark"] [data-look-switch] [data-to="light"] {
  display: inline;
}
[data-look-switch] [data-track] {
  position: relative;
  flex: none;
  width: calc(var(--ls, 22px) * 2.4);
  height: calc(var(--ls, 22px) * 1.36);
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 22%, transparent);
}
[data-look-switch] [data-knob] {
  position: absolute;
  top: calc(var(--ls, 22px) * 0.14);
  left: calc(var(--ls, 22px) * 0.14);
  display: grid;
  place-items: center;
  width: calc(var(--ls, 22px) * 1.08);
  height: calc(var(--ls, 22px) * 1.08);
  border-radius: 50%;
  background: currentColor;
}
[data-look-switch] [data-knob] svg {
  width: 66%;
  height: 66%;
  stroke: var(--site-background);
  stroke-width: 2.2;
}
[data-look="dark"] [data-look-switch] [data-knob] {
  transform: translateX(calc(var(--ls, 22px) * 1.04));
}
[data-look-switch][data-float] {
  position: fixed;
  z-index: 890;
  bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  width: 48px;
  height: 48px;
  padding: 0;
  border: 1px solid color-mix(in srgb, var(--site-text) 16%, transparent);
  background: var(--site-surface);
  color: var(--site-text);
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.18);
}
[data-look-switch][data-float="left"] {
  left: 20px;
}
[data-look-switch][data-float="right"] {
  right: 20px;
}
/* Above a contact button in the same corner. */
:has(> [data-contact][data-float="left"]) > [data-look-switch][data-float="left"],
:has(> [data-contact][data-float="right"]) > [data-look-switch][data-float="right"] {
  bottom: calc(88px + env(safe-area-inset-bottom, 0px));
}
@media (prefers-reduced-motion: no-preference) {
  [data-look-switch] [data-knob] {
    transition: transform 200ms ease;
  }
}
@media print {
  [data-look-switch] {
    display: none;
  }
}`;
