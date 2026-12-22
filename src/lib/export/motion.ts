import type { Channel, Clip } from "../motion/model";

/**
 * Animations in the exported site. "On load" is plain CSS, so it starts with the first paint.
 * The other triggers use a small client component.
 */

const cssName = (c: Channel) => (c.property === "clipPath" ? "clip-path" : c.property);

/** CSS for an "on load" clip. `count`: how many children take turns when it staggers. */
export function loadCss(name: string, selector: string, clip: Clip, count: number): string {
  const id = (c: Channel) => `${name}-${cssName(c)}`;
  const keyframes = clip.channels.map(
    (c) => `@keyframes ${id(c)} {\n${c.frames.map((f) => `  ${f.offset * 100}% {\n    ${cssName(c)}: ${f.value};\n    animation-timing-function: ${f.easing};\n  }`).join("\n")}\n}`,
  );
  const anims = clip.channels.map((c) => `${id(c)} ${clip.duration}ms ${clip.delay}ms ${c.rest ? "backwards" : "both"}`).join(", ");
  const rules = [`  ${selector} {\n    animation: ${anims};\n  }`];
  if (clip.stagger) for (let i = 1; i < count; i++) rules.push(`  ${selector}:nth-child(${i + 1}) {\n    animation-delay: ${clip.delay + i * clip.stagger}ms;\n  }`);
  return `${keyframes.join("\n\n")}\n\n@media (prefers-reduced-motion: no-preference) {\n${rules.join("\n\n")}\n}`;
}

/** "In view" blocks wait at their first frame, so they don't show and then vanish while the page starts. Without scripts they just show. */
export function waitCss(selector: string, clip: Clip): string {
  const decls = clip.channels.map((c) => `    ${cssName(c)}: ${c.frames[0].value};`).join("\n");
  return `@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {\n  ${selector}:not([data-motion-ready]) {\n${decls}\n  }\n}`;
}

export const PLAYER_SOURCE = `"use client";

import { useEffect } from "react";

type Channel = { property: string; frames: { offset: number; value: string; easing: string }[]; rest: boolean };
type Clip = { trigger: string; duration: number; delay: number; stagger: number; once: boolean; far: boolean; channels: Channel[] };
/** el: the animated block. targets: what moves, its children when they take turns. */
export type MotionItem = { el: string; targets: string; clip: Clip };

function build(clip: Clip, targets: Element[], duration = clip.duration) {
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

function play(items: MotionItem[]): () => void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const stop: (() => void)[] = [];
  const on = (t: EventTarget, type: string, fn: () => void) => {
    t.addEventListener(type, fn, { passive: true });
    stop.push(() => t.removeEventListener(type, fn));
  };

  for (const item of items) {
    const { clip } = item;
    const el = document.querySelector(item.el);
    const targets = [...document.querySelectorAll(item.targets)];
    if (!el || !targets.length) continue;

    if (clip.trigger === "scroll") {
      let anims: { a: Animation }[] = [];
      let offset = 0;
      const host = el.parentElement ?? el;
      const update = () => {
        // 0 when the block's middle enters at the bottom, 1 when it leaves at the top.
        const p = 1 - (host.getBoundingClientRect().top + offset) / window.innerHeight;
        for (const { a } of anims) a.currentTime = Math.min(1, Math.max(0, p)) * 1000;
      };
      const measure = () => {
        for (const { a } of anims) a.cancel();
        const r = el.getBoundingClientRect();
        offset = r.top + r.height / 2 - host.getBoundingClientRect().top;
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
      on(window, "scroll", queue);
      on(window, "resize", measure);
      on(window, "load", measure);
      stop.push(() => {
        cancelAnimationFrame(frame);
        for (const { a } of anims) a.cancel();
      });
      continue;
    }

    if (clip.trigger === "inView") {
      const anims = build(clip, targets);
      for (const { a, channel } of anims) a.onfinish = () => { if (channel.rest) a.cancel(); };
      // The animation holds the first frame from here on.
      for (const t of targets) t.setAttribute("data-motion-ready", "");
      stop.push(() => {
        for (const { a } of anims) a.cancel();
      });
      const watch = (clip.stagger ? targets[0].parentElement : clip.far ? el.parentElement : el) ?? el;
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            for (const { a } of anims) a.play();
            if (clip.once) io.disconnect();
          } else if (!clip.once) {
            for (const { a } of anims) {
              a.pause();
              a.currentTime = 0;
            }
          }
        },
        { threshold: Math.min(0.1, (0.3 * window.innerHeight) / Math.max(1, watch.getBoundingClientRect().height)) },
      );
      io.observe(watch);
      stop.push(() => io.disconnect());
      continue;
    }

    // Hover and click
    let anims: { a: Animation; channel: Channel }[] = [];
    const run = (rate: 1 | -1, restart: boolean) => {
      if (!anims.length) {
        if (rate < 0) return;
        anims = build(clip, targets);
        for (const { a, channel } of anims)
          a.onfinish = () => {
            if (a.playbackRate < 0 || (clip.trigger === "click" && channel.rest)) a.cancel();
          };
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

/** Plays this page's animations. Skipped when the visitor asks for reduced motion. */
export default function Motion({ items }: { items: MotionItem[] }) {
  useEffect(() => play(items), [items]);
  return null;
}
`;
