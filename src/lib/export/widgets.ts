/**
 * Small client components the exported site gets when it uses Tabs, Carousel or Popup.
 * They are plain React with no dependencies; their look comes from the page's CSS classes, built from
 * the same style functions the editor uses (lib/widgets.ts). Accordion and Chart need no script:
 * the accordion is native <details>, the chart a static SVG.
 */

export const TABS_COMPONENT = `"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Props = { className?: string; titles: string[]; panels: ReactNode[] };

/** Tabs: one panel shows at a time. Arrow keys, Home and End move between tabs. */
export default function Tabs({ className, titles, panels }: Props) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = titles.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };
  return (
    <div className={className}>
      <div role="tablist" className="tb-list">
        {titles.map((t, i) => (
          <button
            key={i}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={\`\${id}t\${i}\`}
            aria-selected={i === active}
            aria-controls={\`\${id}p\${i}\`}
            tabIndex={i === active ? 0 : -1}
            className="tb-tab"
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="tb-panels">
        {panels.map((p, i) => (
          <div key={i} role="tabpanel" id={\`\${id}p\${i}\`} aria-labelledby={\`\${id}t\${i}\`} tabIndex={i === active ? 0 : -1} className="tb-panel" data-active={i === active || undefined}>
            {p}
          </div>
        ))}
      </div>
    </div>
  );
}
`;

export const CAROUSEL_COMPONENT = `"use client";

import { useEffect, useRef, useState } from "react";

type Slide = { src: string | null; alt: string; caption: string };
type Props = { className?: string; slides: Slide[]; arrows?: boolean; dots?: boolean; autoplay?: boolean; interval?: number };

/** Sliding images. Swipe or scroll on touch screens; autoplay pauses on hover and focus, and is off with reduced motion. */
export default function Carousel({ className, slides, arrows, dots, autoplay, interval = 5 }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const n = slides.length;
  const go = (i: number) => {
    const el = track.current;
    if (!el || !n) return;
    const to = (i + n) % n;
    el.scrollTo({ left: to * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setIndex(to);
  };
  useEffect(() => {
    if (!autoplay || reduce || paused || n < 2) return;
    const t = setInterval(() => {
      const el = track.current;
      if (el) go(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)) + 1);
    }, Math.max(2, interval) * 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, reduce, paused, n, interval]);
  return (
    <div
      className={className}
      role="region"
      aria-roledescription="carousel"
      aria-label="Images"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={track} className="cr-track" onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {slides.map((s, i) => (
          <figure key={i} className="cr-slide" role="group" aria-roledescription="slide" aria-label={\`\${i + 1} of \${n}\`}>
            {s.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="cr-img" src={s.src} alt={s.alt} loading={i ? "lazy" : undefined} />
            ) : (
              <div className="cr-empty" role="img" aria-label={s.alt || "Empty slide"} />
            )}
            {s.caption ? <figcaption className="cr-caption">{s.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      {arrows && n > 1 ? (
        <>
          <button type="button" className="cr-arrow cr-prev" aria-label="Previous slide" onClick={() => go(index - 1)}>
            ‹
          </button>
          <button type="button" className="cr-arrow cr-next" aria-label="Next slide" onClick={() => go(index + 1)}>
            ›
          </button>
        </>
      ) : null}
      {dots && n > 1 ? (
        <div className="cr-dots">
          {slides.map((_, i) => (
            <button key={i} type="button" className="cr-dot" aria-label={\`Go to slide \${i + 1}\`} aria-current={i === index || undefined} onClick={() => go(i)} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
`;

export const POPUP_COMPONENT = `"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  className?: string;
  /** Unique per popup, to remember it was closed. */
  id: string;
  opens: "click" | "load";
  label?: string;
  /** Seconds after the page loads (opens = "load"). */
  delay?: number;
  /** Don't open again by itself after it was closed, until the browser tab is closed. */
  once?: boolean;
  titleId?: string;
  children: ReactNode;
};

/** A window over the page: from its button, or by itself after a delay. Escape, the × or a click outside closes it. */
export default function Popup({ className, id, opens, label = "Open", delay = 3, once = true, titleId, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const key = \`popup-\${id}\`;
  const open = () => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  };
  useEffect(() => {
    if (opens !== "load") return;
    if (once && sessionStorage.getItem(key)) return;
    const t = setTimeout(open, Math.max(0, delay) * 1000);
    return () => clearTimeout(t);
  }, [opens, once, delay, key]);
  return (
    <div className={className}>
      {opens === "click" ? (
        <button type="button" className="pp-trigger" aria-haspopup="dialog" onClick={open}>
          {label}
        </button>
      ) : null}
      <dialog
        ref={ref}
        className="pp-dialog"
        aria-labelledby={titleId}
        aria-label={titleId ? undefined : "Popup"}
        onClose={() => {
          if (once) sessionStorage.setItem(key, "1");
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) ref.current?.close();
        }}
      >
        <div className="pp-panel">
          {children}
          <button type="button" className="pp-close" aria-label="Close" onClick={() => ref.current?.close()}>
            ×
          </button>
        </div>
      </dialog>
    </div>
  );
}
`;
