"use client";

import { createElement, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { Block } from "@/lib/schema";
import { str, num } from "@/lib/styles";
import { accordionStyles, carouselStyles, chartModel, chartStyles, popupStyles, buttonElementStyle, slides, tabsStyles, textItems, type Shape } from "@/lib/widgets";
import { useMediaSrc } from "@/lib/assets";
import { useSite } from "@/store/project";
import { RichText } from "./RichText";

/**
 * Tabs, Accordion, Carousel, Popup and Chart on the canvas and in Preview.
 * The exported site has its own small copies of these (lib/export/widgets.ts) using the same styles.
 */

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** Left/Right (and Home/End) between tabs, as screen-reader users expect. */
export function nextTab(key: string, i: number, n: number): number | null {
  if (key === "ArrowRight") return (i + 1) % n;
  if (key === "ArrowLeft") return (i - 1 + n) % n;
  if (key === "Home") return 0;
  if (key === "End") return n - 1;
  return null;
}

export function TabsBlock({ b }: { b: Block }) {
  const items = textItems(b);
  const st = tabsStyles(b);
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = Math.min(active, Math.max(0, items.length - 1));
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = nextTab(e.key, i, items.length);
    if (n === null) return;
    e.preventDefault();
    e.stopPropagation();
    setActive(n);
    tabs.current[n]?.focus();
  };
  return (
    <div style={st.root}>
      <div role="tablist" style={st.list}>
        {items.map((it, i) => (
          <button
            key={i}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}t${i}`}
            aria-selected={i === cur}
            aria-controls={`${id}p${i}`}
            tabIndex={i === cur ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
            style={{ ...st.tab, ...(i === cur ? st.active : {}) }}
          >
            {it.title || `Tab ${i + 1}`}
          </button>
        ))}
      </div>
      <div style={st.panels}>
        {items.map((it, i) => (
          <div key={i} role="tabpanel" id={`${id}p${i}`} aria-labelledby={`${id}t${i}`} tabIndex={i === cur ? 0 : -1} style={{ ...st.panel, ...(i === cur ? {} : st.inactive) }}>
            <RichText text={it.text} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AccordionBlock({ b }: { b: Block }) {
  const items = textItems(b);
  const st = accordionStyles(b);
  const name = useId();
  const [open, setOpen] = useState<boolean[]>(() => items.map((_, i) => i === 0 && b.props.openFirst !== false));
  return (
    <div style={st.root}>
      {items.map((it, i) => (
        <details
          key={i}
          name={b.props.single !== false ? name : undefined}
          open={open[i] ?? false}
          onToggle={(e) => {
            const now = (e.currentTarget as HTMLDetailsElement).open;
            setOpen((o) => {
              const next = [...o];
              next[i] = now;
              return next;
            });
          }}
          style={st.item}
        >
          <summary className="sb-summary" style={st.summary}>
            <span>{it.title || `Question ${i + 1}`}</span>
            <span aria-hidden="true" style={st.marker}>
              <span style={st.bar} />
              <span style={{ ...st.bar, transform: open[i] ? "rotate(0deg)" : "rotate(90deg)" }} />
            </span>
          </summary>
          <div style={st.panel}>
            <RichText text={it.text} />
          </div>
        </details>
      ))}
    </div>
  );
}

function SlideImage({ src, alt, style, empty }: { src: string; alt: string; style: React.CSSProperties; empty: React.CSSProperties }) {
  const { url } = useMediaSrc(src);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} draggable={false} style={style} /> : <div role="img" aria-label={alt || "Empty slide"} style={empty} />;
}

export function CarouselBlock({ b, editable, fill }: { b: Block; editable: boolean; fill: boolean }) {
  const list = slides(b);
  const st = carouselStyles(b, fill);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = list.length;
  const go = (i: number) => {
    const el = track.current;
    if (!el || !n) return;
    const to = (i + n) % n;
    el.scrollTo({ left: to * el.clientWidth, behavior: reduce ? "auto" : "smooth" });
    setIndex(to);
  };
  const autoplay = !!b.props.autoplay && !editable && !reduce && !paused && n > 1;
  const seconds = Math.max(2, num(b.props.interval, 5));
  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => {
      const el = track.current;
      if (!el) return;
      const cur = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      go(cur + 1);
    }, seconds * 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, seconds, n]);
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Images"
      style={st.root}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div ref={track} className="sb-carousel-track" style={st.track} onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / Math.max(1, e.currentTarget.clientWidth)))}>
        {list.map((s, i) => (
          <figure key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`} style={st.slide}>
            <SlideImage src={s.src} alt={s.alt} style={st.img} empty={st.empty} />
            {s.caption ? <figcaption style={st.caption}>{s.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      {b.props.arrows !== false && n > 1 && (
        <>
          <button type="button" aria-label="Previous slide" onClick={() => go(index - 1)} style={{ ...st.arrow, ...st.prev }}>
            ‹
          </button>
          <button type="button" aria-label="Next slide" onClick={() => go(index + 1)} style={{ ...st.arrow, ...st.next }}>
            ›
          </button>
        </>
      )}
      {b.props.dots !== false && n > 1 && (
        <div style={st.dots}>
          {list.map((_, i) => (
            <button key={i} type="button" aria-label={`Go to slide ${i + 1}`} aria-current={i === index || undefined} onClick={() => go(i)} style={{ ...st.dot, ...(i === index ? st.dotActive : {}) }} />
          ))}
        </div>
      )}
    </div>
  );
}

function PopupContent({ b, onClose, titleId }: { b: Block; onClose?: () => void; titleId: string }) {
  const st = popupStyles(b);
  const { url } = useMediaSrc(b.props.image);
  const cta = str(b.props.ctaLabel);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt="" style={st.image} /> : null}
      {str(b.props.title) ? (
        <h2 id={titleId} style={st.title}>
          {str(b.props.title)}
        </h2>
      ) : null}
      {str(b.props.text) ? (
        <p style={st.text}>
          <RichText text={str(b.props.text)} />
        </p>
      ) : null}
      {cta ? (
        <a href={str(b.props.ctaHref, "#")} style={st.cta} onClick={onClose ? undefined : (e) => e.preventDefault()}>
          {cta}
        </a>
      ) : null}
      <button type="button" aria-label="Close" onClick={onClose} style={st.close}>
        ×
      </button>
    </>
  );
}

const seenKey = (id: string) => `sb-popup-${id}`;

export function PopupBlock({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const st = popupStyles(b);
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const byClick = str(b.props.opens, "click") !== "load";
  const once = b.props.once !== false;
  const open = () => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  };
  const close = () => ref.current?.close();
  useEffect(() => {
    if (editable || byClick) return;
    if (once && sessionStorage.getItem(seenKey(b.id))) return;
    const t = setTimeout(open, Math.max(0, num(b.props.delay, 3)) * 1000);
    return () => clearTimeout(t);
  }, [editable, byClick, once, b.id, b.props.delay]);
  return (
    <>
      {byClick ? (
        <button type="button" onClick={editable ? undefined : open} tabIndex={editable ? -1 : undefined} aria-haspopup="dialog" style={buttonElementStyle(b, theme)}>
          {str(b.props.label, "Open")}
        </button>
      ) : editable ? (
        <div style={st.note}>Popup: opens {num(b.props.delay, 3)} s after the page loads</div>
      ) : null}
      {editable && b.props.showInEditor ? (
        <div style={{ ...st.panel, ...st.inline }}>
          <PopupContent b={b} titleId={titleId} />
        </div>
      ) : null}
      {!editable && (
        <dialog
          ref={ref}
          className="sb-popup"
          aria-labelledby={str(b.props.title) ? titleId : undefined}
          aria-label={str(b.props.title) ? undefined : "Popup"}
          style={st.dialog}
          onClose={() => once && sessionStorage.setItem(seenKey(b.id), "1")}
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div style={st.panel}>
            <PopupContent b={b} titleId={titleId} onClose={close} />
          </div>
        </dialog>
      )}
    </>
  );
}

function shape(s: Shape, i: number) {
  return createElement(s.tag, { key: i, ...s.attrs, style: s.style }, s.title ? <title>{s.title}</title> : null, s.text ?? null);
}

export function ChartBlock({ b, fill }: { b: Block; fill: boolean }) {
  const m = chartModel(b);
  const st = chartStyles(b, fill);
  return (
    <div style={st.root}>
      {str(b.props.title) ? <h3 style={st.title}>{str(b.props.title)}</h3> : null}
      <svg viewBox={`0 0 ${m.width} ${m.height}`} role="img" aria-label={m.summary} preserveAspectRatio="xMidYMid meet" style={st.svg}>
        {m.shapes.map(shape)}
      </svg>
      {m.legend.length ? (
        <ul style={st.legend}>
          {m.legend.map((l, i) => (
            <li key={i} style={st.item}>
              <span aria-hidden="true" style={{ ...st.swatch, background: l.color }} />
              {l.label} <span style={{ color: "var(--fg)", fontWeight: 600 }}>{l.value}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
