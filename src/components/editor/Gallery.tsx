"use client";

import { useState, type CSSProperties } from "react";
import type { Block, Breakpoint } from "@/lib/schema";
import { useMediaSrcs } from "@/lib/assets";
import { gridCols } from "@/lib/blocks";
import { GALLERY_CSS, gallerySettings, galleryVars, photosOf } from "@/lib/gallery";
import { boxStyle, styleOf } from "@/lib/styles";
import { useSite } from "@/store/project";
import PhotoGallery from "@/site/PhotoGallery";
import { FilterCss, FilterNote } from "./VisitorFilter";
import { uploadPhotos, type Progress } from "./gallery-photos";

const note: CSSProperties = { gridColumn: "1 / -1", padding: 10, textAlign: "center", fontFamily: "var(--site-font-body)", fontSize: 14, color: "var(--fg2)" };

/** Photo gallery on the canvas and in Preview. While editing, picture files can be dropped straight on it. */
export function GalleryBlock({ b, bp, editable }: { b: Block; bp: Breakpoint; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const photos = photosOf(b);
  const urls = useMediaSrcs(photos.map((p) => p.src));
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const settings = gallerySettings(b, language);
  const style: CSSProperties = { ...boxStyle({ ...styleOf(b), radius: undefined }, theme), ...galleryVars(b, bp) };
  // Ones that are still loading keep their place; in Preview, missing ones are left out like on the site.
  const list = photos.map((p) => ({ ...p, src: urls.get(p.src) ?? "" })).filter((p) => p.src);
  const css = (
    <>
    {settings.filter && <FilterCss />}
    <style href="sb-photo-gallery" precedence="default">
      {GALLERY_CSS}
    </style>
    </>
  );
  if (!editable) return list.length ? <>
        <PhotoGallery photos={list} {...settings} remember={false} style={style} />
        {css}
      </> : null;
  const files = (e: React.DragEvent) => e.dataTransfer.types.includes("Files") && !b.locked;
  return (
    <div
      style={{ ...style, position: "relative", ...(over ? { outline: "2px solid var(--site-accent)", outlineOffset: 2 } : {}) }}
      onDragOver={(e) => {
        if (!files(e)) return;
        e.preventDefault();
        e.stopPropagation();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        if (!files(e)) return;
        e.preventDefault();
        e.stopPropagation();
        setOver(false);
        setError(null);
        void uploadPhotos(b.id, [...e.dataTransfer.files], setProgress).then(setError);
      }}
    >
      {css}
      {settings.filter && photos.length > 0 && <FilterNote of={photos.map((p) => p.category ?? "")} where="Click a photo in All settings to give it a category." />}
      {photos.length ? (
        // Clicks select the block here; the full-screen view opens in Preview.
        <div style={{ pointerEvents: "none" }} inert>
          <PhotoGallery photos={list} {...settings} remember={false} />
        </div>
      ) : (
        <div data-gallery="grid">
          {Array.from({ length: gridCols(b, bp) * 2 }, (_, i) => (
            <div key={i} style={{ aspectRatio: "var(--pg-shape)", borderRadius: "var(--pg-radius)", background: "color-mix(in srgb, var(--site-accent) 10%, var(--site-surface))" }} />
          ))}
          <div style={note}>Drop photos here, or add them in All settings</div>
        </div>
      )}
      {(progress || error) && (
        <div role="status" style={{ ...note, color: "var(--fg)" }}>
          {progress ? `Uploading ${Math.min(progress.done + 1, progress.total)} of ${progress.total}…` : error}
        </div>
      )}
    </div>
  );
}
