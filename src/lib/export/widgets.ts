import { STICKY_SHADOW_AT } from "../sticky";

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

type Slide = { src: string | null; srcSet?: string; sizes?: string; alt: string; caption: string };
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
              <img className="cr-img" src={s.src} srcSet={s.srcSet} sizes={s.sizes} alt={s.alt} loading={i ? "lazy" : undefined} />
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
          // A click outside, or on a link to a section of this page.
          if (e.target === e.currentTarget || (e.target as Element).closest('a[href^="#"]')) ref.current?.close();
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

/** Before/after: the slider is a real range input over the photos, so it works with a finger, a mouse and the arrow keys. */
export const COMPARE_COMPONENT = `"use client";

import { useRef, type ReactNode } from "react";

type Props = { className?: string; start: number; label: string; children: ReactNode };

/** Two photos with a line to drag between them. */
export default function Compare({ className, start, label, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className={"ba " + (className ?? "")}>
      {children}
      <div className="ba-line" aria-hidden="true">
        <span className="ba-knob">↔</span>
      </div>
      <input className="ba-range" type="range" min={0} max={100} step={0.5} defaultValue={start} aria-label={label} onInput={(e) => ref.current?.style.setProperty("--ba-x", e.currentTarget.value + "%")} />
    </div>
  );
}
`;

/** Starts the page's effects. The code that moves things is lib/effects.ts. */
export const EFFECTS_COMPONENT = `"use client";

import { useEffect } from "react";
import { startEffects } from "../lib/effects";

/** "watch": blocks are added after the page starts (it loads a row, or shows some only for certain values). */
export default function Effects({ watch }: { watch?: boolean }) {
  useEffect(() => {
    const main = document.querySelector("main");
    return main ? startEffects(main, { watch }) : undefined;
  }, [watch]);
  return null;
}
`;

export const TEXT_FX_COMPONENT = `"use client";

import { useEffect } from "react";

/**
 * Starts text effects (typewriter, words or letters coming in) when their heading or text scrolls into view, once.
 * The animation itself is CSS in globals.css; this only adds data-in.
 */
export default function TextFx() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute("data-in", "");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.2 },
    );
    const watch = () => document.querySelectorAll("[data-textfx]:not([data-in])").forEach((el) => io.observe(el));
    watch();
    // Blocks that appear later (shown by a variable, say) are watched too.
    const mo = new MutationObserver(watch);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
`;

/**
 * Embed block code set to run on the page: added after the page loads, scripts re-created so the browser runs them.
 * (The default is a sandboxed frame, written straight into the page.)
 */
export const EMBED_CODE_COMPONENT = `"use client";

import { useEffect, useRef } from "react";

export default function EmbedCode({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = html;
    // Scripts added with innerHTML don't run, so each is replaced with a fresh copy, in order.
    for (const old of Array.from(el.querySelectorAll("script"))) {
      const s = document.createElement("script");
      for (const a of Array.from(old.attributes)) s.setAttribute(a.name, a.value);
      if (!old.src) s.textContent = old.textContent;
      else if (!old.async) s.async = false;
      old.replaceWith(s);
    }
    return () => {
      el.innerHTML = "";
    };
  }, [html]);
  return <div ref={ref} className={className} />;
}
`;

/**
 * Links to a section (lib/anchors.ts) on a page with a sticky bar: leaves room for the bar, so it doesn't
 * cover the section's top. The browser does the scrolling. Coming from another page, the section is lined
 * up again while pictures and rows are still loading, until the visitor scrolls.
 */
export const SECTION_LINKS_COMPONENT = `"use client";

import { useEffect } from "react";

function find(hash: string): HTMLElement | null {
  try {
    return hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  } catch {
    return null;
  }
}

function leaveRoom(el: HTMLElement, clicked: boolean) {
  // An entrance animation may still be holding the section away from its place.
  const shift = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42;
  const top = el.getBoundingClientRect().top - shift;
  let room = 0;
  for (const bar of document.querySelectorAll<HTMLElement>('[data-pin="top"]')) {
    if (bar === el || !(bar.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    // A bar that hides while scrolling down is gone by the time the section arrives. Coming from another page counts as down.
    const away = (bar.dataset.sticky ?? "").includes("hide") && (!clicked || top > 4) && window.scrollY + top > bar.offsetHeight;
    if (away && !clicked) bar.setAttribute("data-hidden", "");
    if (!away) room = Math.max(room, bar.offsetHeight);
  }
  el.style.scrollMarginTop = \`\${room + shift}px\`;
}

export default function SectionLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.hash || a.origin !== location.origin || a.pathname !== location.pathname) return;
      const el = find(a.hash);
      if (el) leaveRoom(el, true);
    };
    document.addEventListener("click", onClick, true);

    const align = () => {
      const el = find(location.hash);
      if (!el) return;
      leaveRoom(el, false);
      el.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const watch = new ResizeObserver(align);
    const stop = () => {
      watch.disconnect();
      for (const t of inputs) window.removeEventListener(t, stop);
    };
    // Not after a reload or the back button: the browser puts those back where the visitor was.
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (location.hash && (nav?.type ?? "navigate") === "navigate") {
      watch.observe(document.body);
      for (const t of inputs) window.addEventListener(t, stop, { passive: true });
      timer = setTimeout(stop, 6000);
    }
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimeout(timer);
      stop();
    };
  }, []);
  return null;
}
`;

/** Sticky navigation: marks sticky sections once the page has scrolled, and while scrolling down (lib/sticky.ts). */
export const STICKY_COMPONENT = `"use client";

import { useEffect } from "react";

export default function StickyNav() {
  useEffect(() => {
    const bars = Array.from(document.querySelectorAll<HTMLElement>("[data-sticky]"));
    if (!bars.length) return;
    let last = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const moved = Math.abs(y - last) > 4;
      for (const el of bars) {
        el.toggleAttribute("data-scrolled", y > ${STICKY_SHADOW_AT});
        if (moved) el.toggleAttribute("data-hidden", y > last && y > el.offsetHeight);
      }
      if (moved) last = y;
    };
    const on = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", on, { passive: true });
    update();
    return () => {
      window.removeEventListener("scroll", on);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
`;

/**
 * Cookie consent (lib/consent.ts): the banner, the visitor's choice in localStorage, and the scripts that wait for it.
 * Rejecting is as easy as accepting; nothing optional runs before a choice; a link to #cookie-settings reopens it.
 */
export const CONSENT_COMPONENT = `"use client";

import { useEffect, useRef, useState } from "react";

type Kind = "analytics" | "marketing" | "external";
type Script = { category: Kind; code: string };
type Words = Record<"title" | "text" | "accept" | "reject" | "customize" | "save" | "policy" | "necessary" | "necessaryHint" | "analytics" | "analyticsHint" | "marketing" | "marketingHint" | "external" | "externalHint", string>;
type Choice = Record<Kind, boolean>;

const KEY = "site-consent";
const all = (yes: boolean): Choice => ({ analytics: yes, marketing: yes, external: yes });

function read(version: number): Choice | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || "null");
    return c && c.v === version ? { analytics: !!c.analytics, marketing: !!c.marketing, external: !!c.external } : null;
  } catch {
    return null;
  }
}

/** Adds a provider's code to the page; scripts are re-created so the browser runs them. */
function inject(code: string) {
  const box = document.createElement("div");
  box.hidden = true;
  box.innerHTML = code;
  for (const old of Array.from(box.querySelectorAll("script"))) {
    const s = document.createElement("script");
    for (const a of Array.from(old.attributes)) s.setAttribute(a.name, a.value);
    if (!old.src) s.textContent = old.textContent;
    old.replaceWith(s);
  }
  document.body.appendChild(box);
}

export default function Consent({ version, position, words, policy, kinds, scripts }: { version: number; position: string; words: Words; policy: string; kinds: Kind[]; scripts: Script[] }) {
  const [open, setOpen] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [picked, setPicked] = useState<Choice>(all(false));
  const loaded = useRef(new Set<number>());
  const run = (c: Choice) =>
    scripts.forEach((s, i) => {
      if (c[s.category] && !loaded.current.has(i)) {
        loaded.current.add(i);
        inject(s.code);
      }
    });

  useEffect(() => {
    const c = read(version);
    if (c) {
      setPicked(c);
      run(c);
    } else setOpen(true);
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.('a[href="#cookie-settings"]')) return;
      e.preventDefault();
      setChoosing(true);
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
    // Runs once: the choice and scripts are fixed for this page view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const save = (c: Choice) => {
    const before = read(version);
    localStorage.setItem(KEY, JSON.stringify({ v: version, ...c, at: new Date().toISOString() }));
    setPicked(c);
    setOpen(false);
    setChoosing(false);
    // Scripts already running can't be unloaded, so taking a permission back reloads the page without them.
    if (before && ((before.analytics && !c.analytics) || (before.marketing && !c.marketing))) return location.reload();
    run(c);
    // Maps on this page show or go.
    window.dispatchEvent(new CustomEvent("site-consent", { detail: c }));
  };

  if (!open) return null;
  return (
    <section className="site-consent" data-position={position} role="dialog" aria-labelledby="site-consent-title" aria-describedby="site-consent-text">
      <h2 id="site-consent-title">{words.title}</h2>
      <p id="site-consent-text">
        {words.text}
        {policy ? (
          <>
            {" "}
            <a href={policy}>{words.policy}</a>
          </>
        ) : null}
      </p>
      {choosing && (
        <fieldset>
          <label>
            <input type="checkbox" checked disabled />
            <span>{words.necessary}</span>
            <small>{words.necessaryHint}</small>
          </label>
          {kinds.map((k) => (
            <label key={k}>
              <input type="checkbox" checked={picked[k]} onChange={(e) => setPicked({ ...picked, [k]: e.target.checked })} />
              <span>{words[k]}</span>
              <small>{words[(k + "Hint") as keyof Words]}</small>
            </label>
          ))}
        </fieldset>
      )}
      <div className="site-consent-actions">
        <button type="button" onClick={() => save(all(false))}>
          {words.reject}
        </button>
        <button type="button" onClick={() => save(all(true))}>
          {words.accept}
        </button>
        {kinds.length > 0 &&
          (choosing ? (
            <button type="button" data-plain onClick={() => save(picked)}>
              {words.save}
            </button>
          ) : (
            <button type="button" data-plain onClick={() => setChoosing(true)}>
              {words.customize}
            </button>
          ))}
      </div>
    </section>
  );
}
`;
