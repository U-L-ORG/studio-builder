"use client";

import { useRef, useState } from "react";
import type { Block } from "@/lib/schema";
import { useAssets, useMediaSrc } from "@/lib/assets";
import { photosOf } from "@/lib/gallery";
import { categoryList } from "@/site/categories";
import { useEditor } from "@/store/editor";
import { CategoryInput } from "./CategoryFields";
import { MediaField } from "./controls";
import { appendPhotos, uploadPhotos, type Progress } from "./gallery-photos";
import { Icon } from "./icons";
import { DraftText } from "./Inspector";
import { StockPicker } from "./StockPicker";

function Thumb({ src }: { src: string }) {
  const { url } = useMediaSrc(src);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt="" draggable={false} loading="lazy" /> : <Icon name="image" size={18} />;
}

/** The photos of a gallery: add many at once, drag to reorder, click one for its words. */
export function PhotosField({ b, disabled }: { b: Block; disabled: boolean }) {
  const updateProps = useEditor((s) => s.updateProps);
  const photos = photosOf(b);
  const assets = useAssets();
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [source, setSource] = useState<"stock" | "library" | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const pictures = (assets ?? []).filter((a) => a.type.startsWith("image/"));
  const set = (next: typeof photos) => updateProps(b.id, { photos: next });
  const put = (i: number, patch: Partial<(typeof photos)[number]>) => set(photos.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= photos.length) return;
    const next = [...photos];
    next.splice(to, 0, ...next.splice(from, 1));
    set(next);
    setOpen((o) => (o === null ? null : o === from ? to : o > from && o <= to ? o - 1 : o < from && o >= to ? o + 1 : o));
  };
  const upload = (files: File[]) => {
    setError(null);
    void uploadPhotos(b.id, files, setProgress).then(setError);
  };
  const cur = open !== null && open < photos.length ? open : null;
  const missing = photos.filter((p) => p.src && !p.alt.trim()).length;

  return (
    <div
      className="sb-field sb-items"
      onDragOver={(e) => e.dataTransfer.types.includes("Files") && e.preventDefault()}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length || disabled) return;
        e.preventDefault();
        upload([...e.dataTransfer.files]);
      }}
    >
      <span>Photos{photos.length ? ` (${photos.length})` : ""}</span>
      <div className="sb-media-actions">
        <button className="sb-btn sb-btn--sm sb-btn--primary" disabled={disabled || !!progress} onClick={() => input.current?.click()}>
          <Icon name="upload" size={14} /> {progress ? `${progress.done} of ${progress.total}…` : "Add photos"}
        </button>
        <button className="sb-btn sb-btn--sm" disabled={disabled} aria-expanded={source === "stock"} onClick={() => setSource(source === "stock" ? null : "stock")}>
          Stock
        </button>
        <button className="sb-btn sb-btn--sm" disabled={disabled || !pictures.length} aria-expanded={source === "library"} onClick={() => (setSource(source === "library" ? null : "library"), setPicked([]))}>
          Library
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          upload([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
      {error && (
        <small className="sb-error" role="alert">
          {error}
        </small>
      )}
      {source === "stock" && !disabled && <StockPicker kind="image" onPick={(src, item) => setError(appendPhotos(b.id, [{ src, alt: item.alt }]))} />}
      {source === "library" && (
        <>
          <div className="sb-media-lib">
            {pictures.map((a) => {
              const ref = `asset:${a.id}`;
              return (
                <button key={a.id} className="sb-media-pick" aria-pressed={picked.includes(ref)} aria-label={a.name} title={a.name} onClick={() => setPicked(picked.includes(ref) ? picked.filter((x) => x !== ref) : [...picked, ref])}>
                  <Thumb src={ref} />
                </button>
              );
            })}
          </div>
          <button
            className="sb-btn sb-btn--sm"
            disabled={disabled || !picked.length}
            onClick={() => {
              setError(appendPhotos(b.id, picked.map((src) => ({ src }))));
              setSource(null);
            }}
          >
            Add {picked.length || ""} chosen
          </button>
        </>
      )}
      {photos.length > 0 ? (
        <div className="sb-photos" role="group" aria-label="Photos in the gallery">
          {photos.map((p, i) => (
            <button
              key={i}
              className="sb-media-pick"
              aria-pressed={cur === i}
              aria-label={`Photo ${i + 1}${p.alt ? `: ${p.alt}` : ""}`}
              title="Click to edit, drag to move"
              data-target={target === i && drag !== null && drag !== i ? "" : undefined}
              draggable={!disabled}
              onClick={() => setOpen(cur === i ? null : i)}
              onDragStart={(e) => {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(i));
                setDrag(i);
              }}
              onDragOver={(e) => {
                if (drag === null) return;
                e.preventDefault();
                setTarget(i);
              }}
              onDrop={(e) => {
                if (drag === null) return;
                e.preventDefault();
                e.stopPropagation();
                move(drag, i);
              }}
              onDragEnd={() => (setDrag(null), setTarget(null))}
            >
              <Thumb src={p.src} />
            </button>
          ))}
        </div>
      ) : (
        <small className="sb-hint">Pick as many files as you like, or drop them here or on the gallery.</small>
      )}
      {cur !== null && (
        <div className="sb-item">
          <div className="sb-item-top">
            <span>Photo {cur + 1}</span>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Move photo earlier" disabled={disabled || cur === 0} onClick={() => move(cur, cur - 1)}>
              ‹
            </button>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Move photo later" disabled={disabled || cur === photos.length - 1} onClick={() => move(cur, cur + 1)}>
              ›
            </button>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Remove photo" disabled={disabled} onClick={() => (set(photos.filter((_, j) => j !== cur)), setOpen(null))}>
              <Icon name="x" size={14} />
            </button>
          </div>
          <label key={`alt-${cur}`} className="sb-field">
            <span>Alt text</span>
            <DraftText kind="text" value={photos[cur].alt} placeholder="Describe the photo" disabled={disabled} onChange={(v) => put(cur, { alt: v })} />
          </label>
          <label key={`caption-${cur}`} className="sb-field">
            <span>Caption</span>
            <DraftText kind="text" value={photos[cur].caption} placeholder="Optional" disabled={disabled} onChange={(v) => put(cur, { caption: v })} />
          </label>
          {!!b.props.filter && (
            <CategoryInput key={`category-${cur}`} label="Category" value={photos[cur].category ?? ""} used={categoryList(photos.map((p) => p.category ?? ""))} disabled={disabled} onChange={(v) => put(cur, { category: v })} />
          )}
          <details className="sb-rules">
            <summary>Replace the picture</summary>
            <MediaField key={photos[cur].src} label="Picture" accept="image" value={photos[cur].src} disabled={disabled} onChange={(v) => v && put(cur, { src: v })} />
          </details>
        </div>
      )}
      {missing > 0 && cur === null && <small className="sb-hint">{missing} {missing === 1 ? "photo has" : "photos have"} no alt text yet. Click one to describe it for screen readers and search.</small>}
    </div>
  );
}
