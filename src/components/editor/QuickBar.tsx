"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Block } from "@/lib/schema";
import { blockDef } from "@/lib/blocks";
import { HEADING_SIZE, headingLevel } from "@/lib/styles";
import { colorValue } from "@/lib/theme";
import { findBlock } from "@/lib/tree";
import { canCrop, useCrop } from "@/store/crop";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { useBlockStyle } from "./block-style";
import { ColorChoices, FontOptions, WeightOptions } from "./controls";
import { Icon } from "./icons";
import { PhoneMenuButton } from "./MobileMenu";

/** Room above a block for its name and buttons, which stay visible. */
const ABOVE = 34;
const BELOW = 12;
const EDGE = 8;

/**
 * The settings used most, floating by the selection. `off`: something is being dragged.
 * It keeps out of the way while text is typed, a block is resized or a picture is moved.
 */
export function QuickBar({ off, settingsOpen, onSettings }: { off: boolean; settingsOpen: boolean; onSettings: () => void }) {
  const selection = useEditor((s) => s.selection);
  const root = useEditor((s) => s.page.root);
  const resizing = useEditor((s) => !!s.resizing);
  const cropping = useCrop((s) => !!s.id);
  const blocks = selection.map((id) => findBlock(root, id)).filter((b): b is Block => !!b);
  if (off || resizing || cropping || !blocks.length) return null;
  const single = blocks.length === 1 ? blocks[0] : null;
  const settingsLabel = settingsOpen ? "Close settings" : "All settings";
  return (
    <Floating ids={blocks.map((b) => b.id)}>
      {single ? <One key={single.id} b={single} /> : <Several count={blocks.length} />}
      <button className="sb-btn sb-btn--primary" aria-expanded={settingsOpen} aria-controls="sb-inspector" aria-label={settingsLabel} title={settingsLabel} onClick={onSettings}>
        <Icon name={settingsOpen ? "x" : "settings"} size={18} />
        <span>{settingsLabel}</span>
      </button>
    </Floating>
  );
}

/** Follows the blocks through scrolling, zooming and every change to the page. */
function Floating({ ids, children }: { ids: string[]; children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  const key = ids.join(",");
  useLayoutEffect(() => {
    const el = bar.current!;
    const area = el.parentElement!;
    let raf = 0;
    let last = "";
    const place = () => {
      const rects = key
        .split(",")
        .map((id) => area.querySelector(`.sb-canvas [data-block-id="${CSS.escape(id)}"]`))
        .filter((x): x is Element => !!x)
        .map((x) => x.getBoundingClientRect());
      const a = area.getBoundingClientRect();
      const top = Math.min(...rects.map((r) => r.top)) - a.top;
      const bottom = Math.max(...rects.map((r) => r.bottom)) - a.top;
      const left = Math.min(...rects.map((r) => r.left)) - a.left;
      const typing = !!area.querySelector("[data-editing]");
      const seen = rects.length > 0 && !typing && bottom > 0 && top < a.height;
      const h = el.offsetHeight;
      // Above the block; under it when there is no room; and over it when it fills the canvas.
      const above = top - ABOVE - h;
      const under = bottom + BELOW;
      const x = Math.max(EDGE, Math.min(left, a.width - el.offsetWidth - EDGE));
      // The canvas bar sits in the bottom right corner.
      const corner = area.querySelector<HTMLElement>(".sb-canvas-bar");
      const floor = corner && x + el.offsetWidth > corner.offsetLeft - EDGE ? corner.offsetTop : a.height;
      const y = Math.min(above >= EDGE - 2 ? above : under + h <= a.height - EDGE && bottom - top < a.height * 0.6 ? under : EDGE, floor - h - EDGE);
      const next = seen ? `${Math.round(x)},${Math.round(y)}` : "hidden";
      if (next !== last) {
        last = next;
        el.style.visibility = seen ? "visible" : "hidden";
        el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
        el.dataset.low = String(y > a.height / 2);
      }
      raf = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return (
    <div ref={bar} className="sb-quick" role="toolbar" aria-label="Quick settings">
      {children}
    </div>
  );
}

function One({ b }: { b: Block }) {
  const { duplicateSelected, removeSelected, patch, updateProps } = useEditor.getState();
  const def = blockDef(b.type);
  const { style, set } = useBlockStyle(b);
  const theme = useProject((s) => s.project.theme);
  const drawn = useDrawn(b);
  if (b.locked)
    return (
      <>
        <span className="sb-quick-note">
          <Icon name="lock" size={16} /> Locked
        </span>
        <button className="sb-quick-btn" onClick={() => patch(b.id, { locked: undefined })}>
          Unlock
        </button>
        <i />
      </>
    );
  const text = !!def?.style.includes("text");
  const words = text && !def?.container;
  // An icon-only control for blocks whose content lines up: headings, text, logos and the like.
  const align = def?.fields.find((f) => f.key === "align" && f.kind === "select" && f.options.length === 3);
  const at = String(b.props.align ?? "start");
  return (
    <>
      {text && (
        <select className="sb-quick-font" aria-label="Font" title="Font" value={typeof style.font === "string" ? style.font : ""} onChange={(e) => set({ font: e.target.value })}>
          {/* Without a font of its own: the one it is drawn in, by name. */}
          <FontOptions automatic={b.type === "heading" ? theme.headingFont : theme.bodyFont} />
        </select>
      )}
      {words && <Size size={typeof style.size === "number" ? style.size : drawn.size} onChange={(size) => set({ size })} />}
      {words && (
        <select className="sb-quick-weight" aria-label="Weight" title="Weight" value={String(style.weight ?? "")} onChange={(e) => set({ weight: e.target.value ? Number(e.target.value) : undefined })}>
          <WeightOptions />
        </select>
      )}
      {text && <i />}
      {text && <Colour label="Colour" value={style.color} drawn={drawn.color} onChange={(v) => set({ color: v })} />}
      {def?.style.includes("box") && !words && b.type !== "image" && b.type !== "video" && <Colour label={b.type === "divider" ? "Line" : "Background"} value={style.bg} onChange={(v) => set({ bg: v })} />}
      {b.type === "button" && <Colour label="Fill" value={style.bg} onChange={(v) => set({ bg: v })} />}
      {align && (
        <button
          className="sb-quick-btn"
          aria-label={`Align: ${at === "center" ? "centre" : at === "end" ? "right" : "left"}. Change`}
          title="Left, centre, right"
          onClick={() => updateProps(b.id, { align: at === "start" ? "center" : at === "center" ? "end" : "start" })}
        >
          <Icon name={`align${at}`} size={18} /> Align
        </button>
      )}
      <PhoneMenuButton b={b} />
      {canCrop(b) && (
        <button className="sb-quick-btn" title="Move or zoom the picture" onClick={() => useCrop.getState().start(b.id)}>
          <Icon name="cropMove" size={17} /> Move picture
        </button>
      )}
      <button className="sb-quick-btn" title="Effects and animations for this block" onClick={() => useUi.getState().setPanel("motion")}>
        <Icon name="motion" size={18} /> Motion
      </button>
      <i />
      <Common onCopy={duplicateSelected} onDelete={removeSelected} />
      <i />
    </>
  );
}

function Several({ count }: { count: number }) {
  const { duplicateSelected, removeSelected, alignSelected } = useEditor.getState();
  return (
    <>
      <span className="sb-quick-note">{count} selected</span>
      <i />
      {(["left", "center", "right"] as const).map((to) => (
        <button key={to} className="sb-quick-btn" title={`Line them up: ${to === "center" ? "centre" : to}`} onClick={() => alignSelected(to)}>
          {to === "left" ? "Left" : to === "center" ? "Centre" : "Right"}
        </button>
      ))}
      <i />
      <Common onCopy={duplicateSelected} onDelete={removeSelected} />
      <i />
    </>
  );
}

function Common({ onCopy, onDelete }: { onCopy: () => void; onDelete: () => void }) {
  return (
    <>
      <button className="sb-quick-btn" title="Duplicate (Ctrl+D)" onClick={onCopy}>
        <Icon name="copy" size={16} /> Duplicate
      </button>
      <button className="sb-quick-btn" data-danger title="Delete (Del)" onClick={onDelete}>
        <Icon name="trash" size={16} /> Delete
      </button>
    </>
  );
}

const MIN = 8;
const MAX = 200;

/** The size and colour a block's text has on the canvas, for what it has no setting of its own for. */
function useDrawn(b: Block): { size: number; color: string | undefined } {
  const [drawn, setDrawn] = useState<{ size: number; color: string | undefined }>({ size: 16, color: undefined });
  useEffect(() => {
    const el = document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(b.id)}"]`);
    const inner = el?.querySelector("[data-inline-edit]") ?? el?.lastElementChild ?? el;
    if (!inner) return;
    const css = getComputedStyle(inner);
    // A heading's size is its desktop one, whatever device is shown.
    setDrawn({ size: b.type === "heading" ? HEADING_SIZE[headingLevel(b)].desktop : Math.round(parseFloat(css.fontSize)) || 16, color: css.color });
  }, [b]);
  return drawn;
}

/** Text size with a step down and up. */
function Size({ size: now, onChange }: { size: number; onChange: (v: number | undefined) => void }) {
  const go = (n: number) => {
    const next = Math.max(MIN, Math.min(MAX, Math.round(n)));
    if (Number.isFinite(next) && next !== now) onChange(next);
  };
  // Bigger steps for bigger text, so a headline doesn't take fifty clicks.
  const step = now >= 60 ? 4 : now >= 28 ? 2 : 1;
  return (
    <span className="sb-quick-size" role="group" aria-label="Text size">
      <button aria-label="Smaller" title="Smaller" disabled={now <= MIN} onClick={() => go(now - step)}>
        −
      </button>
      <input
        key={now}
        aria-label="Size in pixels"
        inputMode="numeric"
        defaultValue={now}
        onFocus={(e) => e.target.select()}
        onBlur={(e) => {
          const typed = parseFloat(e.target.value);
          e.target.value = String(now);
          go(typed);
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
      <button aria-label="Bigger" title="Bigger" disabled={now >= MAX} onClick={() => go(now + step)}>
        +
      </button>
    </span>
  );
}

function Colour({ label, value, drawn, onChange }: { label: string; value: unknown; /** Shown while no colour is picked. */ drawn?: string; onChange: (v: string) => void }) {
  const theme = useProject((s) => s.project.theme);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const v = typeof value === "string" ? value : "";
  const resolved = v ? colorValue(v, theme) : undefined;
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    // Capture, so Escape closes this without also clearing the selection.
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      box.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", away, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [open]);
  return (
    <div ref={box} className="sb-quick-color">
      <button className="sb-quick-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="sb-swatch" data-none={(!v && !drawn) || undefined} style={{ background: resolved ?? drawn }} />
        {label}
      </button>
      {open && (
        <div className="sb-quick-pop" role="dialog" aria-label={label}>
          <ColorChoices value={v} resolved={resolved} onChange={onChange} onDone={() => setOpen(false)} />
          {v && (
            <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => (onChange(""), setOpen(false))}>
              Back to automatic
            </button>
          )}
        </div>
      )}
    </div>
  );
}
