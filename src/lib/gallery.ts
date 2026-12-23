import type { CSSProperties } from "react";
import type { GalleryPhoto, GalleryWords } from "@/site/PhotoGallery";
import { gridCols } from "./blocks";
import { filterSettings } from "./filter";
import type { Block, Breakpoint } from "./schema";
import { num, str, styleOf } from "./styles";

/**
 * Photo gallery block: photos in props.photos, drawn by site/PhotoGallery in the editor and the export.
 * GALLERY_CSS is the same in both; a block only sets the variables below (columns, gap, shape).
 */

export const MAX_PHOTOS = 200;

export function photosOf(b: Block): GalleryPhoto[] {
  const list = Array.isArray(b.props.photos) ? b.props.photos : [];
  return list.filter((x): x is Record<string, unknown> => !!x && typeof x === "object").map((x) => ({ src: str(x.src), alt: str(x.alt), caption: str(x.caption), ...(x.category ? { category: str(x.category) } : {}) }));
}

const WORDS: Record<string, GalleryWords> = {
  en: { photos: "Photos", open: "Open photo", close: "Close", previous: "Previous photo", next: "Next photo" },
  sr: { photos: "Fotografije", open: "Otvori fotografiju", close: "Zatvori", previous: "Prethodna fotografija", next: "Sledeća fotografija" },
  "sr-Cyrl": { photos: "Фотографије", open: "Отвори фотографију", close: "Затвори", previous: "Претходна фотографија", next: "Следећа фотографија" },
};

/** What the gallery component gets, apart from the photos themselves (their addresses differ in the editor and the export). */
export const gallerySettings = (b: Block, language: string) => ({
  words: WORDS[language] ?? WORDS.en,
  layout: b.props.layout === "masonry" ? ("masonry" as const) : ("grid" as const),
  limit: Math.max(0, Math.round(num(b.props.limit, 0))),
  captions: !!b.props.captions,
  opens: b.props.opens !== false,
  zoom: b.props.zoom !== false,
  ...(b.props.filter ? { filter: filterSettings(b, language) } : {}),
});

const shapeOf = (b: Block) => (["1 / 1", "4 / 3", "3 / 2", "3 / 4", "16 / 9"].includes(str(b.props.shape)) ? str(b.props.shape) : "4 / 3");

/** How much wider than its place a photo is drawn; a grid cuts off the sides of photos wider than its shape. */
export function photoOverflow(b: Block, ratio: number): number {
  if (b.props.layout === "masonry") return 1;
  const [w, h] = shapeOf(b).split(" / ").map(Number);
  return Math.max(1, ratio / (w / h));
}

export function galleryVars(b: Block, bp: Breakpoint): CSSProperties {
  const radius = styleOf(b).radius;
  return {
    "--pg-columns": String(gridCols(b, bp)),
    "--pg-gap": `${Math.max(0, num(b.props.gap, 12))}px`,
    "--pg-shape": shapeOf(b),
    "--pg-radius": typeof radius === "number" ? `${radius}px` : "var(--site-radius)",
  } as CSSProperties;
}

export const GALLERY_CSS = `[data-gallery="grid"] {
  display: grid;
  grid-template-columns: repeat(var(--pg-columns), minmax(0, 1fr));
  gap: var(--pg-gap);
}
[data-gallery="masonry"] {
  columns: var(--pg-columns);
  column-gap: var(--pg-gap);
}
[data-gallery] > figure {
  margin: 0;
  min-width: 0;
}
[data-gallery="masonry"] > figure {
  break-inside: avoid;
  padding-bottom: var(--pg-gap);
}
[data-gallery] > figure > figcaption {
  padding-top: 8px;
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.875);
  line-height: 1.4;
  color: var(--fg2, var(--site-muted));
}
.pg-photo {
  position: relative;
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--pg-radius);
  overflow: hidden;
  background: var(--site-surface);
}
button.pg-photo {
  cursor: zoom-in;
}
.pg-photo:focus-visible,
.pg-button:focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}
.pg-photo > img {
  display: block;
  width: 100%;
  height: auto;
}
[data-gallery="grid"] .pg-photo > img {
  aspect-ratio: var(--pg-shape);
  object-fit: cover;
}
.pg-more {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: color-mix(in srgb, var(--site-dark) 60%, transparent);
  color: var(--site-onDark);
  font-family: var(--site-font-heading);
  font-size: 28px;
  font-weight: 600;
}
.pg-full {
  width: 100vw;
  height: 100vh;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: var(--site-dark);
  color: var(--site-onDark);
  font-family: var(--site-font-body);
}
.pg-full::backdrop {
  background: var(--site-dark);
}
.pg-track {
  display: flex;
  height: 100%;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  overscroll-behavior: contain;
}
.pg-track::-webkit-scrollbar {
  display: none;
}
.pg-track > figure {
  flex: 0 0 100%;
  box-sizing: border-box;
  height: 100%;
  margin: 0;
  padding: 64px 72px 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  scroll-snap-align: center;
  scroll-snap-stop: always;
}
.pg-track > figure > img {
  display: block;
  min-height: 0;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
.pg-track > figure > figcaption {
  flex: none;
  max-width: 70ch;
  text-align: center;
  font-size: 15px;
  line-height: 1.45;
}
.pg-count {
  position: absolute;
  top: 12px;
  left: 20px;
  margin: 0;
  font-size: 15px;
  line-height: 44px;
  font-variant-numeric: tabular-nums;
}
.pg-button {
  position: absolute;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--site-onDark) 14%, var(--site-dark));
  color: var(--site-onDark);
  cursor: pointer;
}
.pg-button svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.pg-close {
  top: 12px;
  right: 14px;
}
.pg-previous,
.pg-next {
  top: calc(50% - 22px);
}
.pg-previous {
  left: 14px;
}
.pg-next {
  right: 14px;
}
@media (max-width: 640px) {
  .pg-track > figure {
    padding: 64px 0 76px;
  }
  .pg-track > figure > figcaption {
    padding: 0 16px;
  }
  .pg-previous,
  .pg-next {
    top: auto;
    bottom: 16px;
  }
  .pg-previous {
    left: calc(50% - 56px);
  }
  .pg-next {
    right: calc(50% - 56px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .pg-full {
    animation: pg-in 180ms ease-out;
  }
  @media (hover: hover) {
    [data-zoom] .pg-photo > img {
      transition: transform 500ms cubic-bezier(0.2, 0.7, 0.2, 1);
    }
    [data-zoom] .pg-photo:hover > img {
      transform: scale(1.04);
    }
  }
}
@keyframes pg-in {
  from {
    opacity: 0;
  }
}`;
