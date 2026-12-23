/**
 * How an effect's thumbnail moves. A scene has three parts: <b> is the picture, card or section, <i> what comes
 * over or beside it, <u> lines of text. `like` borrows another effect's scene from editor.css. Effects that are
 * missing here are drawn in editor.css, and moving backgrounds use their own real CSS.
 */
export type SceneDef = {
  like?: string;
  /** full: the section fills the thumbnail; pair: two blocks side by side; small: a small block in the middle. */
  shape?: "full" | "pair" | "small";
  moves?: { part: "b" | "i" | "u"; frames: Keyframe[]; ms?: number; /** false: starts over instead of going back. */ back?: boolean }[];
};

const zoomed = { backgroundSize: "150% 150%" };
const sideways: Keyframe[] = [{ ...zoomed, backgroundPosition: "0% 50%" }, { ...zoomed, backgroundPosition: "100% 50%" }];
const around: Keyframe[] = ["0% 20%", "100% 40%", "60% 100%", "0% 20%"].map((backgroundPosition) => ({ ...zoomed, backgroundPosition }));
const closer: Keyframe[] = [{ backgroundSize: "100% 100%", backgroundPosition: "50% 50%" }, { backgroundSize: "170% 170%", backgroundPosition: "50% 50%" }];
/** Plays, then rests a moment before it starts over. */
const enter = (from: Keyframe, to: Keyframe) => [{ ...from }, { ...to, offset: 0.6 }, { ...to }];

export const SCENES: Record<string, SceneDef> = {
  // Sections
  arrive: { shape: "full", moves: [{ part: "u", frames: [{ translate: "0 34px", opacity: 0 }, { translate: "0 0", opacity: 0.9 }] }] },
  gather: { shape: "pair", moves: [{ part: "b", frames: [{ translate: "-60px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }] }, { part: "i", frames: [{ translate: "60px 0", opacity: 0 }, { translate: "0 0", opacity: 1 }] }] },
  depth: { shape: "pair", moves: [{ part: "b", frames: [{ translate: "0 16px" }, { translate: "0 -16px" }] }, { part: "i", frames: [{ translate: "0 -7px" }, { translate: "0 7px" }] }] },
  stand: { shape: "small", moves: [{ part: "b", frames: [{ transform: "perspective(160px) rotateX(60deg)", transformOrigin: "50% 100%", opacity: 0.4 }, { transform: "perspective(160px) rotateX(0deg)", transformOrigin: "50% 100%", opacity: 1 }] }] },
  circle: { shape: "full", moves: [{ part: "b", frames: [{ clipPath: "circle(12% at 50% 50%)" }, { clipPath: "circle(90% at 50% 50%)" }] }] },
  slant: { shape: "full", moves: [{ part: "b", frames: [{ clipPath: "polygon(0 75%, 100% 25%, 100% 100%, 0 100%)" }, { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }] }] },
  bgpan: { shape: "full", moves: [{ part: "b", frames: sideways, ms: 2600 }] },
  bgmouse: { shape: "full", moves: [{ part: "b", frames: around, ms: 3200, back: false }] },

  // Pictures
  wipeside: { like: "wipe" },
  doors: { moves: [{ part: "b", frames: enter({ clipPath: "inset(0 50%)" }, { clipPath: "inset(0 0%)" }), back: false }] },
  iris: { moves: [{ part: "b", frames: enter({ clipPath: "circle(0%)" }, { clipPath: "circle(75%)" }), back: false }] },
  diagonal: { moves: [{ part: "b", frames: enter({ clipPath: "polygon(0 0, 0 0, -40% 100%, -40% 100%)" }, { clipPath: "polygon(0 0, 140% 0, 100% 100%, -40% 100%)" }), back: false }] },
  develop: { moves: [{ part: "b", frames: enter({ filter: "blur(8px) saturate(0) brightness(1.7)", opacity: 0.2 }, { filter: "blur(0px) saturate(1) brightness(1)", opacity: 1 }), ms: 2000, back: false }] },
  sidedrift: { moves: [{ part: "b", frames: sideways }] },
  scrollzoom: { moves: [{ part: "b", frames: closer }] },
  colour: { like: "tone" },
  slowpan: { moves: [{ part: "b", frames: sideways, ms: 2800 }] },
  hoverpan: { moves: [{ part: "b", frames: around, ms: 3200, back: false }] },
  hoverout: { moves: [{ part: "b", frames: [...closer].reverse() }] },
  tint: { moves: [{ part: "b", frames: [{ filter: "sepia(1) saturate(4) hue-rotate(190deg)" }, { filter: "none" }] }] },

  // Under the mouse
  holo: { like: "tilt" },
  edge: { shape: "small", moves: [{ part: "b", frames: [{ boxShadow: "inset 6px 0 0 -3px var(--onaccent)" }, { boxShadow: "inset 0 6px 0 -3px var(--onaccent)" }, { boxShadow: "inset -6px 0 0 -3px var(--onaccent)" }], ms: 1800 }] },
  ripple: { shape: "small", moves: [{ part: "i", frames: enter({ clipPath: "circle(0% at 20% 30%)" }, { clipPath: "circle(120% at 20% 30%)" }), back: false }] },
  fillup: { shape: "small", moves: [{ part: "i", frames: [{ clipPath: "inset(100% 0 0)" }, { clipPath: "inset(0 0 0)" }], ms: 900 }] },
  jelly: { shape: "small", moves: [{ part: "b", frames: [0, 1, -0.7, 0.45, -0.25, 0, 0, 0].map((v) => ({ scale: `${1 + v * 0.16} ${1 - v * 0.16}` })), ms: 1500, back: false }] },
  swing: { shape: "small", moves: [{ part: "b", frames: [0, 1, -0.75, 0.45, -0.2, 0, 0].map((v) => ({ rotate: `${v * 12}deg`, transformOrigin: "50% 0" })), ms: 1600, back: false }] },

  // By themselves
  halo: { shape: "small", moves: [{ part: "b", frames: [{ boxShadow: "0 0 3px var(--accent)" }, { boxShadow: "0 0 22px 3px var(--accent)" }], ms: 1100 }] },
  passing: { like: "shine" },
  bounce: { shape: "small", moves: [{ part: "b", frames: [{ translate: "0 0", easing: "ease-out" }, { translate: "0 -14px", offset: 0.2, easing: "ease-in" }, { translate: "0 0", offset: 0.4, easing: "ease-out" }, { translate: "0 -5px", offset: 0.5, easing: "ease-in" }, { translate: "0 0", offset: 0.6 }, { translate: "0 0" }], back: false }] },
  orbit: { shape: "small", moves: [{ part: "b", frames: Array.from({ length: 9 }, (_, i) => ({ translate: `${Math.sin((i / 4) * Math.PI) * 8}px ${-Math.cos((i / 4) * Math.PI) * 8}px` })), ms: 2600, back: false }] },
  heartbeat: { shape: "small", moves: [{ part: "b", frames: [1, 1.14, 1, 1.14, 1, 1, 1].map((v) => ({ scale: String(v) })), ms: 1500, back: false }] },
  turn: { shape: "small", moves: [{ part: "b", frames: [{ transform: "perspective(160px) rotateY(-38deg)" }, { transform: "perspective(160px) rotateY(38deg)" }] }] },
  nudge: { shape: "small", moves: [{ part: "b", frames: [0, -1, 1, -0.8, 0.8, 0, 0, 0, 0, 0, 0].map((v) => ({ rotate: `${v * 6}deg` })), ms: 1700, back: false }] },

  // The page
  footbar: { like: "progress" },
  bigdot: { like: "ringcursor" },
  trail: { like: "ringcursor" },
};
