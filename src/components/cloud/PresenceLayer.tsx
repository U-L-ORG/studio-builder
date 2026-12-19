"use client";

import { useEffect, useLayoutEffect, useState, type RefObject } from "react";
import { useComments } from "@/lib/cloud/comments";
import { setPresence, useLive } from "@/lib/cloud/live";
import { useEditor } from "@/store/editor";

type Box = { x: number; y: number; w: number; h: number };

/**
 * Drawn inside the page frame, in page pixels (the frame's zoom scales it):
 * collaborators' cursors and selections, and pins for blocks with open comments.
 * Also shares this person's cursor and selection.
 */
export function PresenceLayer({ frame, zoom }: { frame: RefObject<HTMLDivElement | null>; zoom: number }) {
  const pageId = useEditor((s) => s.page.id);
  const all = useLive((s) => s.peers);
  const peers = all.filter((p) => p.page === pageId);
  const comments = useComments((s) => s.list);
  const selection = useEditor((s) => s.selection);
  const bp = useEditor((s) => s.breakpoint);
  const root = useEditor((s) => s.page.root);
  const preview = useEditor((s) => s.preview);
  const [boxes, setBoxes] = useState<Map<string, Box>>(new Map());

  useEffect(() => setPresence({ selection }), [selection]);
  useEffect(() => setPresence({ bp }), [bp]);

  // Share the pointer position in page pixels.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      setPresence({ cursor: { x: Math.round((e.clientX - r.left) / zoom), y: Math.round((e.clientY - r.top) / zoom) } });
    };
    const leave = () => setPresence({ cursor: null });
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [frame, zoom]);

  const openPins = new Map<string, number>();
  for (const c of comments) if (c.blockId && !c.parentId && !c.resolved) openPins.set(c.blockId, (openPins.get(c.blockId) ?? 0) + 1);
  const watched = [...new Set([...peers.flatMap((p) => p.selection), ...openPins.keys()])];
  const watchKey = watched.join(",");

  // Measure the blocks others have selected or that have comments, relative to the frame.
  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const measure = () => {
      const fr = el.getBoundingClientRect();
      const next = new Map<string, Box>();
      for (const id of watched) {
        const b = el.querySelector(`[data-block-id="${CSS.escape(id)}"]`);
        if (!b) continue;
        const r = b.getBoundingClientRect();
        next.set(id, { x: (r.left - fr.left) / zoom, y: (r.top - fr.top) / zoom, w: r.width / zoom, h: r.height / zoom });
      }
      setBoxes(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchKey, root, bp, zoom, frame]);

  if (preview) return null;
  const focusBlock = useComments.getState().focusBlock;

  return (
    <div className="sb-presence-layer" aria-hidden="true">
      {peers.flatMap((p) =>
        p.selection.map((id) => {
          const b = boxes.get(id);
          return b ? (
            <div key={`${p.key}:${id}`} className="sb-peer-sel" style={{ left: b.x, top: b.y, width: b.w, height: b.h, ["--who" as string]: p.color }}>
              <span style={{ fontSize: 12 / zoom }}>{p.name}</span>
            </div>
          ) : null;
        }),
      )}
      {[...openPins].map(([id, n]) => {
        const b = boxes.get(id);
        return b ? (
          <button
            key={`pin:${id}`}
            className="sb-comment-pin"
            style={{ left: b.x + b.w, top: b.y, transform: `translate(-50%, -50%) scale(${1 / zoom})` }}
            tabIndex={-1}
            title={`${n} open comment${n === 1 ? "" : "s"}`}
            onClick={(e) => {
              e.stopPropagation();
              useEditor.getState().select(id);
              focusBlock(id);
            }}
          >
            {n}
          </button>
        ) : null;
      })}
      {peers
        .filter((p) => p.cursor && p.bp === bp)
        .map((p) => (
          <div key={`cur:${p.key}`} className="sb-peer-cursor" style={{ left: p.cursor!.x, top: p.cursor!.y, ["--who" as string]: p.color, transform: `scale(${1 / zoom})` }}>
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M1 1l5 14 2-6 6-2z" fill="var(--who)" stroke="white" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
            <span>{p.name}</span>
          </div>
        ))}
    </div>
  );
}
