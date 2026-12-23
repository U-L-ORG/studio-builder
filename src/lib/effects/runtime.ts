/**
 * Runs the ready-made effects on a page: finds every element with data-fx ("slot:id:amount", see model.ts)
 * and moves it. Preview, the canvas and the exported site all run this file: the export ships a copy of its
 * text (export/effects-source.ts), so after a change here run `npm run sync:effects`. Keep it free of imports.
 *
 * Only transform, translate, scale, opacity and clip-path change while scrolling, once per frame, and only for
 * what is on screen, so it stays smooth on phones and slower computers.
 */

export type FxOptions = {
  /** The element that scrolls; the window when left out. */
  scroller?: HTMLElement | null;
  /** Play even though this computer asks for reduced motion (the builder's "Play anyway"). */
  force?: boolean;
  /** Blocks may still be added after the start (pages that load a row). */
  watch?: boolean;
};

type Fx = { slot: string; id: string; amount: number };
type View = { top: number; left: number; width: number; height: number };
/** One moving part: `at` reads how far along it is, `set` shows it there (0 to 1). */
type Scrub = { el: HTMLElement; at: (r: DOMRect, v: View) => number; set: (p: number) => void; clear: () => void };

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const ease = (p: number) => 1 - (1 - p) ** 3;
/** What is left to go while a section comes in; it slows down only a little at the end, so there is time to see it. */
const left = (p: number) => (1 - p) ** 1.5;

export function parseFx(value: string | null | undefined): Fx[] {
  return (value ?? "")
    .split(" ")
    .map((x) => x.split(":"))
    .filter((x) => x.length === 3)
    .map(([slot, id, amount]) => ({ slot, id, amount: Number(amount) }));
}

/** Screen pixels per CSS pixel of an element (the canvas is drawn zoomed). */
const zoomOf = (el: HTMLElement) => (el.offsetWidth ? el.getBoundingClientRect().width / el.offsetWidth || 1 : 1);
const gridOf = (el: HTMLElement) => el.querySelector<HTMLElement>(":scope > [data-fx-grid]");
/** The blocks on a section's squares (not the canvas's guide squares). */
const blocksOf = (el: HTMLElement) => [...(gridOf(el)?.children ?? [])].filter((c): c is HTMLElement => c instanceof HTMLElement && !c.classList.contains("sb-cell"));
/** The element people see: a button inside its wrapper, else the block itself. */
const bodyOf = (el: HTMLElement) => {
  const first = el.firstElementChild;
  return first instanceof HTMLElement && /^(A|BUTTON)$/.test(first.tagName) && !first.querySelector("img") ? first : el;
};

/** Through the window: 0 as the top comes in at the bottom, 1 as the bottom leaves at the top. */
const passing = (r: DOMRect, v: View) => clamp((v.top + v.height - r.top) / (v.height + r.height));

/** Copies the corner rounding of what is seen, so light and frames follow it. */
function round(el: HTMLElement) {
  for (const x of [el, el.firstElementChild, el.querySelector("img, video")]) {
    const r = x ? getComputedStyle(x).borderTopLeftRadius : "";
    if (r && r !== "0px") return el.style.setProperty("--fx-r", r);
  }
}

/** Effects that follow the scrollbar. Null when the element has nothing to move. */
export function scrub(el: HTMLElement, fx: Fx): Scrub | null {
  const k = fx.amount / 100;
  const s = el.style;

  if (fx.slot === "bg" && (fx.id === "parallax" || fx.id === "bgzoom")) {
    const pic = el.querySelector<HTMLElement>(":scope > .fx-bg > .fx-pic");
    if (!pic) return null;
    const room = 0.12 + k * 0.36;
    return {
      el,
      at: passing,
      // Drawn larger than the section by `room`, so it never shows an edge while it moves.
      set: (p) => void (pic.style.transform = fx.id === "parallax" ? `translate3d(0, ${((p - 0.5) * room * 100).toFixed(2)}%, 0) scale(${1 + room})` : `scale(${(1 + p * (0.1 + k * 0.5)).toFixed(4)})`),
      clear: () => void (pic.style.transform = ""),
    };
  }

  if (fx.slot === "picture" && fx.id === "drift") {
    const img = el.querySelector("img");
    const frame = img?.parentElement;
    if (!img || !frame) return null;
    round(frame);
    frame.setAttribute("data-fx-frame", "");
    const room = 0.12 + k * 0.36;
    return {
      el,
      at: passing,
      set: (p) => void (img.style.transform = `translate3d(0, ${((p - 0.5) * room * 100).toFixed(2)}%, 0) scale(${1 + room})`),
      clear: () => {
        img.style.transform = "";
        frame.removeAttribute("data-fx-frame");
      },
    };
  }

  if (fx.slot === "picture" && (fx.id === "sidedrift" || fx.id === "scrollzoom" || fx.id === "colour")) {
    const img = el.querySelector("img");
    const frame = img?.parentElement;
    if (!img || !frame) return null;
    if (fx.id === "colour")
      return {
        el,
        // In full colour once its middle is halfway up the window.
        at: (r, v) => clamp((v.top + v.height - (r.top + r.height / 2)) / (v.height / 2)),
        set: (p) => void (img.style.filter = p < 1 ? `grayscale(${(1 - p).toFixed(3)})` : ""),
        clear: () => void (img.style.filter = ""),
      };
    round(frame);
    frame.setAttribute("data-fx-frame", "");
    const room = 0.12 + k * 0.36;
    return {
      el,
      at: passing,
      set: (p) => void (img.style.transform = fx.id === "sidedrift" ? `translate3d(${((p - 0.5) * room * 100).toFixed(2)}%, 0, 0) scale(${1 + room})` : `scale(${(1 + p * (0.1 + k * 0.5)).toFixed(4)})`),
      clear: () => {
        img.style.transform = "";
        frame.removeAttribute("data-fx-frame");
      },
    };
  }

  if (fx.slot !== "scroll") return null;
  /** Coming in: 0 as the top enters at the bottom, 1 once `part` of it (or of the window, when it is taller) shows. */
  const coming = (part: number) => (r: DOMRect, v: View) => clamp((v.top + v.height - r.top) / Math.max(1, Math.min(v.height, r.height) * part));

  if (fx.id === "circle" || fx.id === "slant") {
    return {
      el,
      at: coming(0.85),
      set: (p) => {
        const q = left(p);
        s.clipPath = q <= 0.001 ? "" : fx.id === "circle" ? `circle(${(6 + p * 94).toFixed(2)}% at 50% ${(30 + p * 20).toFixed(1)}%)` : `polygon(0 ${(q * (8 + k * 30)).toFixed(2)}%, 100% 0, 100% 100%, 0 100%)`;
      },
      clear: () => void (s.clipPath = ""),
    };
  }

  if (fx.id === "grow") {
    return {
      el,
      // Fully open once its top reaches the upper third of the window.
      at: (r, v) => clamp((v.top + v.height - r.top) / (v.height * 0.7)),
      set: (p) => {
        const q = 1 - ease(p);
        s.clipPath = q > 0.001 ? `inset(${(q * 4).toFixed(2)}% ${(q * (5 + k * 20)).toFixed(2)}% round ${(q * 48).toFixed(1)}px)` : "";
      },
      clear: () => void (s.clipPath = ""),
    };
  }

  const grid = gridOf(el);
  if (!grid) return null;

  if (fx.id === "arrive" || fx.id === "stand") {
    return {
      el,
      at: coming(0.75),
      set: (p) => {
        const q = left(p);
        const on = q > 0.001;
        grid.style.opacity = on ? String((1 - q * 0.9).toFixed(3)) : "";
        grid.style.transform = !on ? "" : fx.id === "arrive" ? `translate3d(0, ${(q * (40 + k * 160)).toFixed(1)}px, 0)` : `perspective(1200px) rotateX(${(q * (12 + k * 50)).toFixed(2)}deg) scale(${(1 - q * 0.12).toFixed(4)})`;
        grid.style.transformOrigin = on && fx.id === "stand" ? "50% 100%" : "";
      },
      clear: () => {
        grid.style.opacity = "";
        grid.style.transform = "";
        grid.style.transformOrigin = "";
      },
    };
  }

  if (fx.id === "gather" || fx.id === "depth") {
    const list = blocksOf(el);
    const g = grid.getBoundingClientRect();
    // Left of the middle comes from the left, right of it from the right; what is in the middle takes turns.
    const sides = list.map((b, i) => {
      const r = b.getBoundingClientRect();
      const off = (r.left + r.width / 2 - (g.left + g.width / 2)) / Math.max(1, g.width);
      return Math.abs(off) < 0.05 ? (i % 2 ? 1 : -1) : Math.sign(off);
    });
    const gather = fx.id === "gather";
    return {
      el,
      at: gather ? coming(0.8) : passing,
      set: (p) =>
        list.forEach((b, i) => {
          const q = gather ? left(p) : (0.5 - p) * ((i % 3) - 1 || 0.35);
          b.style.transform = Math.abs(q) < 0.001 ? "" : gather ? `translate3d(${(sides[i] * q * (80 + k * 420)).toFixed(1)}px, 0, 0)` : `translate3d(0, ${(q * (20 + k * 110)).toFixed(1)}px, 0)`;
          if (gather) b.style.opacity = q > 0.001 ? String((1 - q).toFixed(3)) : "";
        }),
      clear: () => {
        for (const b of list) {
          b.style.transform = "";
          b.style.opacity = "";
        }
      },
    };
  }

  /** How far a section that holds still has got: 0 when it settles, 1 when it lets go. */
  const held = (r: DOMRect, v: View) => {
    const g = grid.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(grid).top) * zoomOf(el) || 0;
    return clamp((v.top + top - r.top) / Math.max(1, r.height - g.height));
  };

  if (fx.id === "leave" || fx.id === "recede") {
    const recede = fx.id === "recede";
    return {
      el,
      at: recede ? held : (r, v) => clamp((v.top - r.top) / Math.max(1, Math.min(r.height, v.height))),
      set: (p) => {
        grid.style.opacity = p ? String((1 - p * (recede ? 0.4 + k * 0.6 : 0.6 + k * 0.4)).toFixed(3)) : "";
        grid.style.transform = p ? (recede ? `scale(${(1 - p * (0.03 + k * 0.14)).toFixed(4)})` : `translate3d(0, ${(p * (6 + k * 24)).toFixed(2)}%, 0)`) : "";
      },
      clear: () => {
        grid.style.opacity = "";
        grid.style.transform = "";
      },
    };
  }

  if (fx.id === "pin") {
    // In reading order: top to bottom, then left to right.
    const list = blocksOf(el)
      .map((b) => ({ b, r: b.getBoundingClientRect() }))
      .sort((a, b) => (Math.abs(a.r.top - b.r.top) > 6 ? a.r.top - b.r.top : a.r.left - b.r.left))
      .map((x) => x.b);
    return {
      el,
      at: held,
      // The first is there from the start; the last arrives a little before the section lets go.
      set: (p) => list.forEach((b, i) => b.setAttribute("data-fx-step", i === 0 || p >= (i / list.length) * 0.95 ? "in" : "wait")),
      clear: () => list.forEach((b) => b.removeAttribute("data-fx-step")),
    };
  }

  if (fx.id === "zoom") {
    const all = blocksOf(el);
    const pic = all.find((b) => b.querySelector("img, video, iframe") && !b.querySelector("a, button, p, h1, h2, h3, h4"));
    if (!pic) return null;
    let to = { x: 0, y: 0, scale: 1 };
    let last = 0;
    let seen: View | null = null;
    /** From where the picture is designed to be, to filling the window. */
    const measure = () => {
      pic.style.transform = "";
      const r = pic.getBoundingClientRect();
      const g = grid.getBoundingClientRect();
      const w = seen ?? { left: g.left, width: g.width };
      const z = zoomOf(el);
      to = { x: (w.left + w.width / 2 - (r.left + r.width / 2)) / z, y: (g.top + g.height / 2 - (r.top + r.height / 2)) / z, scale: Math.max(w.width / Math.max(1, r.width), g.height / Math.max(1, r.height)) };
    };
    return {
      el,
      at: (r, v) => {
        seen = v;
        return held(r, v);
      },
      set: (p) => {
        if (p > 0 && last <= 0) measure();
        last = p;
        const q = p < 0.85 ? (1 - Math.cos((p / 0.85) * Math.PI)) / 2 : 1;
        // Over the section's other blocks, under a sticky menu.
        pic.style.zIndex = q ? "19" : "";
        pic.style.transform = q ? `translate3d(${(to.x * q).toFixed(1)}px, ${(to.y * q).toFixed(1)}px, 0) scale(${(1 + (to.scale - 1) * q).toFixed(4)})` : "";
        for (const b of all) if (b !== pic) b.style.opacity = q ? String(clamp(1 - q * 2.5).toFixed(3)) : "";
      },
      clear: () => {
        last = 0;
        pic.style.transform = "";
        pic.style.zIndex = "";
        for (const b of all) if (b !== pic) b.style.opacity = "";
      },
    };
  }
  return null;
}

/** A Scroll story's steps. It follows its section when that holds still, else its own way through the window. */
export function story(el: HTMLElement): Scrub | null {
  const steps = [...el.querySelectorAll<HTMLElement>(".st-step")];
  if (!steps.length) return null;
  const dots = [...el.querySelectorAll<HTMLElement>(".st-dots i")];
  const section = el.closest<HTMLElement>('[data-fx-hold="story"]');
  const grid = section && gridOf(section);
  return {
    el: section ?? el,
    at: (r, v) => {
      if (section && grid) {
        const g = grid.getBoundingClientRect();
        const top = parseFloat(getComputedStyle(grid).top) * zoomOf(section) || 0;
        return clamp((v.top + top - r.top) / Math.max(1, r.height - g.height));
      }
      return clamp((v.top + v.height * 0.75 - r.top) / (v.height * 0.5 + r.height));
    },
    set: (p) => {
      const now = Math.min(steps.length - 1, Math.floor(p * steps.length));
      // Holds a moment on the first and last step.
      el.style.setProperty("--st-p", clamp((p - 0.06) / 0.88).toFixed(4));
      steps.forEach((x, i) => {
        x.toggleAttribute("data-on", i === now);
        x.toggleAttribute("data-past", i < now);
      });
      dots.forEach((x, i) => x.toggleAttribute("data-on", i === now));
    },
    clear: () => {
      el.style.removeProperty("--st-p");
      steps.forEach((x, i) => {
        x.toggleAttribute("data-on", i === 0);
        x.removeAttribute("data-past");
      });
      dots.forEach((x, i) => x.toggleAttribute("data-on", i === 0));
    },
  };
}

/** Headlines that follow the scrollbar. */
const FOLLOWS = '[data-textfx="fill"], [data-textfx="sharpen"]';

/** A headline whose words light up (or sharpen) as it scrolls up the window. */
export function fill(el: HTMLElement): Scrub {
  const units = [...el.querySelectorAll<HTMLElement>(".fx-u")];
  return {
    el,
    at: (r, v) => clamp((v.top + v.height * 0.88 - r.top) / (v.height * 0.45 + r.height)),
    set: (p) => units.forEach((u, i) => u.toggleAttribute("data-on", p > 0 && i < Math.ceil(p * units.length))),
    clear: () => units.forEach((u) => u.removeAttribute("data-on")),
  };
}

export type Pointer = { move: (x: number, y: number) => void; leave: () => void; clear: () => void };

/** Light on an element, drawn by the CSS for its kind where the mouse is. */
function lit(body: HTMLElement, kind: string, a: number): Pointer {
  round(body);
  body.setAttribute("data-fx-lit", kind);
  body.style.setProperty("--fx-a", String(a));
  const off = () => body.removeAttribute("data-fx-over");
  return {
    move: (x, y) => {
      // A ripple spreads from where the mouse came in, and stays there.
      if (kind !== "ripple" || !body.hasAttribute("data-fx-over")) {
        body.style.setProperty("--fx-x", `${(x * 100).toFixed(1)}%`);
        body.style.setProperty("--fx-y", `${(y * 100).toFixed(1)}%`);
      }
      body.setAttribute("data-fx-over", "");
    },
    leave: off,
    clear: () => (off(), body.removeAttribute("data-fx-lit")),
  };
}

/** Effects that follow the mouse. `move` takes the place on the element, 0 to 1 both ways. */
export function pointer(el: HTMLElement, fx: Fx): Pointer | null {
  const k = fx.amount / 100;
  if (fx.slot === "bg" && fx.id === "spotlight") {
    const light = el.querySelector<HTMLElement>(":scope > .fx-bg > .fx-spotlight");
    if (!light) return null;
    const put = (x: number, y: number) => {
      light.style.setProperty("--fx-x", `${((x - 0.5) * light.offsetWidth).toFixed(0)}px`);
      light.style.setProperty("--fx-y", `${((y - 0.5) * light.offsetHeight).toFixed(0)}px`);
    };
    return { move: put, leave: () => {}, clear: () => put(0.5, 0.5) };
  }
  if (fx.slot === "bg" && fx.id === "bgmouse") {
    const pic = el.querySelector<HTMLElement>(":scope > .fx-bg > .fx-pic");
    if (!pic) return null;
    const room = 0.04 + k * 0.12;
    const put = (x: number, y: number) => void (pic.style.transform = `translate(${((0.5 - x) * room * 100).toFixed(2)}%, ${((0.5 - y) * room * 100).toFixed(2)}%) scale(${1 + room})`);
    pic.style.transition = "transform 0.6s ease-out";
    put(0.5, 0.5);
    return { move: put, leave: () => put(0.5, 0.5), clear: () => ((pic.style.transform = ""), (pic.style.transition = "")) };
  }
  if (fx.slot === "picture" && fx.id === "hoverpan") {
    const img = el.querySelector("img");
    const frame = img?.parentElement;
    if (!img || !frame) return null;
    round(frame);
    frame.setAttribute("data-fx-frame", "look");
    const room = 0.08 + k * 0.24;
    const put = (x: number, y: number) => void (img.style.transform = `translate(${((0.5 - x) * room * 100).toFixed(2)}%, ${((0.5 - y) * room * 100).toFixed(2)}%) scale(${1 + room})`);
    put(0.5, 0.5);
    return { move: put, leave: () => put(0.5, 0.5), clear: () => ((img.style.transform = ""), frame.removeAttribute("data-fx-frame")) };
  }
  if (fx.slot === "picture" && (fx.id === "hoverzoom" || fx.id === "hoverout")) {
    const frame = el.querySelector("img")?.parentElement;
    if (!frame) return null;
    round(frame);
    frame.setAttribute("data-fx-frame", fx.id === "hoverout" ? "out" : "hover");
    frame.style.setProperty("--fx-z", String(1.04 + k * 0.2));
    const off = () => frame.removeAttribute("data-fx-over");
    return { move: () => frame.setAttribute("data-fx-over", ""), leave: off, clear: () => (off(), frame.removeAttribute("data-fx-frame")) };
  }
  if (fx.slot !== "pointer") return null;
  const body = bodyOf(el);
  if (fx.id === "jelly" || fx.id === "swing") {
    // Once each time the mouse comes in; it adds to any other movement of the block.
    let now: Animation | null = null;
    let over = false;
    const a = 0.03 + k * 0.12;
    const d = 2 + k * 10;
    const frames: Keyframe[] = fx.id === "jelly" ? [0, 1, -0.7, 0.45, -0.25, 0].map((v) => ({ scale: `${1 + v * a} ${1 - v * a}` })) : [0, 1, -0.75, 0.45, -0.2, 0].map((v) => ({ rotate: `${v * d}deg` }));
    return {
      move: () => {
        if (over) return;
        over = true;
        if (fx.id === "swing") body.style.transformOrigin = "50% 0";
        now?.cancel();
        now = body.animate(frames, { duration: 800, easing: "ease-in-out" });
      },
      leave: () => void (over = false),
      clear: () => (now?.cancel(), body.style.removeProperty("transform-origin")),
    };
  }
  /** Leaning and light together: the light is its own layer on the same element. */
  const lights = fx.id === "holo" ? "glow" : fx.id;
  const light = ["glow", "shine", "edge", "ripple", "fillup"].includes(lights) ? lit(body, lights, k) : null;
  if (light && fx.id !== "holo") return light;
  const deg = 4 + k * 16;
  const pull = 6 + k * 28;
  return {
    move: (x, y) => {
      light?.move(x, y);
      body.setAttribute("data-fx-lean", "");
      const t = fx.id === "tilt" || fx.id === "holo" ? `perspective(900px) rotateX(${((0.5 - y) * deg).toFixed(2)}deg) rotateY(${((x - 0.5) * deg).toFixed(2)}deg)` : `translate(${((x - 0.5) * pull).toFixed(1)}px, ${((y - 0.5) * pull).toFixed(1)}px)`;
      body.style.setProperty("transform", t, "important");
    },
    leave: () => {
      light?.leave();
      body.setAttribute("data-fx-lean", "back");
      body.style.removeProperty("transform");
    },
    clear: () => {
      light?.clear();
      body.style.removeProperty("transform");
      body.removeAttribute("data-fx-lean");
    },
  };
}
/** Moves that repeat by themselves. They add to any other movement of the block. */
export function loop(el: HTMLElement, fx: Fx): { animations: Animation[]; clear: () => void } | null {
  const k = fx.amount / 100;
  const slow = 3 ** ((50 - fx.amount) / 50);
  if (fx.slot === "loop" && fx.id === "ring") {
    const body = bodyOf(el);
    round(body);
    body.style.setProperty("--fx-s", String(slow));
    body.setAttribute("data-fx-ring", "");
    return { animations: [], clear: () => body.removeAttribute("data-fx-ring") };
  }
  if (fx.slot === "loop" && fx.id === "passing") {
    const body = bodyOf(el);
    round(body);
    body.style.setProperty("--fx-s", String(slow));
    body.setAttribute("data-fx-passing", "");
    return { animations: [], clear: () => body.removeAttribute("data-fx-passing") };
  }
  const go = (target: Element, frames: Keyframe[], duration: number, more: KeyframeAnimationOptions = {}) => target.animate(frames, { duration, iterations: Infinity, direction: "alternate", easing: "ease-in-out", composite: "add", ...more });
  let a: Animation | null = null;
  let framed: HTMLElement | null = null;
  if (fx.slot === "loop") {
    if (fx.id === "float") a = go(el, [{ translate: "0 0" }, { translate: `0 ${-(5 + k * 22)}px` }], 2600);
    if (fx.id === "sway") a = go(el, [{ rotate: `${-(0.6 + k * 4)}deg` }, { rotate: `${0.6 + k * 4}deg` }], 2800);
    if (fx.id === "pulse") a = go(el, [{ scale: "1" }, { scale: String(1.015 + k * 0.09) }], 1700, { composite: "replace" });
    if (fx.id === "spin") a = go(el, [{ rotate: "0deg" }, { rotate: "360deg" }], 14000 * slow, { direction: "normal", easing: "linear" });
  }
  if (fx.slot === "loop" && fx.id === "halo") {
    const body = bodyOf(el);
    const c = getComputedStyle(body).getPropertyValue("--site-accent").trim() || "currentColor";
    const glow = (o: number, size: number) => `0 0 ${size}px color-mix(in srgb, ${c} ${o}%, transparent)`;
    a = go(body, [{ boxShadow: glow(20, 6) }, { boxShadow: glow(80, 18 + k * 50) }], 1800);
  }
  if (fx.slot === "loop") {
    const once = { direction: "normal" as const, easing: "linear" };
    if (fx.id === "bounce") {
      const y = 10 + k * 34;
      a = go(el, [{ translate: "0 0", easing: "ease-out" }, { translate: `0 ${-y}px`, offset: 0.12, easing: "ease-in" }, { translate: "0 0", offset: 0.24, easing: "ease-out" }, { translate: `0 ${-y * 0.35}px`, offset: 0.31, easing: "ease-in" }, { translate: "0 0", offset: 0.38 }, { translate: "0 0" }], 2600, once);
    }
    if (fx.id === "orbit") {
      const d = 5 + k * 20;
      a = go(el, Array.from({ length: 13 }, (_, i) => ({ translate: `${(Math.sin((i / 6) * Math.PI) * d).toFixed(1)}px ${((1 - Math.cos((i / 6) * Math.PI)) * -d).toFixed(1)}px` })), 7000, once);
    }
    if (fx.id === "heartbeat") {
      const up = String(1.03 + k * 0.14);
      a = go(el, [{ scale: "1" }, { scale: up, offset: 0.1 }, { scale: "1", offset: 0.2 }, { scale: up, offset: 0.3 }, { scale: "1", offset: 0.42 }, { scale: "1" }], 1900, { ...once, easing: "ease-in-out", composite: "replace" });
    }
    if (fx.id === "turn") a = go(el, [{ transform: `perspective(900px) rotateY(${-(8 + k * 34)}deg)` }, { transform: `perspective(900px) rotateY(${8 + k * 34}deg)` }], 3200);
    if (fx.id === "nudge") {
      const d = 1.5 + k * 6;
      a = go(el, [...[0, -1, 1, -0.8, 0.8, -0.4, 0].map((v, i) => ({ rotate: `${v * d}deg`, offset: i * 0.03 })), { rotate: "0deg" }], 4200, once);
    }
  }
  const pan: Keyframe[] = [{ transform: "scale(1.2) translateX(-7.5%)" }, { transform: "scale(1.2) translateX(7.5%)" }];
  const grow: Keyframe[] = [{ transform: "scale(1)" }, { transform: "scale(1.16) translate(-1.5%, -1.5%)" }];
  if (fx.slot === "bg" && (fx.id === "bgdrift" || fx.id === "bgpan")) {
    const pic = el.querySelector(":scope > .fx-bg > .fx-pic");
    if (pic) a = go(pic, fx.id === "bgpan" ? pan : grow, 16000 * slow, { composite: "replace" });
  }
  if (fx.slot === "picture" && (fx.id === "slowzoom" || fx.id === "slowpan")) {
    const img = el.querySelector("img");
    const frame = img?.parentElement;
    if (img && frame) {
      round(frame);
      frame.setAttribute("data-fx-frame", "");
      framed = frame;
      a = go(img, fx.id === "slowpan" ? pan : grow, 12000 * slow, { composite: "replace" });
    }
  }
  return a ? { animations: [a], clear: () => (a.cancel(), framed?.removeAttribute("data-fx-frame")) } : null;
}

/** What a picture's frame does as it comes in; `r` is its corner rounding. */
const ENTRANCES: Record<string, (r: string) => Keyframe[]> = {
  wipe: (r) => [{ clipPath: `inset(100% 0 0 0 round ${r})` }, { clipPath: `inset(0 0 0 0 round ${r})` }],
  wipeside: (r) => [{ clipPath: `inset(0 100% 0 0 round ${r})` }, { clipPath: `inset(0 0 0 0 round ${r})` }],
  doors: (r) => [{ clipPath: `inset(0 50% 0 50% round ${r})` }, { clipPath: `inset(0 0 0 0 round ${r})` }],
  unzoom: (r) => [{ clipPath: `inset(28% 34% round ${r})`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { clipPath: `inset(0 0 round ${r})`, opacity: 1 }],
  iris: () => [{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }],
  diagonal: () => [{ clipPath: "polygon(0 0, 0 0, -40% 100%, -40% 100%)" }, { clipPath: "polygon(0 0, 140% 0, 100% 100%, -40% 100%)" }],
  develop: () => [{ filter: "blur(18px) saturate(0) brightness(1.7)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { filter: "blur(0px) saturate(1) brightness(1)", opacity: 1 }],
};

/** A picture's entrance, waiting at its first frame. */
export function entrance(el: HTMLElement, fx: Fx): Animation[] | null {
  const frames = fx.slot === "picture" ? ENTRANCES[fx.id] : undefined;
  if (!frames) return null;
  const img = el.querySelector("img");
  const frame = img?.parentElement;
  if (!img || !frame) return null;
  round(frame);
  const r = getComputedStyle(frame).getPropertyValue("--fx-r") || "0px";
  const t = { duration: 1100, easing: "cubic-bezier(0.7, 0, 0.2, 1)", fill: "both" as const };
  const list = [
    frame.animate(frames(r), fx.id === "develop" ? { ...t, duration: 1800, easing: "ease-out" } : t),
    img.animate([{ transform: "scale(1.35)" }, { transform: "scale(1)" }], { ...t, duration: 1500, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" }),
  ];
  for (const a of list) {
    a.pause();
    // Finished where the picture belongs: let go.
    a.onfinish = () => a.cancel();
  }
  return list;
}

/** Black and white, or tinted: until the mouse is on it. Returns the element that carries it. */
export function muted(el: HTMLElement, fx: Fx): { over: (on: boolean) => void; clear: () => void } | null {
  if (fx.slot !== "picture" || (fx.id !== "tone" && fx.id !== "tint")) return null;
  const img = el.querySelector("img");
  const on = fx.id === "tone" ? img : img?.parentElement;
  if (!on) return null;
  if (fx.id === "tint") round(on);
  on.setAttribute(`data-fx-${fx.id}`, "");
  return { over: (o) => void on.toggleAttribute("data-fx-over", o), clear: () => (on.removeAttribute(`data-fx-${fx.id}`), on.removeAttribute("data-fx-over")) };
}

/** Starts every effect under `root`. Returns a function that stops them and puts everything back. */
export function startEffects(root: HTMLElement, { scroller = null, force = false, watch = false }: FxOptions = {}): () => void {
  if (!force && matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const stop: (() => void)[] = [];
  const on = <E extends Event>(t: EventTarget, type: string, fn: (e: E) => void) => {
    t.addEventListener(type, fn as EventListener, { passive: true });
    stop.push(() => t.removeEventListener(type, fn as EventListener));
  };
  const view = (): View => {
    if (!scroller) return { top: 0, left: 0, width: document.documentElement.clientWidth, height: innerHeight };
    const r = scroller.getBoundingClientRect();
    // In Preview the page is a frame inside the canvas.
    const f = root.getBoundingClientRect();
    return { top: r.top, left: f.left, width: f.width, height: scroller.clientHeight };
  };
  const scrubs = new Map<Element, Scrub[]>();
  const near = new Set<Element>();
  const holds: HTMLElement[] = [];
  const unders: HTMLElement[] = [];

  let frame = 0;
  const update = () => {
    frame = 0;
    const v = view();
    // Read every position first, then write, so the browser lays the page out once.
    const todo: { s: Scrub; p: number }[] = [];
    for (const el of near) {
      const r = el.getBoundingClientRect();
      for (const s of scrubs.get(el) ?? []) todo.push({ s, p: s.at(r, v) });
    }
    const uncover = unders.map((el) => {
      // Only once the section before it is about to lift: a section that opens up or shrinks would show it at its sides.
      const before = el.previousElementSibling?.getBoundingClientRect();
      return !!before && before.bottom - v.top <= v.height + 40 && el.offsetHeight * zoomOf(el) <= v.height + 1;
    });
    for (const { s, p } of todo) s.set(p);
    unders.forEach((el, i) => el.setAttribute("data-fx-under", uncover[i] ? "fits" : ""));
    if (bar) bar(v);
  };
  const queue = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  /** Where sections stop: taller than the window, one holds still once its end has come into view. */
  const measure = () => {
    const v = view();
    for (const el of holds) {
      const grid = gridOf(el);
      if (!grid) continue;
      const h = grid.getBoundingClientRect().height;
      const z = zoomOf(el);
      el.style.setProperty("--fx-top", `${Math.min(0, Math.round((v.height - h) / z))}px`);
      el.style.setProperty("--fx-h", `${Math.round(h / z)}px`);
    }
    queue();
  };

  const seen = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) near.add(e.target);
        else if (near.delete(e.target)) {
          // Just gone: leave it at its end rather than where the last frame caught it.
          const v = view();
          const r = e.target.getBoundingClientRect();
          for (const s of scrubs.get(e.target) ?? []) s.set(s.at(r, v));
        }
        wake.get(e.target)?.(e.isIntersecting);
      }
      queue();
    },
    { root: scroller, rootMargin: "10% 0px" },
  );
  const wake = new Map<Element, (visible: boolean) => void>();
  const whenSeen = (el: Element, fn: (visible: boolean) => void) => {
    const was = wake.get(el);
    wake.set(el, was ? (v) => (was(v), fn(v)) : fn);
    seen.observe(el);
  };
  const addScrub = (s: Scrub | null) => {
    if (!s) return;
    scrubs.set(s.el, [...(scrubs.get(s.el) ?? []), s]);
    seen.observe(s.el);
    stop.push(s.clear);
  };

  let bar: ((v: View) => void) | null = null;
  const started = new WeakSet<Element>();
  const color = () => getComputedStyle(root).getPropertyValue("--site-accent").trim();

  const start = (el: HTMLElement) => {
    if (started.has(el)) return;
    started.add(el);
    if (el.hasAttribute("data-fx-hold")) {
      holds.push(el);
      stop.push(() => (el.style.removeProperty("--fx-top"), el.style.removeProperty("--fx-h")));
      const grid = gridOf(el);
      if (grid) sizes.observe(grid);
    }
    if (el.hasAttribute("data-fx-under")) {
      unders.push(el);
      sizes.observe(el);
      // Reached with the keyboard while still partly covered: go to it.
      on(el, "focusin", () => (scroller ?? document.documentElement).scrollTo({ top: 1e7 }));
      stop.push(() => el.setAttribute("data-fx-under", ""));
    }
    const layer = el.querySelector(":scope > .fx-bg") ?? (el.matches(".mq, .fx-bg") ? el : null);
    if (layer) whenSeen(el, (v) => layer.toggleAttribute("data-fx-off", !v));
    if (el.matches("[data-story]")) addScrub(story(el));
    if (el.matches(FOLLOWS)) addScrub(fill(el));

    for (const fx of parseFx(el.getAttribute("data-fx"))) {
      addScrub(scrub(el, fx));

      const l = loop(el, fx);
      if (l) {
        l.animations.forEach((a) => a.pause());
        whenSeen(el, (v) => l.animations.forEach((a) => (v ? a.play() : a.pause())));
        stop.push(l.clear);
      }

      const enter = entrance(el, fx);
      if (enter) {
        const io = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          enter.forEach((a) => a.play());
        }, { root: scroller, threshold: 0.15 });
        io.observe(el);
        stop.push(() => (io.disconnect(), enter.forEach((a) => a.cancel())));
      }

      const mute = muted(el, fx);
      if (mute) {
        stop.push(mute.clear);
        if (mouse) {
          on(el, "pointerenter", () => mute.over(true));
          on(el, "pointerleave", () => mute.over(false));
        } else {
          const io = new IntersectionObserver(([e]) => mute.over(e.isIntersecting), { root: scroller, rootMargin: "-35% 0px" });
          io.observe(el);
          stop.push(() => io.disconnect());
        }
      }

      const p = mouse ? pointer(el, fx) : null;
      if (p) {
        let raf = 0;
        const at = (e: PointerEvent) => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            raf = 0;
            const r = el.getBoundingClientRect();
            const b = fx.slot === "pointer" ? bodyOf(el).getBoundingClientRect() : r;
            p.move(clamp((e.clientX - b.left) / Math.max(1, b.width)), clamp((e.clientY - b.top) / Math.max(1, b.height)));
          });
        };
        const host = fx.slot === "pointer" ? bodyOf(el) : el;
        on(host, "pointermove", at);
        on(host, "pointerleave", () => (cancelAnimationFrame(raf), (raf = 0), p.leave()));
        stop.push(() => (cancelAnimationFrame(raf), p.clear()));
      }

      if (fx.slot === "bar") {
        const line = document.body.appendChild(document.createElement("div"));
        line.className = "fx-progress";
        line.style.setProperty("--fx-c", color());
        const below = fx.id === "footbar";
        if (below) line.dataset.at = "bottom";
        stop.push(() => line.remove());
        bar = (v) => {
          const s = scroller ?? document.documentElement;
          if (scroller) Object.assign(line.style, { top: `${below ? v.top + v.height - 3 : v.top}px`, bottom: "auto", left: `${v.left}px`, right: "auto", width: `${v.width}px` });
          line.style.transform = `scaleX(${clamp(s.scrollTop / Math.max(1, s.scrollHeight - s.clientHeight)).toFixed(4)})`;
        };
      }

      if (fx.slot === "cursor" && mouse) {
        const c = document.body.appendChild(document.createElement("div"));
        c.className = "fx-cursor";
        c.dataset.kind = fx.id;
        c.style.setProperty("--fx-c", color());
        stop.push(() => c.remove());
        let raf = 0;
        let x = 0;
        let y = 0;
        let tx = 0;
        let ty = 0;
        const follow = () => {
          x += (tx - x) * 0.22;
          y += (ty - y) * 0.22;
          if (fx.id === "trail") {
            c.style.setProperty("--fx-x", `${(tx - x).toFixed(1)}px`);
            c.style.setProperty("--fx-y", `${(ty - y).toFixed(1)}px`);
          }
          c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(follow) : 0;
        };
        const area = scroller ?? document;
        on(area, "pointermove", (e: PointerEvent) => {
          tx = e.clientX;
          ty = e.clientY;
          if (!c.hasAttribute("data-on")) {
            x = tx;
            y = ty;
            c.setAttribute("data-on", "");
          }
          c.toggleAttribute("data-over", !!(e.target as Element | null)?.closest?.("a, button, input, textarea, select, summary, label"));
          if (!raf) raf = requestAnimationFrame(follow);
        });
        on(scroller ?? document.documentElement, "pointerleave", () => c.removeAttribute("data-on"));
        stop.push(() => cancelAnimationFrame(raf));
      }
    }
  };

  const sizes = new ResizeObserver(() => measure());
  const scan = () => {
    for (const el of [root, ...root.querySelectorAll<HTMLElement>("[data-fx], [data-fx-hold], [data-fx-under], [data-story], .mq, " + FOLLOWS)]) start(el);
    measure();
  };
  scan();
  if (watch) {
    const mo = new MutationObserver((list) => list.some((m) => m.addedNodes.length) && scan());
    mo.observe(root, { childList: true, subtree: true });
    stop.push(() => mo.disconnect());
  }
  on(scroller ?? window, "scroll", queue);
  on(window, "resize", measure);
  stop.push(() => {
    cancelAnimationFrame(frame);
    seen.disconnect();
    sizes.disconnect();
  });
  return () => stop.reverse().forEach((fn) => fn());
}
