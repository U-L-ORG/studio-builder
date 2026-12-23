import type { Block } from "./schema";
import { colorVar } from "./theme";

/**
 * Hover and press effects: how a block looks under the pointer (and with keyboard focus), and when pressed.
 * Plain CSS, the same in Preview and the exported site; kept in props.hover.
 */
export type Hover = {
  /** Theme/swatch reference or colour. */
  bg?: string;
  fg?: string;
  border?: string;
  shadow?: "sm" | "md" | "lg";
  /** Moves up by this many px. */
  lift?: number;
  /** Grows to this percentage (100 = same size). */
  scale?: number;
  /** Shrinks a little while pressed (also on touch screens). */
  press?: boolean;
  /** Length of the change. */
  ms: number;
};

export const HOVER_DEFAULT_MS = 200;
export const HOVER_SHADOWS = { sm: "0 2px 6px rgb(0 0 0 / 0.14)", md: "0 10px 28px rgb(0 0 0 / 0.18)", lg: "0 20px 48px rgb(0 0 0 / 0.24)" } as const;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : undefined);
const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Blocks that can have one (their look is one element the effect can change). */
export const HOVER_TYPES = new Set(["button", "image", "card", "stack", "grid", "section", "heading", "text", "logo", "video", "embed", "chart", "tabs", "accordion", "carousel", "contactButton", "booking", "dropdown", "mobileMenu"]);

/** The block's hover effect, or null when nothing is set. */
export function hoverOf(b: Block): Hover | null {
  if (!HOVER_TYPES.has(b.type)) return null;
  const h = b.props.hover;
  if (!h || typeof h !== "object") return null;
  const o = h as Record<string, unknown>;
  const shadow = o.shadow === "sm" || o.shadow === "md" || o.shadow === "lg" ? o.shadow : undefined;
  const lift = num(o.lift) ? clamp(num(o.lift)!, -40, 40) : undefined;
  const scale = num(o.scale) && num(o.scale) !== 100 ? clamp(num(o.scale)!, 80, 130) : undefined;
  const out: Hover = { bg: s(o.bg), fg: s(o.fg), border: s(o.border), shadow, lift, scale, press: o.press === true, ms: clamp(num(o.ms) ?? HOVER_DEFAULT_MS, 0, 2000) };
  return out.bg || out.fg || out.border || out.shadow || out.lift || out.scale || out.press ? out : null;
}

const transform = (lift: number | undefined, scale: number | undefined) => {
  const parts = [lift ? `translateY(${-lift}px)` : "", scale ? `scale(${scale / 100})` : ""].filter(Boolean);
  return parts.length ? parts.join(" ") : "";
};

/** Colours in CSS are refs turned into variables; anything that could end a rule is dropped. */
const css = (v: string | undefined) => colorVar(v)?.replace(/[;{}<>]/g, "");

/**
 * The CSS for one block. `sel` is its element; `important` for the editor, where blocks carry inline styles.
 * Hover only on devices that can hover; keyboard focus shows the same look; reduced motion keeps the colours but not the movement.
 */
export function hoverCss(sel: string, h: Hover, important = false): string {
  const imp = important ? " !important" : "";
  const look: string[] = [];
  if (h.bg) look.push(`background-color: ${css(h.bg)}${imp};`);
  if (h.fg) look.push(`color: ${css(h.fg)}${imp};`, `--fg: ${css(h.fg)};`, `--fg2: ${css(h.fg)};`);
  if (h.border) look.push(`border-color: ${css(h.border)}${imp};`);
  if (h.shadow) look.push(`box-shadow: ${HOVER_SHADOWS[h.shadow]}${imp};`);
  const move = transform(h.lift, h.scale);
  if (move) look.push(`transform: ${move}${imp};`);
  const pressed = h.press ? transform(h.lift, (h.scale ?? 100) * 0.97) : "";
  const block = (selector: string, lines: string[]) => `${selector} {\n${lines.map((l) => `  ${l}`).join("\n")}\n}`;
  const rules = [
    block(sel, [`transition: background-color ${h.ms}ms ease, color ${h.ms}ms ease, border-color ${h.ms}ms ease, box-shadow ${h.ms}ms ease, transform ${h.ms}ms cubic-bezier(0.2, 0.7, 0.2, 1)${imp};`]),
  ];
  if (look.length) {
    rules.push(`@media (hover: hover) {\n${block(`${sel}:hover`, look).replace(/^/gm, "  ")}\n}`);
    rules.push(block(`${sel}:focus-visible`, look));
  }
  if (pressed) rules.push(block(`${sel}:active`, [`transform: ${pressed}${imp};`]));
  if (move || pressed) rules.push(`@media (prefers-reduced-motion: reduce) {\n${block(`${sel}:hover, ${sel}:focus-visible, ${sel}:active`, [`transform: none${imp};`]).replace(/^/gm, "  ")}\n}`);
  return rules.join("\n");
}
