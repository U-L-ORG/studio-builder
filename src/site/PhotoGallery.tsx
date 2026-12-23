"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { FilterBar, usePick, type FilterSettings } from "./Filter";
import { categoryList, isIn } from "./categories";

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption: string;
  /** What visitors can filter by; several with a comma between. */
  category?: string;
  /** Other widths of an uploaded photo, how wide it is on the page, and its real size. */
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
};
export type GalleryWords = { photos: string; open: string; close: string; previous: string; next: string };

type Props = {
  className?: string;
  style?: CSSProperties;
  photos: GalleryPhoto[];
  words: GalleryWords;
  layout: "grid" | "masonry";
  /** Photos on the page; the last one says how many more there are. 0 = all. */
  limit: number;
  /** Captions under the photos on the page. Full screen always has them. */
  captions: boolean;
  /** Photos open full screen. */
  opens: boolean;
  /** Photos grow a little under the pointer. */
  zoom: boolean;
  /** Buttons above the photos that show one category at a time. */
  filter?: FilterSettings;
  /** Keep the picked category in the page's address. */
  remember?: boolean;
};

/** Photos in a grid. Clicking one opens it full screen, where visitors swipe, click the arrows or use the arrow keys. */
export default function PhotoGallery({ className, style, photos: every, words, layout, limit, captions, opens, zoom, filter, remember = true }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const close = useCallback(() => setAt(null), []);
  const categories = filter ? categoryList(every.map((p) => p.category ?? "")) : [];
  const [pick, choose] = usePick(categories, !!filter && remember);
  const photos = pick ? every.filter((p) => isIn(p.category ?? "", pick)) : every;
  const shown = limit > 0 && limit < photos.length ? photos.slice(0, limit) : photos;
  const more = photos.length - shown.length;
  const bar = filter && categories.length > 1;
  const grid = (
    <div className={bar ? undefined : className} style={bar ? undefined : style} data-gallery={layout} data-zoom={zoom ? "" : undefined}>
      {shown.map((p, i) => {
        const picture = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} srcSet={p.srcSet} sizes={p.sizes} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" draggable={false} />
            {more > 0 && i === shown.length - 1 ? <span className="pg-more">+{more}</span> : null}
          </>
        );
        return (
          <figure key={p.src + i}>
            {opens ? (
              <button type="button" className="pg-photo" aria-haspopup="dialog" aria-label={p.alt ? undefined : words.open + " " + (i + 1)} onClick={() => setAt(i)}>
                {picture}
              </button>
            ) : (
              <div className="pg-photo">{picture}</div>
            )}
            {captions && p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        );
      })}
      {at !== null ? <FullScreen photos={photos} words={words} start={at} onClose={close} /> : null}
    </div>
  );
  if (!bar) return grid;
  return (
    <div className={className} style={style}>
      <FilterBar {...filter} categories={categories} pick={pick} onPick={choose} count={photos.length} />
      {grid}
    </div>
  );
}

/** Full screen a photo fills the window's width or height, but never grows past its real size. */
const fullSizes = ({ width, height }: GalleryPhoto) => (width && height ? `min(100vw, ${Math.ceil((width / height) * 100)}vh, ${width}px)` : "100vw");

function FullScreen({ photos, words, start, onClose }: { photos: GalleryPhoto[]; words: GalleryWords; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  // The photo being scrolled to, so quick presses count from there and not from the one passing by.
  const target = useRef(start);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const n = photos.length;

  useLayoutEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    track.current!.scrollTo({ left: start * track.current!.clientWidth, behavior: "instant" });
    // The page behind stays where it is.
    const page = document.documentElement;
    const before = page.style.overflow;
    page.style.overflow = "hidden";
    return () => {
      page.style.overflow = before;
    };
  }, [start]);

  // Turning the phone changes the width of every photo; stay on the same one.
  useEffect(() => {
    const el = track.current!;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.scrollTo({ left: target.current * width, behavior: "instant" });
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(settle.current);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const to = (i + n) % n;
    // From the last photo to the first (and back) is a jump, not a ride past all of them.
    const jump = Math.abs(to - target.current) > 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current = to;
    setIndex(to);
    el.scrollTo({ left: to * el.clientWidth, behavior: jump ? "instant" : "smooth" });
  };
  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const el = track.current;
      if (!el) return;
      target.current = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      setIndex(target.current);
    }, 90);
  };
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? target.current + 1 : e.key === "ArrowLeft" ? target.current - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    // Keys pressed here are for the photos only, not for the page behind.
    e.stopPropagation();
    if (to === null) return;
    e.preventDefault();
    if (n > 1) go(to);
  };

  return (
    <dialog ref={dialog} className="pg-full" aria-label={words.photos} onClose={onClose} onKeyDown={onKey}>
      <div
        ref={track}
        className="pg-track"
        onScroll={onScroll}
        onClick={(e) => {
          // Beside the photo.
          if (!(e.target as Element).closest("img, figcaption")) dialog.current?.close();
        }}
      >
        {photos.map((p, i) => (
          <figure key={i} aria-hidden={i !== index || undefined}>
            {/* The ones next to it load too, so moving on shows the photo at once. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} srcSet={p.srcSet} sizes={p.srcSet ? fullSizes(p) : undefined} alt={p.alt} loading={Math.abs(i - index) < 2 ? "eager" : "lazy"} draggable={false} />
            {p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      <p className="pg-count" aria-live="polite">
        {index + 1} / {n}
      </p>
      <button type="button" className="pg-button pg-close" aria-label={words.close} onClick={() => dialog.current?.close()}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      {n > 1 ? (
        <>
          <button type="button" className="pg-button pg-previous" aria-label={words.previous} onClick={() => go(target.current - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="pg-button pg-next" aria-label={words.next} onClick={() => go(target.current + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </>
      ) : null}
    </dialog>
  );
}
