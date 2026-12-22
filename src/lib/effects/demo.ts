import type { Block } from "../schema";
import { effectIn, type Slot } from "./model";
import { entrance, loop, pointer, scrub, story } from "./runtime";

/**
 * Shows an effect once on the canvas, where nothing scrolls by itself: a scroll effect runs from start to end,
 * a mouse effect follows a pretend mouse, and one that never stops runs for a few seconds. Then everything is
 * put back. It ignores reduced motion: the person asked to see it.
 */
export function demoEffect(b: Block, el: HTMLElement, slot: Slot, done: () => void): () => void {
  const a = effectIn(b, slot);
  // A strip or a story moves by itself, with no effect on it.
  const own = !a && (b.type === "marquee" || b.type === "story");
  if (!a && !own) return () => {};
  const fx = { slot, id: a?.effect.id ?? b.type, amount: a?.amount ?? 50 };
  const undo: (() => void)[] = [];
  let raf = 0;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    undo.reverse().forEach((fn) => fn());
    done();
  };
  let timer: ReturnType<typeof setTimeout>;
  /** Calls `step` with 0 to 1 over `ms`, holds, and finishes. */
  const run = (ms: number, step: (t: number) => void, hold = 500) => {
    const t0 = performance.now();
    step(0);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      step(t);
      if (t < 1) raf = requestAnimationFrame(tick);
      else timer = setTimeout(finish, hold);
    };
    raf = requestAnimationFrame(tick);
  };
  const smooth = (t: number) => (1 - Math.cos(t * Math.PI)) / 2;

  const mq = own ? el.querySelector(".mq") : null;
  if (mq) {
    mq.removeAttribute("data-fx-off");
    undo.push(() => mq.setAttribute("data-fx-off", ""));
    timer = setTimeout(finish, 6000);
    return finish;
  }
  const st = own ? el.querySelector<HTMLElement>("[data-story]") : null;
  const s = st ? story(st) : scrub(el, fx);
  if (s) {
    undo.push(s.clear);
    const cut = fx.id === "zoom";
    if (cut) {
      const was = el.style.overflow;
      el.style.overflow = "clip";
      undo.push(() => (el.style.overflow = was));
    }
    // Backgrounds and pictures go there and back, so they end where they began.
    const back = fx.id === "parallax" || fx.id === "bgzoom" || fx.id === "drift";
    run(back ? 3200 : st ? 5000 : 2600, (t) => s.set(back ? 0.5 + Math.sin(t * Math.PI * 2) / 2 : fx.id === "pin" || st ? t : smooth(t)));
    return finish;
  }

  if (fx.id === "stack" || fx.id === "reveal") {
    // The next section slides over this one; or this one is uncovered by the one above it lifting off.
    const other = (fx.id === "stack" ? el.nextElementSibling : el) as HTMLElement | null;
    if (!other?.matches("[data-block-id]")) return finish(), () => {};
    const dist = Math.min(el.offsetHeight, other.offsetHeight, 700);
    if (fx.id === "stack") {
      other.style.zIndex = "5";
      undo.push(() => ((other.style.zIndex = ""), (other.style.transform = "")));
      if (getComputedStyle(other).backgroundColor === "rgba(0, 0, 0, 0)" && !other.style.background) {
        other.style.background = "var(--site-background)";
        undo.push(() => (other.style.background = ""));
      }
      run(1800, (t) => (other.style.transform = `translateY(${-smooth(t) * dist}px)`));
    } else {
      undo.push(() => ((el.style.clipPath = ""), (el.style.transform = "")));
      run(1800, (t) => {
        const hidden = (1 - smooth(t)) * dist;
        el.style.transform = `translateY(${-hidden}px)`;
        el.style.clipPath = `inset(${hidden}px 0 0 0)`;
      });
    }
    return finish;
  }

  const p = pointer(el, fx);
  if (p) {
    undo.push(p.clear);
    if (fx.id === "shine" || fx.id === "hoverzoom") {
      raf = requestAnimationFrame(() => (raf = requestAnimationFrame(() => p.move(0.5, 0.5))));
      timer = setTimeout(() => (p.leave(), (timer = setTimeout(finish, 800))), 1300);
    } else run(3000, (t) => (t < 0.9 ? p.move(0.5 + Math.sin(t * 7) * 0.42, 0.5 + Math.cos(t * 7) * 0.38) : p.leave()), 600);
    return finish;
  }

  const enter = entrance(el, fx);
  if (enter) {
    enter.forEach((x) => x.play());
    undo.push(() => enter.forEach((x) => x.cancel()));
    timer = setTimeout(finish, 1700);
    return finish;
  }

  if (fx.id === "tone") {
    const img = el.querySelector("img");
    if (!img) return finish(), () => {};
    img.setAttribute("data-fx-tone", "");
    undo.push(() => (img.removeAttribute("data-fx-tone"), img.removeAttribute("data-fx-over")));
    timer = setTimeout(() => (img.setAttribute("data-fx-over", ""), (timer = setTimeout(finish, 1200))), 900);
    return finish;
  }

  const l = loop(el, fx);
  if (l) undo.push(l.clear);
  const layer = el.querySelector(":scope > .fx-bg");
  if (slot === "bg" && layer) {
    layer.removeAttribute("data-fx-off");
    undo.push(() => layer.setAttribute("data-fx-off", ""));
  }
  timer = setTimeout(finish, 6000);
  return finish;
}
