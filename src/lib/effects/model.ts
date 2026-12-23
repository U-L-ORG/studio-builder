import type { CSSProperties } from "react";
import type { Block } from "../schema";
import { isNarrow, sectionFrame } from "../cells";
import { zoomsIn } from "../crop";
import { styleOf } from "../styles";

/**
 * Ready-made effects: pick one and it plays, no timeline. A block has at most one effect per slot, kept in
 * props.fx (the page's own are on the root block). The canvas, Preview and the exported site run the same
 * code (runtime.ts) and the same CSS (css.ts), told what to do by the data-fx attribute written here.
 * Timeline animations (lib/motion) and hover looks (lib/hover) are separate and can be combined with these.
 */

export type Slot = "scroll" | "bg" | "picture" | "pointer" | "loop" | "bar" | "cursor" | "intro";
export const SLOTS: Slot[] = ["scroll", "bg", "picture", "pointer", "loop", "bar", "cursor", "intro"];

/** When an effect moves, which is how the picker sorts the effects for one kind of element. */
export type When = "appear" | "scroll" | "mouse" | "always" | "background" | "page";

export type Effect = {
  id: string;
  slot: Slot;
  name: string;
  when: When;
  hint: string;
  /** What its 0 to 100 slider changes, if it has one. */
  knob?: "Strength" | "Speed" | "Length";
  /** What it goes on, in words for the person ("a section"). */
  on: string;
  fits: (b: Block) => boolean;
  /** Something to tell the person when this block isn't ready for it. */
  needs?: (b: Block) => string | null;
};

const section = (b: Block) => b.type === "section";
const free = (b: Block) => section(b) && b.props.pin !== "top" && b.props.pin !== "bottom" && !isNarrow(sectionFrame(b));
const page = (b: Block) => b.type === "page";
const BOXES = new Set(["card", "stack", "grid", "image", "video", "button", "logo", "chart", "form", "contactForm", "tabs", "accordion", "carousel", "embed", "compare", "dropdown", "mobileMenu"]);
const box = (b: Block) => BOXES.has(b.type);
const thing = (b: Block) => box(b) || b.type === "heading" || b.type === "text";
const picture = (b: Block) => b.type === "image";

const hasPicture = (b: Block) => (styleOf(b).bgImage ? null : "This one moves the section's background picture. Add one in All settings, Style, first.");
const cropped = (b: Block) => (b.props.fit === false ? null : "Looks best with “Auto-fit to block” off (Content tab), so the picture fills its frame.");

export const EFFECTS: Effect[] = [
  // Sections, as the page scrolls
  { id: "pin", slot: "scroll", name: "Build up", when: "scroll", hint: "The section stays in place while its blocks appear one by one", knob: "Length", on: "a section", fits: free, needs: (b) => (b.children.length > 1 ? null : "Add a few blocks to this section, so there is something to bring in.") },
  { id: "zoom", slot: "scroll", name: "Picture fills screen", when: "scroll", hint: "The section stays while its first picture grows to fill the window", knob: "Length", on: "a section", fits: free, needs: (b) => (b.children.some((c) => c.type === "image" || c.type === "video") ? null : "Add a picture or video to this section. The first one grows to fill the window.") },
  { id: "stack", slot: "scroll", name: "Slide over", when: "scroll", hint: "The section stays while the next one slides over it", on: "a section", fits: free },
  { id: "recede", slot: "scroll", name: "Slide over and fade", when: "scroll", hint: "Shrinks back and fades while the next section slides over it", knob: "Strength", on: "a section", fits: free },
  { id: "grow", slot: "scroll", name: "Open up", when: "scroll", hint: "Starts as a rounded card and opens to full width", knob: "Strength", on: "a section", fits: free },
  { id: "leave", slot: "scroll", name: "Fade away", when: "scroll", hint: "The content drifts and fades as the section scrolls off. Good for the first screen", knob: "Strength", on: "a section", fits: free },
  { id: "arrive", slot: "scroll", name: "Rise into view", when: "scroll", hint: "The content rises and fades in as the section comes up", knob: "Strength", on: "a section", fits: free },
  { id: "gather", slot: "scroll", name: "Come together", when: "scroll", hint: "Blocks slide in from both sides and meet in their places", knob: "Strength", on: "a section", fits: free, needs: (b) => (b.children.length ? null : "Add a few blocks to this section, so there is something to bring in.") },
  { id: "depth", slot: "scroll", name: "Layers", when: "scroll", hint: "Each block moves at its own speed, so the section feels deep", knob: "Strength", on: "a section", fits: free, needs: (b) => (b.children.length > 1 ? null : "Add a few blocks to this section. Each one moves at its own speed.") },
  { id: "stand", slot: "scroll", name: "Tip up", when: "scroll", hint: "The content lies back and stands up as it scrolls in", knob: "Strength", on: "a section", fits: free },
  { id: "circle", slot: "scroll", name: "Open from a circle", when: "scroll", hint: "A circle grows until the whole section shows", on: "a section", fits: free },
  { id: "slant", slot: "scroll", name: "Slanted edge", when: "scroll", hint: "Comes in with a slanted top edge that straightens", knob: "Strength", on: "a section", fits: free },
  { id: "reveal", slot: "scroll", name: "Reveal from under", when: "scroll", hint: "The page lifts to uncover it. For the last section, such as a footer", on: "the last section", fits: free },

  // Behind a section
  { id: "parallax", slot: "bg", name: "Parallax", when: "background", hint: "The background picture moves slower than the page", knob: "Strength", on: "a section", fits: section, needs: hasPicture },
  { id: "bgzoom", slot: "bg", name: "Scroll zoom", when: "background", hint: "The background picture grows as the page scrolls", knob: "Strength", on: "a section", fits: section, needs: hasPicture },
  { id: "bgdrift", slot: "bg", name: "Slow zoom", when: "background", hint: "The background picture slowly zooms and drifts by itself", knob: "Speed", on: "a section", fits: section, needs: hasPicture },
  { id: "bgpan", slot: "bg", name: "Slow pan", when: "background", hint: "The background picture slowly moves from side to side", knob: "Speed", on: "a section", fits: section, needs: hasPicture },
  { id: "bgmouse", slot: "bg", name: "Look around", when: "background", hint: "The background picture shifts with the mouse", knob: "Strength", on: "a section", fits: section, needs: hasPicture },
  { id: "aurora", slot: "bg", name: "Aurora", when: "background", hint: "Soft glows in your accent colour drift behind the content", knob: "Strength", on: "a section", fits: section },
  { id: "gradient", slot: "bg", name: "Flowing gradient", when: "background", hint: "A wide gradient in your accent colour slowly flows across", knob: "Speed", on: "a section", fits: section },
  { id: "spotlight", slot: "bg", name: "Spotlight", when: "background", hint: "A soft light follows the mouse", knob: "Strength", on: "a section", fits: section },
  { id: "shapes", slot: "bg", name: "Floating shapes", when: "background", hint: "Rings and dots float slowly behind the content", knob: "Speed", on: "a section", fits: section },
  { id: "lines", slot: "bg", name: "Moving grid", when: "background", hint: "Fine lines glide behind the content", knob: "Speed", on: "a section", fits: section },
  { id: "dust", slot: "bg", name: "Rising dust", when: "background", hint: "Tiny specks rise slowly, like dust in light", knob: "Speed", on: "a section", fits: section },
  { id: "grain", slot: "bg", name: "Film grain", when: "background", hint: "A moving film texture", knob: "Strength", on: "a section", fits: section },
  { id: "waves", slot: "bg", name: "Waves", when: "background", hint: "Soft waves roll along the bottom", knob: "Speed", on: "a section", fits: section },
  { id: "blobs", slot: "bg", name: "Soft blobs", when: "background", hint: "Large rounded shapes turn slowly", knob: "Speed", on: "a section", fits: section },
  { id: "bokeh", slot: "bg", name: "Lights out of focus", when: "background", hint: "Large soft circles drift like city lights at night", knob: "Speed", on: "a section", fits: section },
  { id: "stars", slot: "bg", name: "Twinkling stars", when: "background", hint: "Small stars fade in and out", knob: "Speed", on: "a section", fits: section },
  { id: "snow", slot: "bg", name: "Falling snow", when: "background", hint: "Soft flakes fall slowly", knob: "Speed", on: "a section", fits: section },
  { id: "beams", slot: "bg", name: "Light beams", when: "background", hint: "Slanted beams of light glide across", knob: "Speed", on: "a section", fits: section },
  { id: "sweep", slot: "bg", name: "Light sweep", when: "background", hint: "A wide band of light passes over now and then", knob: "Speed", on: "a section", fits: section },
  { id: "rays", slot: "bg", name: "Sun rays", when: "background", hint: "Rays turn slowly around the middle", knob: "Speed", on: "a section", fits: section },
  { id: "ripples", slot: "bg", name: "Ripples", when: "background", hint: "Rings spread out from the middle", knob: "Speed", on: "a section", fits: section },
  { id: "dots", slot: "bg", name: "Breathing dots", when: "background", hint: "A grid of dots lights up here and there", knob: "Speed", on: "a section", fits: section },

  // Pictures: coming in, scrolling, by themselves and under the mouse
  { id: "drift", slot: "picture", name: "Window", when: "scroll", hint: "The picture moves inside its frame as the page scrolls", knob: "Strength", on: "a picture", fits: picture, needs: cropped },
  { id: "slowzoom", slot: "picture", name: "Living photo", when: "always", hint: "Slowly zooms while it is on screen", knob: "Speed", on: "a picture", fits: picture, needs: cropped },
  { id: "wipe", slot: "picture", name: "Wipe in", when: "appear", hint: "A clean wipe uncovers the picture when it scrolls into view", on: "a picture", fits: picture },
  { id: "unzoom", slot: "picture", name: "Zoom in view", when: "appear", hint: "Opens from the middle and settles from close up", on: "a picture", fits: picture, needs: cropped },
  { id: "hoverzoom", slot: "picture", name: "Hover zoom", when: "mouse", hint: "Zooms inside its frame under the mouse", knob: "Strength", on: "a picture", fits: picture, needs: cropped },
  { id: "tone", slot: "picture", name: "Grey to colour", when: "mouse", hint: "Black and white until the mouse is on it, or it is mid-screen on phones", on: "a picture", fits: picture },
  { id: "wipeside", slot: "picture", name: "Wipe across", when: "appear", hint: "A clean wipe from left to right uncovers the picture", on: "a picture", fits: picture },
  { id: "doors", slot: "picture", name: "Double doors", when: "appear", hint: "Opens from the middle to both sides", on: "a picture", fits: picture },
  { id: "iris", slot: "picture", name: "Iris", when: "appear", hint: "A circle opens until the whole picture shows", on: "a picture", fits: picture },
  { id: "diagonal", slot: "picture", name: "Diagonal wipe", when: "appear", hint: "A slanted edge uncovers the picture", on: "a picture", fits: picture },
  { id: "develop", slot: "picture", name: "Develop", when: "appear", hint: "Pale and blurred at first, then clear, like an old photo", on: "a picture", fits: picture },
  { id: "sidedrift", slot: "picture", name: "Sideways window", when: "scroll", hint: "The picture slides sideways inside its frame as the page scrolls", knob: "Strength", on: "a picture", fits: picture, needs: cropped },
  { id: "scrollzoom", slot: "picture", name: "Zoom on scroll", when: "scroll", hint: "Zooms in inside its frame as the page scrolls", knob: "Strength", on: "a picture", fits: picture, needs: cropped },
  { id: "colour", slot: "picture", name: "Colour on scroll", when: "scroll", hint: "Black and white at first, in full colour by the middle of the window", on: "a picture", fits: picture },
  { id: "slowpan", slot: "picture", name: "Slow pan", when: "always", hint: "Slowly moves from side to side inside its frame", knob: "Speed", on: "a picture", fits: picture, needs: cropped },
  { id: "hoverpan", slot: "picture", name: "Look around", when: "mouse", hint: "The picture shifts inside its frame with the mouse", knob: "Strength", on: "a picture", fits: picture, needs: cropped },
  { id: "hoverout", slot: "picture", name: "Hover zoom out", when: "mouse", hint: "Starts close up and shows more under the mouse", knob: "Strength", on: "a picture", fits: picture, needs: cropped },
  { id: "tint", slot: "picture", name: "Tinted until hover", when: "mouse", hint: "Tinted in your accent colour until the mouse is on it, or it is mid-screen on phones", on: "a picture", fits: picture },

  // Following the mouse
  { id: "tilt", slot: "pointer", name: "3D tilt", when: "mouse", hint: "Leans towards the mouse", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "magnet", slot: "pointer", name: "Magnetic", when: "mouse", hint: "Is pulled towards the mouse", knob: "Strength", on: "a button, card, picture or text", fits: thing },
  { id: "glow", slot: "pointer", name: "Light under the mouse", when: "mouse", hint: "A soft light follows the mouse across it", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "shine", slot: "pointer", name: "Shine", when: "mouse", hint: "A streak of light sweeps across on hover", on: "a card, picture or button", fits: box },
  { id: "holo", slot: "pointer", name: "3D tilt with light", when: "mouse", hint: "Leans towards the mouse while a light moves across", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "edge", slot: "pointer", name: "Lit edge", when: "mouse", hint: "The edge lights up where the mouse is", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "ripple", slot: "pointer", name: "Ripple", when: "mouse", hint: "A circle of light spreads from where the mouse comes in", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "fillup", slot: "pointer", name: "Fill up", when: "mouse", hint: "A lighter layer rises from below on hover", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "jelly", slot: "pointer", name: "Jelly", when: "mouse", hint: "Wobbles like jelly when the mouse comes in", knob: "Strength", on: "a button, card, picture or text", fits: thing },
  { id: "swing", slot: "pointer", name: "Swing", when: "mouse", hint: "Swings like a sign when the mouse comes in", knob: "Strength", on: "a button, card, picture or text", fits: thing },

  // By themselves
  { id: "float", slot: "loop", name: "Float", when: "always", hint: "Gently bobs up and down", knob: "Strength", on: "any block", fits: thing },
  { id: "sway", slot: "loop", name: "Sway", when: "always", hint: "Rocks slowly from side to side", knob: "Strength", on: "any block", fits: thing },
  { id: "pulse", slot: "loop", name: "Pulse", when: "always", hint: "Slowly grows and shrinks", knob: "Strength", on: "any block", fits: thing },
  { id: "spin", slot: "loop", name: "Spin", when: "always", hint: "Turns slowly. Good for a round badge", knob: "Speed", on: "any block", fits: thing },
  { id: "ring", slot: "loop", name: "Running light", when: "always", hint: "A light runs around the edge", knob: "Speed", on: "a card, picture or button", fits: box },
  { id: "halo", slot: "loop", name: "Halo", when: "always", hint: "A glow in your accent colour breathes around it", knob: "Strength", on: "a card, picture or button", fits: box },
  { id: "passing", slot: "loop", name: "Passing light", when: "always", hint: "A streak of light crosses it every few seconds", knob: "Speed", on: "a card, picture or button", fits: box },
  { id: "bounce", slot: "loop", name: "Bounce", when: "always", hint: "Hops now and then", knob: "Strength", on: "any block", fits: thing },
  { id: "orbit", slot: "loop", name: "Drift around", when: "always", hint: "Moves in a small slow circle", knob: "Strength", on: "any block", fits: thing },
  { id: "heartbeat", slot: "loop", name: "Heartbeat", when: "always", hint: "Two quick beats, then a rest", knob: "Strength", on: "any block", fits: thing },
  { id: "turn", slot: "loop", name: "Turn in 3D", when: "always", hint: "Slowly turns left and right in depth", knob: "Strength", on: "any block", fits: thing },
  { id: "nudge", slot: "loop", name: "Little shake", when: "always", hint: "Shakes for a moment every few seconds. Good for one important button", knob: "Strength", on: "any block", fits: thing },

  // The page
  { id: "progress", slot: "bar", name: "Reading bar", when: "page", hint: "A thin line at the top shows how far the visitor has scrolled", on: "the page", fits: page },
  { id: "footbar", slot: "bar", name: "Reading bar below", when: "page", hint: "The same thin line, at the bottom of the window", on: "the page", fits: page },
  { id: "ringcursor", slot: "cursor", name: "Ring cursor", when: "page", hint: "A ring follows the mouse and grows over links. Best kept for showpiece sites", on: "the page", fits: page },
  { id: "dotcursor", slot: "cursor", name: "Soft glow cursor", when: "page", hint: "A soft light follows the mouse over the whole page", on: "the page", fits: page },
  { id: "bigdot", slot: "cursor", name: "Colour-flipping dot", when: "page", hint: "A solid dot follows the mouse and flips the colours under it", on: "the page", fits: page },
  { id: "trail", slot: "cursor", name: "Dot and ring", when: "page", hint: "A small dot with a ring that follows a moment later", on: "the page", fits: page },
  { id: "intro", slot: "intro", name: "Logo intro", when: "page", hint: "Your logo shows briefly when a visitor arrives, once per visit. Use it on the home page", on: "the page", fits: page },
];

/** Backgrounds that move the section's own picture rather than draw something. */
export const MOVES_BG_PICTURE = new Set(["parallax", "bgzoom", "bgdrift", "bgpan", "bgmouse"]);

/** Why an effect can't go on this block where it is now, though it fits it; null when it can. */
export function blockedBy(e: Effect, b: Block, root: Block): string | null {
  const last = root.children.filter((c) => !c.hidden).at(-1)?.id === b.id;
  if (e.id === "reveal" && !last) return "Only works on the page's last section.";
  if ((e.id === "stack" || e.id === "recede") && last) return "Needs a section after it, to slide over.";
  return null;
}

export type Active = { effect: Effect; amount: number };
const DEFAULT_AMOUNT = 50;

const byKey = new Map(EFFECTS.map((e) => [`${e.slot}:${e.id}`, e]));

/** The block's effects, one per slot, leaving out any that don't fit it (any more). */
export function effectsOf(b: Block): Active[] {
  const raw = b.props.fx;
  if (!raw || typeof raw !== "object") return [];
  return SLOTS.flatMap((slot) => {
    const v = (raw as Record<string, unknown>)[slot] as { id?: unknown; amount?: unknown } | undefined;
    const effect = v && typeof v === "object" ? byKey.get(`${slot}:${v.id}`) : undefined;
    if (!effect?.fits(b)) return [];
    const amount = typeof v!.amount === "number" && Number.isFinite(v!.amount) ? Math.min(100, Math.max(0, Math.round(v!.amount))) : DEFAULT_AMOUNT;
    return [{ effect, amount }];
  });
}

export const effectIn = (b: Block, slot: Slot): Active | null => effectsOf(b).find((a) => a.effect.slot === slot) ?? null;

/** props.fx with one slot set, or cleared with null. Undefined when nothing is left. */
export function withEffect(b: Block, slot: Slot, value: { id: string; amount?: number } | null): Record<string, unknown> | undefined {
  const next: Record<string, unknown> = { ...(b.props.fx && typeof b.props.fx === "object" ? (b.props.fx as Record<string, unknown>) : {}) };
  if (value) next[slot] = value;
  else delete next[slot];
  return Object.keys(next).length ? next : undefined;
}

// ─── Sections that stay in place ───

/** Steps of a Scroll story block. */
export const storySteps = (b: Block): Record<string, unknown>[] => (Array.isArray(b.props.items) ? b.props.items.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : []);

export type Hold = { kind: "pin" | "zoom" | "story" | "stack" | "recede"; /** How long it stays, in window heights (%). */ length: number };

/**
 * How a section holds still, if it does. A Scroll story makes its section stay for as long as its steps take.
 * `last`: nothing comes after the section, so nothing can slide over it.
 */
export function holdOf(b: Block, last: boolean): Hold | null {
  if (!free(b)) return null;
  const story = b.children.find((c) => c.type === "story" && !c.hidden);
  if (story) return { kind: "story", length: Math.max(1, storySteps(story).length) * 70 };
  const a = effectIn(b, "scroll");
  if (!a) return null;
  const shown = b.children.filter((c) => !c.hidden);
  const id = a.effect.id;
  if (id === "pin") return { kind: "pin", length: Math.round(Math.max(1, Math.min(10, shown.length)) * (15 + a.amount * 0.5)) };
  if (id === "zoom") return shown.some((c) => c.type === "image" || c.type === "video") ? { kind: "zoom", length: Math.round(60 + a.amount * 1.6) } : null;
  if ((id === "stack" || id === "recede") && !last) return { kind: id, length: 100 };
  return null;
}

const shownSections = (root: Block) => root.children.filter((c) => !c.hidden);

/** What a section needs from the page around it. */
export type SectionFx = {
  hold: Hold | null;
  /** It waits under the page until everything above has scrolled off. */
  under: boolean;
  /** It passes over a section that holds still, or covers one that waits underneath, so it needs a fill of its own. */
  covers: boolean;
};

export function sectionFx(root: Block, b: Block): SectionFx {
  const list = shownSections(root);
  const i = list.indexOf(b);
  const slides = (c: Block, at: number) => {
    const h = holdOf(c, at === list.length - 1);
    return h?.kind === "stack" || h?.kind === "recede";
  };
  const isUnder = (c: Block, at: number) => at === list.length - 1 && at > 0 && effectIn(c, "scroll")?.effect.id === "reveal" && !holdOf(c, true);
  const end = list.length - 1;
  return {
    hold: i < 0 ? null : holdOf(b, i === end),
    under: i >= 0 && isUnder(b, i),
    covers: i >= 0 && !isUnder(b, i) && (list.slice(0, i).some(slides) || (i < end && isUnder(list[end], end))),
  };
}

/** Whether some section slides over another, so the page's end must be cut where its last section ends. */
export const pageClips = (root: Block) => shownSections(root).some((b) => ["stack", "recede"].includes(sectionFx(root, b).hold?.kind ?? ""));

/** Extra style on the section's own box. Goes before its pin style, which sets its own position. */
export function sectionFxStyle(b: Block, fx: SectionFx, hasFill: boolean): CSSProperties {
  const out: Record<string, unknown> = {};
  if (fx.hold) out["--fx-len"] = fx.hold.length;
  if (fx.hold || effectIn(b, "bg") || fx.covers || zoomedBg(b)) out.position = "relative";
  if (fx.covers) {
    out.zIndex = 1;
    if (!hasFill) out.background = "var(--site-background)";
    // The page's gap between sections, filled so what is behind doesn't show through it.
    out.boxShadow = "0 -8px 0 var(--site-background), 0 8px 0 var(--site-background)";
  }
  return out as CSSProperties;
}

// ─── A section's background layer ───

export type Layer = { className: string; style: Record<string, string | number> };

/** The background picture is zoomed in on some screen size: it is then drawn on a larger box inside "fx-pic". */
export const zoomedBg = (b: Block) => b.type === "section" && !!styleOf(b).bgImage && zoomsIn(b);

/**
 * The boxes behind a section's blocks, or null when a plain CSS background does. "fx-pic" is the section's
 * background picture; whoever draws it gives it the picture's style. A section that holds still keeps its
 * picture in a layer too, so it isn't stretched over the height it scrolls through.
 */
export function bgLayers(b: Block, held: boolean): Layer[] | null {
  const a = effectIn(b, "bg");
  const picture = !!styleOf(b).bgImage;
  if (!a && !(picture && (held || zoomedBg(b)))) return null;
  const out: Layer[] = [];
  if (picture) out.push({ className: "fx-pic", style: zoomedBg(b) ? { overflow: "clip" } : {} });
  if (a && !MOVES_BG_PICTURE.has(a.effect.id)) out.push({ className: `fx-deco fx-${a.effect.id}`, style: { "--fx-a": a.amount / 100, "--fx-s": speed(a.amount) } });
  return out;
}

/** A 0 to 100 speed as a factor on an animation's length: 50 is as designed, 100 three times as fast. */
export const speed = (amount: number) => Math.round(3 ** ((50 - amount) / 50) * 100) / 100;

/** The data-fx attribute the runtime reads: "slot:id:amount" per effect. */
export function fxAttr(b: Block, hold?: Hold | null): string {
  return effectsOf(b)
    .filter((a) => a.effect.slot !== "intro" && !(hold?.kind === "story" && a.effect.slot === "scroll"))
    .map((a) => `${a.effect.slot}:${a.effect.id}:${a.amount}`)
    .join(" ");
}
