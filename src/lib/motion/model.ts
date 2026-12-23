import type { z } from "zod";
import type { Block } from "../schema";
import type { Motion as MotionSchema, MOTION_PROPS } from "../schema";

/**
 * A block's animation: a clip (delay + duration) with keyframed properties. Key times run 0–1 within the clip.
 * The timeline, Preview and the exported site all play the channels built here, so they move the same way.
 */

export type Motion = z.infer<typeof MotionSchema>;
export type MotionProp = (typeof MOTION_PROPS)[number];
export type Key = { t: number; v: number };
export type Track = { prop: MotionProp; keys: Key[] };
export type Easing = [number, number, number, number];
export type Trigger = Motion["trigger"];

/** `rest` is the value that leaves a block as designed. */
export const PROPS: Record<MotionProp, { label: string; unit: string; min: number; max: number; step: number; rest: number; from: number }> = {
  opacity: { label: "Opacity", unit: "", min: 0, max: 1, step: 0.05, rest: 1, from: 0 },
  x: { label: "X offset", unit: "px", min: -600, max: 600, step: 1, rest: 0, from: -32 },
  y: { label: "Y offset", unit: "px", min: -600, max: 600, step: 1, rest: 0, from: 24 },
  scale: { label: "Scale", unit: "×", min: 0, max: 4, step: 0.01, rest: 1, from: 0.92 },
  rotate: { label: "Rotate", unit: "°", min: -720, max: 720, step: 1, rest: 0, from: -6 },
  blur: { label: "Blur", unit: "px", min: 0, max: 60, step: 1, rest: 0, from: 10 },
  tiltX: { label: "Tip forward", unit: "°", min: -85, max: 85, step: 1, rest: 0, from: 60 },
  tiltY: { label: "Turn", unit: "°", min: -85, max: 85, step: 1, rest: 0, from: -60 },
  wipeX: { label: "Wipe across", unit: "%", min: -100, max: 100, step: 1, rest: 0, from: 100 },
  wipeY: { label: "Wipe up", unit: "%", min: -100, max: 100, step: 1, rest: 0, from: -100 },
};

export const TRIGGERS: { value: Trigger; label: string }[] = [
  { value: "load", label: "On load" },
  { value: "inView", label: "In view" },
  { value: "hover", label: "Hover" },
  { value: "click", label: "Click" },
  { value: "scroll", label: "Scrolling" },
];
export const triggerLabel = (t: Trigger) => TRIGGERS.find((x) => x.value === t)!.label;

export const EASINGS: { name: string; value: Easing }[] = [
  { name: "Ease out expo", value: [0.16, 1, 0.3, 1] },
  { name: "Ease out", value: [0, 0, 0.2, 1] },
  { name: "Ease in out", value: [0.4, 0, 0.2, 1] },
  { name: "Ease in", value: [0.4, 0, 1, 1] },
  { name: "Overshoot", value: [0.34, 1.56, 0.64, 1] },
  { name: "Linear", value: [0, 0, 1, 1] },
];
export const easingName = (e: Easing) => EASINGS.find((x) => x.value.every((n, i) => n === e[i]))?.name ?? "Custom";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number) => Math.round(v * 1000) / 1000;

/** y of a CSS cubic-bezier at progress x. */
export function bezier([x1, y1, x2, y2]: Easing, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
}

export const sortKeys = (keys: Key[]): Key[] => [...keys].sort((a, b) => a.t - b.t);

/** A property's value at `t` (0–1 in the clip). It holds before its first key and after its last. */
export function valueAt(track: Track, t: number, easing: Easing): number {
  const k = track.keys;
  if (!k.length) return PROPS[track.prop].rest;
  if (t <= k[0].t) return k[0].v;
  for (let i = 1; i < k.length; i++) {
    if (t > k[i].t) continue;
    const span = k[i].t - k[i - 1].t;
    return span <= 0 ? k[i].v : k[i - 1].v + (k[i].v - k[i - 1].v) * bezier(easing, (t - k[i - 1].t) / span);
  }
  return k[k.length - 1].v;
}

export type Frame = { offset: number; value: string; easing: string };
/** One CSS property's keyframes. `rest`: it ends where the block is designed to be, so it can be let go. */
export type Channel = { property: "opacity" | "translate" | "scale" | "rotate" | "filter" | "transform" | "clipPath"; frames: Frame[]; rest: boolean };

const side = (v: number) => `${clamp(v, 0, 100)}%`;

const CHANNELS: { property: Channel["property"]; props: MotionProp[]; css: (v: number[]) => string }[] = [
  { property: "opacity", props: ["opacity"], css: ([o]) => `${clamp(o, 0, 1)}` },
  { property: "translate", props: ["x", "y"], css: ([x, y]) => `${x}px ${y}px` },
  { property: "scale", props: ["scale"], css: ([s]) => `${s}` },
  { property: "rotate", props: ["rotate"], css: ([r]) => `${r}deg` },
  { property: "filter", props: ["blur"], css: ([b]) => `blur(${Math.max(0, b)}px)` },
  { property: "transform", props: ["tiltX", "tiltY"], css: ([x, y]) => `perspective(900px) rotateX(${x}deg) rotateY(${y}deg)` },
  // How much is still hidden: from the right or the bottom, or with a minus from the left or the top.
  { property: "clipPath", props: ["wipeX", "wipeY"], css: ([x, y]) => `inset(${side(-y)} ${side(x)} ${side(y)} ${side(-x)})` },
];

export const cssEasing = (e: Easing) => `cubic-bezier(${[clamp(e[0], 0, 1), e[1], clamp(e[2], 0, 1), e[3]].map(round).join(", ")})`;

export function channels(m: Motion): Channel[] {
  const out: Channel[] = [];
  for (const c of CHANNELS) {
    const tracks = c.props.map((p) => m.tracks.find((t) => t.prop === p && t.keys.length));
    const used = tracks.filter((t): t is Track => !!t);
    if (!used.length) continue;
    const times = used.map((t) => t.keys.map((k) => k.t).join());
    // Two properties share `translate`. With keys at different times, in-between steps keep both curves right.
    const bake = new Set(times).size > 1;
    const at = new Set([0, 1, ...used.flatMap((t) => t.keys.map((k) => k.t))]);
    if (bake) for (let i = 1; i < 24; i++) at.add(i / 24);
    const value = (t: number) => c.css(tracks.map((tr, i) => round(tr ? valueAt(tr, t, m.easing) : PROPS[c.props[i]].rest)));
    const frames = [...at].sort((a, b) => a - b).map((t) => ({ offset: round(t), value: value(t), easing: bake ? "linear" : cssEasing(m.easing) }));
    out.push({ property: c.property, frames, rest: used.every((t) => t.keys[t.keys.length - 1].v === PROPS[t.prop].rest) });
  }
  return out;
}

/** What the player needs to know about one animated block. */
export type Clip = { trigger: Trigger; duration: number; delay: number; stagger: number; once: boolean; far: boolean; channels: Channel[] };

/** Whether "stagger" can apply: the block's children animate one after another instead of the block itself. */
export const canStagger = (b: Block) => b.children.length > 0 || b.type === "collection";

export function clipOf(b: Block): Clip | null {
  const m = b.motion;
  if (!m) return null;
  const list = channels(m);
  if (!list.length) return null;
  const start = (p: MotionProp) => {
    const t = m.tracks.find((x) => x.prop === p);
    return t ? valueAt(t, 0, m.easing) : 0;
  };
  return {
    trigger: m.trigger,
    duration: Math.max(1, m.durationMs),
    delay: m.trigger === "scroll" ? 0 : Math.max(0, m.delayMs),
    stagger: canStagger(b) && m.trigger !== "scroll" ? Math.max(0, m.staggerMs) : 0,
    once: m.once,
    // Starts well off its place, perhaps off the screen, or hidden: watch its parent to know when it's in view.
    far: Math.abs(start("x")) > 60 || start("y") < -60 || Math.abs(start("wipeX")) > 60 || Math.abs(start("wipeY")) > 60,
    channels: list,
  };
}

/** When the block's whole animation ends on the timeline. */
export const clipEnd = (m: Motion) => (m.trigger === "scroll" ? 0 : m.delayMs) + m.durationMs;

// ─── Presets ───

export type MotionPreset = { id: string; name: string; group: "Appear" | "Scroll" | "Hover"; motion: Motion };

const make = (trigger: Trigger, durationMs: number, values: Partial<Record<MotionProp, number[]>>, more: Partial<Motion> = {}): Motion => ({
  trigger,
  durationMs,
  delayMs: 0,
  staggerMs: 0,
  easing: [0.16, 1, 0.3, 1],
  once: true,
  respectReducedMotion: true,
  tracks: Object.entries(values).map(([prop, v]) => ({ prop: prop as MotionProp, keys: v.map((n, i) => ({ t: round(i / (v.length - 1)), v: n })) })),
  ...more,
});

const PRESETS: MotionPreset[] = [
  { id: "fade-up", name: "Fade up", group: "Appear", motion: make("load", 600, { opacity: [0, 1], y: [24, 0] }) },
  { id: "fade-in", name: "Fade in", group: "Appear", motion: make("load", 400, { opacity: [0, 1] }) },
  { id: "slide-left", name: "Slide left", group: "Appear", motion: make("load", 500, { opacity: [0, 1], x: [48, 0] }) },
  { id: "slide-right", name: "Slide right", group: "Appear", motion: make("load", 500, { opacity: [0, 1], x: [-48, 0] }) },
  { id: "scale-in", name: "Scale in", group: "Appear", motion: make("inView", 500, { opacity: [0, 1], scale: [0.9, 1] }) },
  { id: "blur-in", name: "Blur in", group: "Appear", motion: make("inView", 700, { opacity: [0, 1], blur: [12, 0] }) },
  { id: "stagger", name: "Stagger list", group: "Appear", motion: make("inView", 500, { opacity: [0, 1], y: [20, 0] }, { staggerMs: 60 }) },
  { id: "pop", name: "Pop", group: "Appear", motion: make("inView", 450, { opacity: [0, 1], scale: [0.8, 1] }, { easing: [0.34, 1.56, 0.64, 1] }) },
  { id: "curtain-up", name: "Curtain up", group: "Appear", motion: make("inView", 900, { wipeY: [-100, 0] }, { easing: [0.7, 0, 0.2, 1] }) },
  { id: "curtain-side", name: "Curtain across", group: "Appear", motion: make("inView", 900, { wipeX: [100, 0] }, { easing: [0.7, 0, 0.2, 1] }) },
  { id: "flip-up", name: "Flip up", group: "Appear", motion: make("inView", 800, { opacity: [0, 1], tiltX: [70, 0], y: [40, 0] }) },
  { id: "swing-open", name: "Swing open", group: "Appear", motion: make("inView", 800, { opacity: [0, 1], tiltY: [-70, 0] }) },
  { id: "settle", name: "Settle", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], scale: [1.25, 1], blur: [6, 0] }) },
  { id: "drop-in", name: "Drop in", group: "Appear", motion: make("inView", 700, { opacity: [0, 1], y: [-56, 0] }, { easing: [0.34, 1.56, 0.64, 1] }) },
  { id: "roll-in", name: "Roll in", group: "Appear", motion: make("inView", 800, { opacity: [0, 1], x: [-60, 0], rotate: [-24, 0] }) },
  { id: "fly-left", name: "Fly in from the right", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], x: [320, 0] }) },
  { id: "fly-right", name: "Fly in from the left", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], x: [-320, 0] }) },
  { id: "rise-slow", name: "Slow rise", group: "Appear", motion: make("inView", 1400, { opacity: [0, 1], y: [90, 0] }) },
  { id: "bounce-in", name: "Bounce in", group: "Appear", motion: make("inView", 900, { opacity: [0, 1, 1, 1, 1], y: [-120, 0, -30, 0, 0] }, { easing: [0.4, 0, 0.2, 1] }) },
  { id: "spin-in", name: "Spin in", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], rotate: [-180, 0], scale: [0.4, 1] }) },
  { id: "tumble", name: "Tumble in", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], y: [80, 0], rotate: [14, 0], scale: [0.9, 1] }) },
  { id: "zoom-far", name: "Zoom from far", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], scale: [0.3, 1], blur: [8, 0] }) },
  { id: "flip-side", name: "Flip sideways", group: "Appear", motion: make("inView", 900, { opacity: [0, 1], tiltY: [85, 0], scale: [0.9, 1] }) },
  { id: "curtain-down", name: "Curtain down", group: "Appear", motion: make("inView", 900, { wipeY: [100, 0] }, { easing: [0.7, 0, 0.2, 1] }) },
  { id: "rubber", name: "Rubber band", group: "Appear", motion: make("inView", 800, { opacity: [0, 1, 1, 1], scale: [0.6, 1.12, 0.96, 1] }, { easing: [0.4, 0, 0.2, 1] }) },
  { id: "stagger-pop", name: "Pop one by one", group: "Appear", motion: make("inView", 500, { opacity: [0, 1], scale: [0.7, 1] }, { staggerMs: 90, easing: [0.34, 1.56, 0.64, 1] }) },
  { id: "stagger-side", name: "Slide one by one", group: "Appear", motion: make("inView", 700, { opacity: [0, 1], x: [-60, 0] }, { staggerMs: 90 }) },
  { id: "stagger-flip", name: "Flip one by one", group: "Appear", motion: make("inView", 800, { opacity: [0, 1], tiltX: [70, 0], y: [30, 0] }, { staggerMs: 110 }) },
  { id: "parallax", name: "Parallax", group: "Scroll", motion: make("scroll", 1000, { y: [60, -60] }, { easing: [0, 0, 1, 1] }) },
  { id: "zoom-scroll", name: "Zoom on scroll", group: "Scroll", motion: make("scroll", 1000, { scale: [0.85, 1, 1] }, { easing: [0, 0, 1, 1] }) },
  { id: "slide-scroll", name: "Slide across", group: "Scroll", motion: make("scroll", 1000, { x: [140, -140] }, { easing: [0, 0, 1, 1] }) },
  { id: "turn-scroll", name: "Turn on scroll", group: "Scroll", motion: make("scroll", 1000, { rotate: [-25, 25] }, { easing: [0, 0, 1, 1] }) },
  { id: "tip-scroll", name: "Stand up", group: "Scroll", motion: make("scroll", 1000, { tiltX: [42, 0, 0], scale: [0.9, 1, 1] }, { easing: [0, 0, 1, 1] }) },
  { id: "focus-scroll", name: "Into focus", group: "Scroll", motion: make("scroll", 1000, { opacity: [0.2, 1, 1], blur: [12, 0, 0] }, { easing: [0, 0, 1, 1] }) },
  { id: "fade-through", name: "Fade in and out", group: "Scroll", motion: make("scroll", 1000, { opacity: [0, 1, 1, 0] }, { easing: [0, 0, 1, 1] }) },
  { id: "from-left-scroll", name: "Glide in from the left", group: "Scroll", motion: make("scroll", 1000, { opacity: [0, 1, 1], x: [-220, 0, 0] }, { easing: [0, 0, 1, 1] }) },
  { id: "from-right-scroll", name: "Glide in from the right", group: "Scroll", motion: make("scroll", 1000, { opacity: [0, 1, 1], x: [220, 0, 0] }, { easing: [0, 0, 1, 1] }) },
  { id: "float-scroll", name: "Float up faster", group: "Scroll", motion: make("scroll", 1000, { y: [140, -140] }, { easing: [0, 0, 1, 1] }) },
  { id: "shrink-scroll", name: "Shrink away", group: "Scroll", motion: make("scroll", 1000, { opacity: [1, 1, 0], scale: [1, 1, 0.8] }, { easing: [0, 0, 1, 1] }) },
  { id: "spin-scroll", name: "Full turn on scroll", group: "Scroll", motion: make("scroll", 1000, { rotate: [0, 360] }, { easing: [0, 0, 1, 1] }) },
  { id: "wipe-scroll", name: "Uncover on scroll", group: "Scroll", motion: make("scroll", 1000, { wipeX: [100, 0, 0] }, { easing: [0, 0, 1, 1] }) },
  { id: "hover-lift", name: "Hover lift", group: "Hover", motion: make("hover", 200, { y: [0, -6] }, { easing: [0, 0, 0.2, 1] }) },
  { id: "hover-grow", name: "Hover grow", group: "Hover", motion: make("hover", 200, { scale: [1, 1.04] }, { easing: [0, 0, 0.2, 1] }) },
  { id: "wiggle", name: "Wiggle", group: "Hover", motion: make("click", 500, { rotate: [0, -4, 4, -2, 0] }, { easing: [0.4, 0, 0.2, 1] }) },
  { id: "hover-tilt", name: "Hover tilt", group: "Hover", motion: make("hover", 250, { rotate: [0, -3], scale: [1, 1.03] }, { easing: [0, 0, 0.2, 1] }) },
  { id: "hover-side", name: "Hover step aside", group: "Hover", motion: make("hover", 250, { x: [0, 10] }, { easing: [0, 0, 0.2, 1] }) },
  { id: "hover-turn", name: "Hover turn", group: "Hover", motion: make("hover", 350, { tiltY: [0, 18] }, { easing: [0, 0, 0.2, 1] }) },
  { id: "click-jump", name: "Jump on click", group: "Hover", motion: make("click", 500, { y: [0, -22, 0, -7, 0] }, { easing: [0.4, 0, 0.2, 1] }) },
  { id: "click-spin", name: "Spin on click", group: "Hover", motion: make("click", 700, { rotate: [0, 360] }) },
];
export const MOTION_PRESETS: MotionPreset[] = PRESETS.map((p) => ({ ...p, motion: { ...p.motion, preset: p.id } }));
