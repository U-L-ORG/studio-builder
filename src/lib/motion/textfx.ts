import type { Block } from "../schema";

/**
 * Text effects on Heading and Text blocks (typewriter, words or letters coming in, gradient text, text that
 * fills with colour) and page transitions. All but "fill" and "sharpen" are plain CSS animations ("fill" and "sharpen" follow the
 * scrollbar, see lib/effects): the text is split into spans once, each with its own delay, so the
 * exported site needs no animation library, and the full text is in the page for search engines and
 * screen readers. Everything is off when the visitor asks for reduced motion.
 */

export const TEXT_FX = [
  { id: "letters", name: "Letters rise", hint: "Letters slide up into place one by one" },
  { id: "words", name: "Words", hint: "Words fade in one after another" },
  { id: "rise", name: "Out of the line", hint: "Words come up from behind an invisible edge" },
  { id: "side", name: "Words from the side", hint: "Words lean in from the right, one after another" },
  { id: "focus", name: "Come into focus", hint: "Blurred letters sharpen one by one" },
  { id: "flip", name: "Letters flip", hint: "Letters turn over into place" },
  { id: "drop", name: "Letters drop", hint: "Letters fall in from above with a small bounce" },
  { id: "scatter", name: "Scattered letters", hint: "Letters fly in from all around and line up" },
  { id: "stretch", name: "Letters grow", hint: "Letters grow up from the line they stand on" },
  { id: "typewriter", name: "Typewriter", hint: "Typed out letter by letter" },
  { id: "neon", name: "Neon sign", hint: "Letters flicker on and keep a glow in your accent colour" },
  { id: "marker", name: "Highlighter", hint: "A marker in your accent colour runs over the words" },
  { id: "underline", name: "Drawn underline", hint: "A line in your accent colour is drawn under the words" },
  { id: "fill", name: "Fill on scroll", hint: "Pale words fill with colour as the visitor scrolls" },
  { id: "sharpen", name: "Sharpen on scroll", hint: "Blurred words become clear as the visitor scrolls" },
  { id: "gradient", name: "Gradient text", hint: "A gradient in your accent colour glides through the text" },
  { id: "shine", name: "Passing shine", hint: "A streak of light runs through the text now and then" },
  { id: "wave", name: "Wave", hint: "Letters bob up and down in a slow wave" },
] as const satisfies readonly { id: string; name: string; hint: string }[];
export type TextFxKind = (typeof TEXT_FX)[number]["id"];

/** Effects whose words change one by one as the page scrolls (lib/effects/runtime.ts moves them). */
export const followsScroll = (kind: TextFxKind) => kind === "fill" || kind === "sharpen";
/** Effects that never stop. */
export const keepsMoving = (kind: TextFxKind) => kind === "gradient" || kind === "shine" || kind === "wave";
/** Effects that play once, letter by letter or word by word, so they have a start and a speed. */
export const playsOnce = (kind: TextFxKind) => !followsScroll(kind) && !keepsMoving(kind);
/** A colour behind the words: each word takes the space after it along, so the colour has no gaps. */
const drawsBehind = (kind: TextFxKind) => kind === "marker" || kind === "underline";
export const byWord = (kind: TextFxKind) => followsScroll(kind) || drawsBehind(kind) || kind === "words" || kind === "rise" || kind === "side";
/** Whether the text is cut into spans that change one by one. */
export const splits = (kind: TextFxKind) => kind !== "gradient" && kind !== "shine";
/** Effects that change how the text looks once it stands still, so the canvas shows them while editing. */
export const restingLook = (kind: TextFxKind) => kind === "gradient" || drawsBehind(kind);
export type TextFx = { kind: TextFxKind; trigger: "load" | "inView"; step: number };

export const TEXT_FX_DEFAULT_STEP: Record<TextFxKind, number> = {
  typewriter: 35, words: 80, rise: 90, side: 80, letters: 28, focus: 40, flip: 35, drop: 35, scatter: 22, stretch: 30, neon: 45, marker: 140, underline: 140, wave: 90,
  fill: 0, sharpen: 0, gradient: 0, shine: 0,
};

/** The block's text effect, or null. Stored in props: textFx, textFxTrigger, textFxStep. */
export function textFxOf(b: Block): TextFx | null {
  if (b.type !== "heading" && b.type !== "text") return null;
  const kind = TEXT_FX.find((x) => x.id === b.props.textFx)?.id;
  if (!kind) return null;
  const step = playsOnce(kind) && typeof b.props.textFxStep === "number" && b.props.textFxStep > 0 ? Math.min(1000, b.props.textFxStep) : TEXT_FX_DEFAULT_STEP[kind];
  return { kind, trigger: b.props.textFxTrigger === "load" ? "load" : "inView", step };
}

/**
 * A run of text cut into animated units: letters (typewriter) or whole words. Spaces stay plain text, so
 * lines still wrap between words (but see drawsBehind); a word's letters are kept together so it never wraps apart.
 * Each entry is a space (string) or a word (its units).
 */
export function fxPieces(text: string, kind: TextFxKind): (string | string[])[] {
  if (drawsBehind(kind)) return (text.match(/\S+\s*|\s+/g) ?? []).map((w) => (w.trim() ? [w] : w));
  const out: (string | string[])[] = [];
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue;
    if (/^\s+$/.test(part)) out.push(part);
    else out.push(byWord(kind) ? [part] : Array.from(part));
  }
  return out;
}

/** Delay of the n-th unit, in ms. */
export const fxDelay = (fx: TextFx, n: number) => Math.round(n * fx.step);

const OUT = "cubic-bezier(0.2, 0.7, 0.2, 1)";
const BOUNCE = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** What each letter or word does. `block`: it moves, so it needs a box of its own. */
const PLAYS: Partial<Record<TextFxKind, { play: string; frames: string; block?: boolean; shown?: boolean }>> = {
  words: { play: `fx-word 0.6s ${OUT} both`, frames: "from { opacity: 0; transform: translateY(0.35em); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; }", block: true },
  letters: { play: "fx-letter 0.7s cubic-bezier(0.2, 0.9, 0.2, 1) both", frames: "from { opacity: 0; transform: translateY(0.7em) rotate(6deg); } to { opacity: 1; transform: none; }", block: true },
  focus: { play: `fx-focus 0.8s ${OUT} both`, frames: "from { opacity: 0; filter: blur(14px); transform: scale(1.25); } to { opacity: 1; filter: none; transform: none; }", block: true },
  typewriter: { play: "fx-type 0.08s linear both", frames: "from { opacity: 0; } to { opacity: 1; }" },
  // Cut off at the line it stands on, with room for tails and accents.
  rise: { play: `fx-out 0.9s ${OUT} both`, frames: "from { opacity: 1; transform: translateY(110%); clip-path: inset(-20% -20% 110%); } to { opacity: 1; transform: none; clip-path: inset(-20% -20% -25%); }", block: true },
  side: { play: `fx-side 0.7s ${OUT} both`, frames: "from { opacity: 0; transform: translateX(0.9em) skewX(-16deg); } to { opacity: 1; transform: none; }", block: true },
  flip: { play: `fx-flip 0.7s ${OUT} both; transform-origin: 50% 80%`, frames: "from { opacity: 0; transform: perspective(500px) rotateX(-95deg); } to { opacity: 1; transform: none; }", block: true },
  drop: { play: `fx-drop 0.7s ${BOUNCE} both`, frames: "from { opacity: 0; transform: translateY(-0.9em); } 45% { opacity: 1; } to { opacity: 1; transform: none; }", block: true },
  scatter: { play: `fx-scatter 0.9s ${OUT} both`, frames: "from { opacity: 0; transform: translate(var(--fx-dx, 0.8em), var(--fx-dy, -0.9em)) rotate(var(--fx-r, 50deg)); } to { opacity: 1; transform: none; }", block: true },
  stretch: { play: `fx-stretch 0.6s ${OUT} both; transform-origin: 50% 82%`, frames: "from { opacity: 0; transform: scaleY(0); } 30% { opacity: 1; } to { opacity: 1; transform: none; }", block: true },
  neon: { play: "fx-neon 0.9s linear both", frames: "0%, 14%, 30% { opacity: 0; } 8%, 22% { opacity: 0.8; } 44% { opacity: 0.3; } 60%, 100% { opacity: 1; text-shadow: 0 0 0.12em color-mix(in srgb, var(--site-accent) 70%, transparent), 0 0 0.5em var(--site-accent); }" },
  marker: { play: "fx-draw 0.16s linear both", frames: "from { background-size: 0% 100%; } to { background-size: 100% 100%; }", shown: true },
  underline: { play: "fx-draw 0.16s linear both", frames: "", shown: true },
};
const kinds = Object.keys(PLAYS) as TextFxKind[];
const nameOf = (play: string) => play.slice(0, play.indexOf(" "));
const anyOf = (list: TextFxKind[], more = "") => `:is(${list.map((k) => `[data-textfx="${k}"]`).join(", ")})${more}`;
/** Letter by letter or word by word; `on` is the attribute that starts it. */
const playRules = (on: string) => kinds.map((k) => `[data-textfx="${k}"]${on} .fx-u { animation: ${PLAYS[k]!.play}; }`).join("\n  ");
/** The effects that never stop, for elements that also match `on`. */
const alwaysRules = (on = "") => `[data-textfx="shine"]${on} { animation: fx-shine 5s ease-in-out infinite; }
  [data-textfx="wave"]${on} .fx-u { animation: fx-wave 1.3s ease-in-out infinite alternate; }`;

/**
 * CSS for text effects. Units start hidden only when scripts run (so the text never stays hidden
 * without them), and play once the element has data-in (at once, or when scrolled into view).
 */
export const TEXT_FX_CSS = `${kinds
  .filter((k) => PLAYS[k]!.frames)
  .map((k) => `@keyframes ${nameOf(PLAYS[k]!.play)} { ${PLAYS[k]!.frames} }`)
  .join("\n")}
@keyframes fx-shine { from { background-position: 100% 0; } 45%, to { background-position: 0% 0; } }
@keyframes fx-wave { from { transform: translateY(0.06em); } to { transform: translateY(-0.12em); } }
.fx-w {
  white-space: nowrap;
}
${anyOf([...kinds.filter((k) => PLAYS[k]!.block), "wave"])} .fx-u {
  display: inline-block;
}
[data-textfx="scatter"] .fx-u:nth-child(3n + 1) { --fx-dx: -0.9em; --fx-dy: 0.7em; --fx-r: -60deg; }
[data-textfx="scatter"] .fx-u:nth-child(3n + 2) { --fx-dx: 0.2em; --fx-dy: -1.2em; --fx-r: 25deg; }
[data-textfx="scatter"] .fx-u:nth-child(4n) { --fx-dx: 1.1em; --fx-dy: 0.9em; --fx-r: 80deg; }
/* Behind the words: per word when it is drawn, on the whole text when it rests (the builder's canvas). */
[data-textfx="marker"] .fx-u, [data-textfx="marker"][data-fx-off] > span {
  background: linear-gradient(transparent 22%, color-mix(in srgb, var(--site-accent) 38%, transparent) 22% 88%, transparent 88%) 0 0 / 100% 100% no-repeat;
}
[data-textfx="underline"] .fx-u, [data-textfx="underline"][data-fx-off] > span {
  background: linear-gradient(transparent 88%, var(--site-accent) 88% 95%, transparent 95%) 0 0 / 100% 100% no-repeat;
}
${anyOf(["marker", "underline"], "[data-fx-off]")} > span {
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}
/* The text keeps its colour (currentColor); only the streak is different. */
[data-textfx="shine"] {
  background: linear-gradient(105deg, currentColor 46%, color-mix(in srgb, var(--site-accent) 65%, #fff) 50%, currentColor 54%) 100% 0 / 300% 100% !important;
  -webkit-background-clip: text !important;
  background-clip: text !important;
  -webkit-text-fill-color: transparent;
}
@media (prefers-reduced-motion: no-preference) {
  @media (scripting: enabled) {
    ${anyOf(kinds.filter((k) => !PLAYS[k]!.shown), ":not([data-in])")} .fx-u {
      opacity: 0;
    }
    ${anyOf(kinds.filter((k) => PLAYS[k]!.shown), ":not([data-in])")} .fx-u {
      background-size: 0% 100%;
    }
  }
  ${playRules("[data-in]")}
  ${alwaysRules()}
}`;

/**
 * For the builder: a replay asked for with Play, or a thumbnail pointed at, plays even when this computer
 * asks for reduced motion. Visitors with that setting still see the text straight away.
 */
export const FORCED_CSS = `[data-textfx][data-force] .fx-u { opacity: 1; }
[data-textfx="fill"][data-force] .fx-u:not([data-on]) { opacity: 0.18; }
[data-textfx="sharpen"][data-force] .fx-u:not([data-on]) { opacity: 0.4; filter: blur(0.12em); }
${playRules("[data-force]")}
${alwaysRules("[data-force]")}`;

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
