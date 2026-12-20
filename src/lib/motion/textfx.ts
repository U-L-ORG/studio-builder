import type { Block } from "../schema";

/**
 * Text effects on Heading and Text blocks (typewriter, words fading in) and page transitions.
 * Both are plain CSS animations: the text is split into spans once, each with its own delay, so the
 * exported site needs no animation library, and the full text is in the page for search engines and
 * screen readers. Everything is off when the visitor asks for reduced motion.
 */

export type TextFxKind = "typewriter" | "words";
export type TextFx = { kind: TextFxKind; trigger: "load" | "inView"; step: number };

export const TEXT_FX_DEFAULT_STEP: Record<TextFxKind, number> = { typewriter: 35, words: 80 };

/** The block's text effect, or null. Stored in props: textFx, textFxTrigger, textFxStep. */
export function textFxOf(b: Block): TextFx | null {
  if (b.type !== "heading" && b.type !== "text") return null;
  const kind = b.props.textFx;
  if (kind !== "typewriter" && kind !== "words") return null;
  const step = typeof b.props.textFxStep === "number" && b.props.textFxStep > 0 ? Math.min(1000, b.props.textFxStep) : TEXT_FX_DEFAULT_STEP[kind];
  return { kind, trigger: b.props.textFxTrigger === "load" ? "load" : "inView", step };
}

/**
 * A run of text cut into animated units: letters (typewriter) or whole words. Spaces stay plain text, so
 * lines still wrap between words; a word's letters are kept together so it never wraps apart.
 * Each entry is a space (string) or a word (its units).
 */
export function fxPieces(text: string, kind: TextFxKind): (string | string[])[] {
  const out: (string | string[])[] = [];
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) out.push(part);
    else out.push(kind === "words" ? [part] : Array.from(part));
  }
  return out;
}

/** Delay of the n-th unit, in ms. */
export const fxDelay = (fx: TextFx, n: number) => Math.round(n * fx.step);

/**
 * CSS for text effects. Units start hidden only when scripts run (so the text never stays hidden
 * without them), and play once the element has data-in (at once, or when scrolled into view).
 */
export const TEXT_FX_CSS = `@keyframes fx-word {
  from { opacity: 0; transform: translateY(0.35em); filter: blur(4px); }
  to { opacity: 1; transform: none; filter: none; }
}
@keyframes fx-type {
  from { opacity: 0; }
  to { opacity: 1; }
}
.fx-w {
  white-space: nowrap;
}
[data-textfx="words"] .fx-u {
  display: inline-block;
}
@media (prefers-reduced-motion: no-preference) {
  @media (scripting: enabled) {
    [data-textfx]:not([data-in]) .fx-u {
      opacity: 0;
    }
  }
  [data-textfx="words"][data-in] .fx-u {
    animation: fx-word 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  [data-textfx="typewriter"][data-in] .fx-u {
    animation: fx-type 0.08s linear both;
  }
}`;

// ---------- Page transitions ----------

export type PageTransition = "none" | "fade" | "up" | "zoom";
export const PAGE_TRANSITIONS: { id: PageTransition; label: string }[] = [
  { id: "none", label: "None" },
  { id: "fade", label: "Fade" },
  { id: "up", label: "Slide up" },
  { id: "zoom", label: "Zoom" },
];

/** The page's entrance when a visitor arrives on it, or null. Stored in root.props.transition / transitionMs. */
export function pageTransitionOf(root: Block): { kind: Exclude<PageTransition, "none">; ms: number } | null {
  const k = root.props.transition;
  if (k !== "fade" && k !== "up" && k !== "zoom") return null;
  const ms = typeof root.props.transitionMs === "number" ? Math.max(100, Math.min(3000, root.props.transitionMs)) : 450;
  return { kind: k, ms };
}

/** Keyframes for page entrances; the element gets `data-enter` and an animation duration. */
export const PAGE_ENTER_CSS = `@keyframes page-fade {
  from { opacity: 0; }
}
@keyframes page-up {
  from { opacity: 0; transform: translateY(24px); }
}
@keyframes page-zoom {
  from { opacity: 0; transform: scale(0.97); }
}
@media (prefers-reduced-motion: no-preference) {
  [data-enter] {
    animation-duration: 450ms;
    animation-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1);
    animation-fill-mode: both;
  }
  [data-enter="fade"] { animation-name: page-fade; }
  [data-enter="up"] { animation-name: page-up; }
  [data-enter="zoom"] { animation-name: page-zoom; }
}`;
