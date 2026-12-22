"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Block, Breakpoint } from "@/lib/schema";
import { MAX_ZOOM, dragged, drawnSize, hasOwnCrop, placeOf, tidyCrop, type Crop } from "@/lib/crop";
import { findBlock } from "@/lib/tree";
import { useCrop } from "@/store/crop";
import { useEditor } from "@/store/editor";
import { DEVICE_NAME } from "./Canvas";

type Size = { w: number; h: number };
/** How near the middle (in screen px) the picture jumps to it. */
const SNAP = 6;

/** Over the block whose picture is being moved: takes the drag, and shows the cut-off part around it faintly. */
export function CropLayer({ block: b, bp, bgUrl }: { block: Block; bp: Breakpoint; bgUrl: string | null }) {
  const layer = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<(Size & { x: number; y: number }) | null>(null);
  const [url, setUrl] = useState<string | null>(bgUrl);
  const [picture, setPicture] = useState<Size | null>(null);
  const [dragging, setDragging] = useState(false);
  const from = useRef<{ x: number; y: number; crop: Crop } | null>(null);
  const live = useCrop((s) => s.live);
  const section = b.type === "section";
  const crop = live ?? placeOf(b, bp);
  const cover = section || b.props.fit === false;

  // The box the picture is cut off by: the section, or the image's frame (inside its border).
  useLayoutEffect(() => {
    const wrap = layer.current?.parentElement;
    const frame = section ? wrap : (wrap?.firstElementChild as HTMLElement | null);
    if (!wrap || !frame) return;
    const measure = () => {
      const next = section ? { x: 0, y: 0, w: wrap.clientWidth, h: wrap.clientHeight } : { x: frame.offsetLeft + frame.clientLeft, y: frame.offsetTop + frame.clientTop, w: frame.clientWidth, h: frame.clientHeight };
      setBox((was) => (was && was.x === next.x && was.y === next.y && was.w === next.w && was.h === next.h ? was : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(frame);
    return () => ro.disconnect();
  }, [section, b.props, bp]);
  // An image can show a value from a row, so take the address it really shows.
  useEffect(() => {
    setUrl(section ? bgUrl : (layer.current?.parentElement?.querySelector("img")?.currentSrc ?? null));
  }, [section, bgUrl, b.props.src]);
  useEffect(() => layer.current?.focus({ preventScroll: true }), []);

  const drawn = box && picture ? drawnSize(box, picture, cover, crop.zoom) : null;
  const room = !drawn || !box || Math.abs(box.w - drawn.w) >= 1 || Math.abs(box.h - drawn.h) >= 1;
  const soft = !!drawn && !!picture && !/\.svg(\?|$)/i.test(url ?? "") && drawn.w > picture.w * 1.15;
  useEffect(() => useCrop.setState({ room, soft }), [room, soft]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (document.querySelector(".sb-dialog:modal") || t?.isContentEditable || t?.closest("input:not([type=range]), textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
      const { save, stop, show } = useCrop.getState();
      const step = e.shiftKey ? 10 : 1;
      const arrows: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      const now = useCrop.getState().live ?? placeOf(b, bp);
      if (e.key === "Escape" || (e.key === "Enter" && !t?.closest("button"))) stop();
      else if (arrows[e.key] && !t?.closest("input")) {
        // By screen pixels' worth, so it moves the way the arrow points whatever its size.
        if (box && drawn) save(dragged(now, arrows[e.key][0], arrows[e.key][1], box, drawn));
      } else if (e.key === "+" || e.key === "=" || e.key === "-") {
        show(tidyCrop({ ...now, zoom: now.zoom + (e.key === "-" ? -0.1 : 0.1) }));
        save();
      } else if (e.key !== "Delete" && e.key !== "Backspace") return;
      // The canvas's own shortcuts would move or delete the block.
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  });

  const end = () => {
    if (!from.current) return;
    from.current = null;
    setDragging(false);
    if (useCrop.getState().live) useCrop.getState().save();
  };
  const left = box && drawn ? (crop.x / 100) * (box.w - drawn.w) : 0;
  const top = box && drawn ? (crop.y / 100) * (box.h - drawn.h) : 0;
  // Everything but the box: the picture there is already drawn by the block itself.
  const outside = () => {
    const [l, t, r, d] = [-left, -top, box!.w - left, box!.h - top].map((v) => `${v}px`);
    return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${l} ${t}, ${r} ${t}, ${r} ${d}, ${l} ${d}, ${l} ${t})`;
  };
  return (
    <div
      ref={layer}
      className="sb-crop"
      data-dragging={dragging || undefined}
      data-room={room || undefined}
      tabIndex={0}
      role="application"
      aria-label="Move the picture: drag it or use the arrow keys, plus and minus to zoom, Enter when done"
      style={box ? { left: box.x, top: box.y, width: box.w, height: box.h } : { inset: 0 }}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (e.button !== 0 || !e.isPrimary || !box || !drawn) return;
        from.current = { x: e.clientX, y: e.clientY, crop };
        setDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // No capturable pointer (e.g. synthetic events).
        }
      }}
      onPointerMove={(e) => {
        const s = from.current;
        if (!s || !box || !drawn) return;
        const scale = e.currentTarget.getBoundingClientRect().width / box.w || 1;
        useCrop.getState().show(dragged(s.crop, (e.clientX - s.x) / scale, (e.clientY - s.y) / scale, box, drawn, SNAP / scale));
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => {
        e.stopPropagation();
        useCrop.getState().stop();
      }}
    >
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt=""
          draggable={false}
          onLoad={(e) => e.currentTarget.naturalWidth && setPicture({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={box && drawn ? { left, top, width: drawn.w, height: drawn.h, clipPath: outside() } : { visibility: "hidden" }}
        />
      )}
      {dragging && box && drawn && crop.x === 50 && Math.abs(box.w - drawn.w) >= 1 && <i className="sb-crop-mid" data-v="" />}
      {dragging && box && drawn && crop.y === 50 && Math.abs(box.h - drawn.h) >= 1 && <i className="sb-crop-mid" />}
    </div>
  );
}

/** Zoom, fit and Done, over the canvas while a picture is moved. */
export function CropBar() {
  const id = useCrop((s) => s.id);
  const b = useEditor((s) => (id ? findBlock(s.page.root, id) : null));
  const bp = useEditor((s) => s.breakpoint);
  const { live, room, soft, show, save, reset, stop } = useCrop();
  if (!id || !b) return null;
  const crop = live ?? placeOf(b, bp);
  const zoomTo = (zoom: number) => save(tidyCrop({ ...crop, zoom }));
  return (
    <div className="sb-crop-bar" role="toolbar" aria-label="Move the picture">
      <span className="sb-crop-hint" role="status">
        {soft ? "At this size the picture may look blurry" : room ? "Drag the picture to move it" : "Zoom in to move the picture"}
      </span>
      <span className="sb-bar-sep" aria-hidden="true" />
      <button className="sb-icon-btn" aria-label="Zoom out" title="Zoom out (-)" disabled={crop.zoom <= 1} onClick={() => zoomTo(crop.zoom - 0.1)}>
        −
      </button>
      <input
        type="range"
        aria-label="Zoom"
        aria-valuetext={`${Math.round(crop.zoom * 100)}%`}
        min={1}
        max={MAX_ZOOM}
        step={0.01}
        value={crop.zoom}
        onChange={(e) => show({ ...crop, zoom: Number(e.target.value) })}
        onPointerUp={() => save()}
        onKeyUp={() => save()}
        onBlur={() => save()}
      />
      <button className="sb-icon-btn" aria-label="Zoom in" title="Zoom in (+)" disabled={crop.zoom >= MAX_ZOOM} onClick={() => zoomTo(crop.zoom + 0.1)}>
        +
      </button>
      <output>{Math.round(crop.zoom * 100)}%</output>
      <span className="sb-bar-sep" aria-hidden="true" />
      {/* On every screen size at once, so it is only offered where the page is designed. */}
      {b.type === "image" && bp === "desktop" && (
        <button className="sb-status-btn" title="On every screen size" onClick={() => useEditor.getState().updateProps(b.id, { fit: b.props.fit === false })}>
          {b.props.fit === false ? "Show whole picture" : "Fill the block"}
        </button>
      )}
      <button className="sb-status-btn" disabled={crop.x === 50 && crop.y === 50} onClick={() => save({ ...crop, x: 50, y: 50 })}>
        Centre
      </button>
      <button className="sb-status-btn" disabled={!hasOwnCrop(b, bp)} title={bp === "desktop" ? undefined : `${DEVICE_NAME[bp]} follows desktop again`} onClick={reset}>
        {bp === "desktop" ? "Reset" : "Same as desktop"}
      </button>
      <button className="sb-btn sb-btn--primary sb-btn--sm" onClick={stop}>
        Done
      </button>
    </div>
  );
}
