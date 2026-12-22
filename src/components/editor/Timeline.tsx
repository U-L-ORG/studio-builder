"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { labelsFor } from "@/lib/blocks";
import type { Block } from "@/lib/schema";
import { flatten, findBlock } from "@/lib/tree";
import { PROPS, clipEnd, sortKeys, triggerLabel, valueAt, type Motion, type Track } from "@/lib/motion/model";
import { stagesIn } from "@/lib/motion/dom";
import { build } from "@/lib/motion/player";
import { useEditor } from "@/store/editor";
import { useMotion } from "@/store/motion";
import { Icon } from "./icons";

const MIN_CLIP = 50;
const snap = (ms: number) => Math.round(ms / 10) * 10;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const animated = (root: Block) => flatten(root).filter((b) => b.motion && !b.hidden && b.motion.tracks.length);

/** Whole timeline in ms: every clip, with a little room to drag into. */
function lengthOf(blocks: Block[]) {
  const end = Math.max(0, ...blocks.map((b) => clipEnd(b.motion!) + b.motion!.staggerMs * Math.max(0, b.children.length - 1)));
  return { end, length: Math.max(1200, Math.ceil((end + 200) / 200) * 200) };
}

/**
 * Motion workspace: one clip per animated block, its keyframes when selected, and a playhead that poses the canvas.
 * `hidden`: out of sight but still mounted, because it also plays a preset on the canvas when one is picked.
 */
export function Timeline({ hidden = false }: { hidden?: boolean }) {
  const root = useEditor((s) => s.page.root);
  const readOnly = useEditor((s) => s.readOnly);
  const selection = useEditor((s) => s.selection);
  const { select, setMotion } = useEditor.getState();
  const { playing, loop, speed, key } = useMotion();
  const { set } = useMotion.getState();
  const blocks = useMemo(() => animated(root), [root]);
  const labels = useMemo(() => labelsFor(root), [root]);
  const { end, length } = useMemo(() => lengthOf(blocks), [blocks]);
  const lanes = useRef<HTMLDivElement>(null);
  // While dragging, the new clip is only shown here; letting go saves it as one undo step.
  const [draft, setDraft] = useState<{ id: string; motion: Motion } | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  usePose(root, end || length, !hidden);
  // Hidden, there is no playhead to put back: stop, so the canvas isn't left mid-animation.
  useEffect(() => {
    if (hidden) useMotion.getState().set({ time: 0, playing: false, key: null });
  }, [hidden]);

  const toggle = () => {
    const m = useMotion.getState();
    if (!blocks.length) return;
    set({ playing: !m.playing, time: !m.playing && m.time >= end ? 0 : m.time });
  };
  const toggleRef = useRef(toggle);
  toggleRef.current = toggle;
  useEffect(() => {
    if (hidden) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.code !== "Space" || t?.closest("input, textarea, select, button, a, [contenteditable], dialog, [role=slider]")) return;
      e.preventDefault();
      toggleRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hidden]);

  const pct = (ms: number) => `${(ms / length) * 100}%`;
  const msAt = (x: number) => {
    const r = lanes.current!.getBoundingClientRect();
    return ((x - r.left) / r.width) * length;
  };
  /** Follow the pointer from here until it is let go. */
  const drag = (e: React.PointerEvent, move: (ms: number) => void, done?: () => void) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).focus({ preventScroll: true });
    const onMove = (ev: PointerEvent) => move(msAt(ev.clientX));
    const up = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      done?.();
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };
  const editing = (b: Block, e: React.PointerEvent, change: (m: Motion, ms: number, from: number) => Motion) => {
    if (readOnly || b.locked) return;
    const from = msAt(e.clientX);
    const base = b.motion!;
    drag(
      e,
      (ms) => {
        const next = { id: b.id, motion: { ...change(base, ms, from), preset: undefined } };
        draftRef.current = next;
        setDraft(next);
      },
      () => {
        const d = draftRef.current;
        setDraft(null);
        if (d) setMotion([d.id], d.motion);
      },
    );
  };
  const scrub = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const go = (ms: number) => set({ time: snap(clamp(ms, 0, length)), playing: false });
    go(msAt(e.clientX));
    drag(e, go);
  };
  const putTrack = (b: Block, prop: Track["prop"], keys: Track["keys"]) => {
    const tracks = b.motion!.tracks.map((t) => (t.prop === prop ? { ...t, keys } : t)).filter((t) => t.keys.length);
    setMotion([b.id], tracks.length ? { ...b.motion!, preset: undefined, tracks } : undefined);
  };
  const addKey = (b: Block, track: Track, ms: number) => {
    const m = b.motion!;
    const t = clamp(Math.round(((ms - (m.trigger === "scroll" ? 0 : m.delayMs)) / m.durationMs) * 1000) / 1000, 0, 1);
    if (readOnly || b.locked || track.keys.some((k) => Math.abs(k.t - t) < 0.005)) return;
    const step = PROPS[track.prop].step;
    const v = Math.round(valueAt(track, t, m.easing) / step) * step;
    const keys = sortKeys([...track.keys, { t, v: Math.round(v * 1000) / 1000 }]);
    putTrack(b, track.prop, keys);
    set({ key: { block: b.id, prop: track.prop, index: keys.findIndex((k) => k.t === t) } });
  };

  const picked = key && blocks.find((b) => b.id === key.block);
  const pickedTrack = picked?.motion?.tracks.find((t) => t.prop === key!.prop);
  const pickedKey = pickedTrack?.keys[key!.index];
  const step = length <= 2000 ? 200 : length <= 6000 ? 500 : 1000;
  const ticks = Array.from({ length: Math.floor(length / step) }, (_, i) => i * step);

  return (
    <section id="sb-timeline" className="sb-timeline" aria-label="Timeline" hidden={hidden}>
      <header className="sb-tl-bar">
        <button className="sb-tl-play" aria-label={playing ? "Pause" : "Play"} title="Play or pause (Space)" disabled={!blocks.length} onClick={toggle}>
          <Icon name={playing ? "pause" : "play"} size={14} />
        </button>
        <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Back to the start" title="Back to the start" onClick={() => set({ time: 0, playing: false })}>
          <Icon name="start" size={14} />
        </button>
        <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Loop" title="Loop" aria-pressed={loop} data-on={loop || undefined} onClick={() => set({ loop: !loop })}>
          <Icon name="loop" size={14} />
        </button>
        <Clock end={end} />
        <select className="sb-tl-speed" aria-label="Playback speed" value={speed} onChange={(e) => set({ speed: Number(e.target.value) })}>
          {[0.25, 0.5, 1, 2].map((s) => (
            <option key={s} value={s}>
              {s}×
            </option>
          ))}
        </select>
        <div style={{ flex: 1 }} />
        {picked && pickedTrack && pickedKey ? (
          <div className="sb-tl-key">
            <span>
              {PROPS[pickedTrack.prop].label} at {((pickedKey.t * picked.motion!.durationMs + (picked.motion!.trigger === "scroll" ? 0 : picked.motion!.delayMs)) / 1000).toFixed(2)} s
            </span>
            <input
              key={`${key!.block}${key!.prop}${key!.index}${pickedKey.v}`}
              type="number"
              aria-label="Keyframe value"
              defaultValue={pickedKey.v}
              min={PROPS[pickedTrack.prop].min}
              max={PROPS[pickedTrack.prop].max}
              step={PROPS[pickedTrack.prop].step}
              disabled={readOnly || picked.locked}
              onBlur={(e) => {
                const d = PROPS[pickedTrack.prop];
                const v = clamp(Number(e.target.value), d.min, d.max);
                if (e.target.value !== "" && Number.isFinite(v) && v !== pickedKey.v) putTrack(picked, pickedTrack.prop, pickedTrack.keys.map((k, i) => (i === key!.index ? { ...k, v } : k)));
              }}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            <button
              className="sb-icon-btn sb-icon-btn--sm"
              aria-label="Delete keyframe"
              disabled={readOnly || picked.locked}
              onClick={() => {
                putTrack(picked, pickedTrack.prop, pickedTrack.keys.filter((_, i) => i !== key!.index));
                set({ key: null });
              }}
            >
              <Icon name="trash" size={14} />
            </button>
          </div>
        ) : (
          <span className="sb-hint">{blocks.length ? "Double-click a property row to add a keyframe" : ""}</span>
        )}
      </header>

      {!blocks.length ? (
        <div className="sb-tl-empty">
          <strong>Nothing moves yet</strong>
          <span>Select a block and choose a preset on the left, or drag one onto a block.</span>
        </div>
      ) : (
        <div className="sb-tl-scroll">
          <div className="sb-tl-grid">
            <div className="sb-tl-names">
              <div className="sb-tl-ruler" />
              {blocks.map((b) => {
                const open = selection.includes(b.id);
                return (
                  <div key={b.id}>
                    <button className="sb-tl-name" aria-pressed={open} onClick={() => select(b.id)}>
                      <span>{labels.get(b.id) ?? b.type}</span>
                      <small>{triggerLabel(b.motion!.trigger)}</small>
                    </button>
                    {open &&
                      b.motion!.tracks.map((t) => (
                        <div key={t.prop} className="sb-tl-prop">
                          <span>{PROPS[t.prop].label}</span>
                          <button
                            className="sb-icon-btn sb-icon-btn--sm"
                            aria-label={`Add a ${PROPS[t.prop].label} keyframe at the playhead`}
                            title="Add a keyframe at the playhead"
                            disabled={readOnly || b.locked}
                            onClick={() => addKey(b, t, useMotion.getState().time)}
                          >
                            <Icon name="plus" size={12} />
                          </button>
                        </div>
                      ))}
                  </div>
                );
              })}
            </div>
            <div className="sb-tl-lanes" ref={lanes}>
              <div className="sb-tl-ruler" onPointerDown={scrub}>
                {ticks.map((t) => (
                  <span key={t} style={{ left: pct(t) }}>
                    {(t / 1000).toFixed(1).replace(/\.0$/, "")}
                  </span>
                ))}
              </div>
              {blocks.map((b) => {
                const m = draft?.id === b.id ? draft.motion : b.motion!;
                const open = selection.includes(b.id);
                const scroll = m.trigger === "scroll";
                const start = scroll ? 0 : m.delayMs;
                const name = labels.get(b.id) ?? b.type;
                const fixed = readOnly || !!b.locked;
                return (
                  <div key={b.id}>
                    <div className="sb-tl-lane" data-open={open || undefined}>
                      <div
                        className="sb-tl-clip"
                        data-selected={open || undefined}
                        data-fixed={fixed || scroll || undefined}
                        role="slider"
                        tabIndex={0}
                        aria-label={`${name} animation start`}
                        aria-valuemin={0}
                        aria-valuemax={length}
                        aria-valuenow={start}
                        aria-valuetext={`Starts at ${start} ms, lasts ${m.durationMs} ms`}
                        style={{ left: pct(start), width: pct(m.durationMs) }}
                        onKeyDown={(e) => {
                          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                          if (!d || fixed || scroll) return;
                          e.preventDefault();
                          e.stopPropagation();
                          setMotion([b.id], { ...m, preset: undefined, delayMs: Math.max(0, m.delayMs + d * (e.shiftKey ? 100 : 10)) });
                        }}
                        onPointerDown={(e) => {
                          select(b.id);
                          if (!scroll) editing(b, e, (base, ms, from) => ({ ...base, delayMs: Math.max(0, snap(base.delayMs + ms - from)) }));
                        }}
                      >
                        <span>{scroll ? "Follows the scroll" : `${m.durationMs} ms`}</span>
                        {!fixed && !scroll && (
                          <i className="sb-tl-edge" title="Drag to change the duration" onPointerDown={(e) => (select(b.id), editing(b, e, (base, ms, from) => ({ ...base, durationMs: Math.max(MIN_CLIP, snap(base.durationMs + ms - from)) })))} />
                        )}
                      </div>
                    </div>
                    {open &&
                      m.tracks.map((t) => (
                        <div key={t.prop} className="sb-tl-track" onDoubleClick={(e) => addKey(b, t, msAt(e.clientX))}>
                          <div className="sb-tl-span" style={{ left: pct(start + t.keys[0].t * m.durationMs), width: pct((t.keys[t.keys.length - 1].t - t.keys[0].t) * m.durationMs) }} />
                          {t.keys.map((k, i) => {
                            const at = Math.round(start + k.t * m.durationMs);
                            const moveTo = (base: Track, to: number) => {
                              const lo = i ? base.keys[i - 1].t + 0.01 : 0;
                              const hi = i < base.keys.length - 1 ? base.keys[i + 1].t - 0.01 : 1;
                              return base.keys.map((x, j) => (j === i ? { ...x, t: Math.round(clamp(to, Math.min(lo, hi), Math.max(lo, hi)) * 1000) / 1000 } : x));
                            };
                            return (
                              <button
                                key={i}
                                className="sb-tl-diamond"
                                aria-label={`${PROPS[t.prop].label} ${k.v}${PROPS[t.prop].unit} at ${at} ms. Arrow keys move it, Delete removes it.`}
                                title={`${k.v}${PROPS[t.prop].unit} · ${at} ms`}
                                aria-pressed={key?.block === b.id && key.prop === t.prop && key.index === i}
                                style={{ left: pct(at) }}
                                onFocus={() => set({ key: { block: b.id, prop: t.prop, index: i } })}
                                onDoubleClick={(e) => e.stopPropagation()}
                                onPointerDown={(e) => {
                                  editing(b, e, (base, ms) => ({
                                    ...base,
                                    tracks: base.tracks.map((x) => (x.prop === t.prop ? { ...x, keys: moveTo(x, (snap(ms) - start) / base.durationMs) } : x)),
                                  }));
                                }}
                                onKeyDown={(e) => {
                                  if (fixed) return;
                                  const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                                  if (d) putTrack(b, t.prop, moveTo(t, k.t + (d * (e.shiftKey ? 100 : 10)) / m.durationMs));
                                  else if (e.key === "Delete" || e.key === "Backspace") {
                                    putTrack(b, t.prop, t.keys.filter((_, j) => j !== i));
                                    set({ key: null });
                                  } else return;
                                  e.preventDefault();
                                  e.stopPropagation();
                                }}
                              />
                            );
                          })}
                        </div>
                      ))}
                  </div>
                );
              })}
              <Playhead length={length} onGrab={scrub} />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function Clock({ end }: { end: number }) {
  const time = useMotion((s) => s.time);
  return (
    <span className="sb-tl-clock">
      <strong>{(time / 1000).toFixed(2)} s</strong> of {(end / 1000).toFixed(2)} s
    </span>
  );
}

function Playhead({ length, onGrab }: { length: number; onGrab: (e: React.PointerEvent) => void }) {
  const time = useMotion((s) => s.time);
  const { set } = useMotion.getState();
  return (
    <div
      className="sb-tl-playhead"
      role="slider"
      tabIndex={0}
      aria-label="Playhead"
      aria-valuemin={0}
      aria-valuemax={length}
      aria-valuenow={Math.round(time)}
      aria-valuetext={`${(time / 1000).toFixed(2)} seconds`}
      style={{ left: `${(Math.min(time, length) / length) * 100}%` }}
      onPointerDown={onGrab}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        e.stopPropagation();
        set({ playing: false, time: clamp(time + d * (e.shiftKey ? 100 : 10), 0, length) });
      }}
    />
  );
}

/** Put the canvas in the pose the playhead points at, and move the playhead while playing. */
function usePose(root: Block, end: number, canLoop: boolean) {
  const bp = useEditor((s) => s.breakpoint);
  const posed = useMotion((s) => s.time > 0 || s.playing);
  const playing = useMotion((s) => s.playing);

  useEffect(() => {
    const canvas = document.querySelector(".sb-canvas");
    if (!posed || !canvas) return;
    const anims = stagesIn(canvas, root).flatMap((s) => build(s.clip, s.targets));
    const pose = (t: number) => anims.forEach(({ a }) => (a.currentTime = t));
    pose(useMotion.getState().time);
    const off = useMotion.subscribe((s, p) => s.time !== p.time && pose(s.time));
    return () => {
      off();
      anims.forEach(({ a }) => a.cancel());
    };
  }, [root, bp, posed]);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const { time, speed, loop, set } = useMotion.getState();
      const t = time + (now - last) * speed;
      last = now;
      if (t < end) set({ time: t });
      else if (loop && canLoop) set({ time: 0 });
      else return set({ time: 0, playing: false });
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing, end, canLoop]);

  // Leaving the workspace puts every block back.
  useEffect(() => () => useMotion.getState().set({ time: 0, playing: false, key: null }), []);
}

/** The selected blocks, if any can be animated. */
export const selectedBlocks = (): Block[] => {
  const { page, selection } = useEditor.getState();
  return selection.map((id) => findBlock(page.root, id)).filter((b): b is Block => !!b && b.id !== page.root.id);
};
