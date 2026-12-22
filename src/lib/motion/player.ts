import type { Channel, Clip } from "./model";

/**
 * Plays clips on a page with the Web Animations API. The exported site ships the same logic
 * (PLAYER_SOURCE in lib/export/motion.ts): change both together.
 */

/** Paused animations of one clip on its targets, the delays included. */
export function build(clip: Clip, targets: Element[], duration = clip.duration): { a: Animation; channel: Channel }[] {
  return targets.flatMap((el, i) =>
    clip.channels.map((channel) => {
      const a = el.animate(
        channel.frames.map((f) => ({ offset: f.offset, easing: f.easing, [channel.property]: f.value })),
        { duration, delay: clip.delay + i * clip.stagger, fill: "both" },
      );
      a.pause();
      return { a, channel };
    }),
  );
}

export type Stage = { el: Element; targets: Element[]; clip: Clip };

/** Start every clip by its trigger. Returns a function that stops and clears them all. */
export function play(stages: Stage[], scroller: HTMLElement | null, force = false): () => void {
  if (!force && matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const stop: (() => void)[] = [];
  const on = (t: EventTarget, type: string, fn: () => void) => {
    t.addEventListener(type, fn, { passive: true });
    stop.push(() => t.removeEventListener(type, fn));
  };

  for (const { el, targets, clip } of stages) {
    if (!targets.length) continue;

    if (clip.trigger === "scroll") {
      let anims: { a: Animation }[] = [];
      let offset = 0;
      const host = el.parentElement ?? el;
      const middle = (e: Element) => {
        const r = e.getBoundingClientRect();
        return r.top + r.height / 2;
      };
      const update = () => {
        const view = scroller?.getBoundingClientRect() ?? { top: 0, height: innerHeight };
        // 0 when the block's middle enters at the bottom, 1 when it leaves at the top. Measured from the parent, which this clip doesn't move.
        const p = 1 - (host.getBoundingClientRect().top + offset - view.top) / view.height;
        for (const { a } of anims) a.currentTime = Math.min(1, Math.max(0, p)) * 1000;
      };
      const measure = () => {
        for (const { a } of anims) a.cancel();
        offset = middle(el) - host.getBoundingClientRect().top;
        anims = build({ ...clip, delay: 0, stagger: 0 }, [el], 1000);
        update();
      };
      let frame = 0;
      const queue = () => {
        if (!frame)
          frame = requestAnimationFrame(() => {
            frame = 0;
            update();
          });
      };
      measure();
      on(scroller ?? window, "scroll", queue);
      on(window, "resize", measure);
      on(window, "load", measure);
      stop.push(() => {
        cancelAnimationFrame(frame);
        for (const { a } of anims) a.cancel();
      });
      continue;
    }

    if (clip.trigger === "load" || clip.trigger === "inView") {
      const anims = build(clip, targets);
      const settle = () => {
        // Finished where the block belongs: let go, so nothing is left holding a layer.
        for (const { a, channel } of anims) a.onfinish = () => channel.rest && a.cancel();
      };
      settle();
      stop.push(() => {
        for (const { a } of anims) a.cancel();
      });
      const start = () => anims.forEach(({ a }) => a.play());
      if (clip.trigger === "load") {
        start();
        continue;
      }
      const watch = (clip.stagger ? targets[0].parentElement : clip.far ? el.parentElement : el) ?? el;
      const height = scroller?.clientHeight ?? innerHeight;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            start();
            if (clip.once) io.disconnect();
          } else if (!clip.once) {
            for (const { a } of anims) {
              a.pause();
              a.currentTime = 0;
            }
          }
        },
        // A tenth of the block, or less for one taller than the window.
        { root: scroller, threshold: Math.min(0.1, (0.3 * height) / Math.max(1, watch.getBoundingClientRect().height)) },
      );
      io.observe(watch);
      stop.push(() => io.disconnect());
      continue;
    }

    // Hover and click: nothing is held until the first time, so the block rests as designed.
    let anims: { a: Animation; channel: Channel }[] = [];
    const run = (rate: 1 | -1, restart: boolean) => {
      if (!anims.length) {
        if (rate < 0) return;
        anims = build(clip, targets);
        for (const { a, channel } of anims) a.onfinish = () => (a.playbackRate < 0 || (clip.trigger === "click" && channel.rest)) && a.cancel();
      }
      for (const { a } of anims) {
        if (rate < 0 && a.currentTime === null) continue;
        if (restart) a.currentTime = 0;
        a.playbackRate = rate;
        a.play();
      }
    };
    if (clip.trigger === "click") on(el, "click", () => run(1, true));
    else {
      on(el, "pointerenter", () => run(1, false));
      on(el, "pointerleave", () => run(-1, false));
      on(el, "focusin", () => run(1, false));
      on(el, "focusout", () => run(-1, false));
    }
    stop.push(() => anims.forEach(({ a }) => a.cancel()));
  }
  return () => stop.forEach((fn) => fn());
}
