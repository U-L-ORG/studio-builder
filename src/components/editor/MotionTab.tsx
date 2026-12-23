"use client";

import { useRef, useState } from "react";
import type { Block } from "@/lib/schema";
import { EASINGS, MOTION_PRESETS, PROPS, TRIGGERS, bezier, canStagger, cssEasing, easingName, type Easing, type Motion, type MotionProp, type Track } from "@/lib/motion/model";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { NumberField, Toggle } from "./controls";
import { applyMotion } from "./effect-items";

/** Inspector: how one block moves. */
export function MotionTab({ b }: { b: Block }) {
  const { setMotion } = useEditor.getState();
  const mode = useUi((s) => s.mode);
  const timelineHidden = useUi((s) => s.hiddenPanels.timeline);
  const mine = useProject((s) => s.project.motions);
  const [name, setName] = useState("");
  const [saved, setSaved] = useState("");
  const m = b.motion;
  const off = !!b.locked;

  if (!m)
    return (
      <div className="sb-stack">
        <p className="sb-hint">For your own movement, start with an animation and change its start, end and timing.</p>
        <button
          className="sb-btn sb-btn--primary"
          disabled={off}
          onClick={() => {
            useUi.getState().setMode("motion");
            applyMotion([b.id], MOTION_PRESETS[0].motion);
          }}
        >
          Add animation
        </button>
      </div>
    );

  const openTimeline = () => {
    useUi.getState().setMode("motion");
    useUi.getState().hidePanel("timeline", false);
  };
  const put = (patch: Partial<Motion>) => setMotion([b.id], { ...m, preset: undefined, ...patch });
  const putTrack = (t: Track) => put({ tracks: m.tracks.map((x) => (x.prop === t.prop ? t : x)) });
  const left = (Object.keys(PROPS) as MotionProp[]).filter((p) => !m.tracks.some((t) => t.prop === p));
  const title = m.preset ? (MOTION_PRESETS.find((p) => p.id === m.preset)?.name ?? mine.find((p) => p.id === m.preset)?.name ?? "Custom") : "Custom";

  return (
    <div className="sb-stack" style={{ gap: 20 }}>
      <div className="sb-motion-head">
        <div>
          <strong>{title}</strong>
          <small>
            {m.tracks.length} {m.tracks.length === 1 ? "property" : "properties"}
          </small>
        </div>
        {(mode !== "motion" || timelineHidden) && (
          <button className="sb-link" onClick={openTimeline}>
            Open timeline
          </button>
        )}
      </div>

      <section className="sb-section">
        <h3 className="sb-section-title">Trigger</h3>
        <div className="sb-chips" role="group" aria-label="Trigger">
          {TRIGGERS.map((t) => (
            <button key={t.value} disabled={off} aria-pressed={m.trigger === t.value} onClick={() => put({ trigger: t.value })}>
              {t.label}
            </button>
          ))}
        </div>
        {m.trigger === "inView" && <Toggle label="Play once" hint="Off: it plays again each time the block comes back into view" checked={m.once} disabled={off} onChange={(once) => put({ once })} />}
        {m.trigger === "scroll" && <p className="sb-hint">Moves as the block crosses the window, from the bottom to the top.</p>}
      </section>

      <section className="sb-section">
        <h3 className="sb-section-title">From → to</h3>
        {m.tracks.map((t) => (
          <FromTo key={t.prop} track={t} disabled={off} onChange={putTrack} onRemove={() => setMotion([b.id], m.tracks.length > 1 ? { ...m, preset: undefined, tracks: m.tracks.filter((x) => x !== t) } : undefined)} />
        ))}
        {left.length > 0 && (
          <select
            className="sb-input"
            aria-label="Add a property"
            value=""
            disabled={off}
            onChange={(e) => {
              const p = e.target.value as MotionProp;
              if (p) put({ tracks: [...m.tracks, { prop: p, keys: [{ t: 0, v: PROPS[p].from }, { t: 1, v: PROPS[p].rest }] }] });
            }}
          >
            <option value="">Add a property…</option>
            {left.map((p) => (
              <option key={p} value={p}>
                {PROPS[p].label}
              </option>
            ))}
          </select>
        )}
      </section>

      <section className="sb-section">
        <h3 className="sb-section-title">Timing</h3>
        {m.trigger !== "scroll" && (
          <>
            <NumberField label="Duration" value={m.durationMs} min={50} max={20000} step={10} unit="ms" disabled={off} onChange={(v) => v !== undefined && put({ durationMs: v })} />
            <NumberField label="Delay" value={m.delayMs} min={0} max={20000} step={10} unit="ms" disabled={off} onChange={(v) => put({ delayMs: v ?? 0 })} />
            {canStagger(b) && <NumberField label="Stagger" value={m.staggerMs} min={0} max={2000} step={10} unit="ms" disabled={off} onChange={(v) => put({ staggerMs: v ?? 0 })} />}
            {canStagger(b) && <p className="sb-hint">Stagger above 0 moves what&apos;s inside one after another, instead of the whole block.</p>}
          </>
        )}
        <EasingField value={m.easing} disabled={off} onChange={(easing) => put({ easing })} />
      </section>

      <section className="sb-section">
        <h3 className="sb-section-title">Reuse</h3>
        <form
          className="sb-inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            useProject.getState().saveMotion(name.trim(), m);
            setSaved(`“${name.trim()}” is in Motion → Mine.`);
            setName("");
          }}
        >
          <input className="sb-input" aria-label="Preset name" placeholder="Preset name" value={name} onChange={(e) => setName(e.target.value)} />
          <button className="sb-btn" type="submit" disabled={!name.trim()}>
            Save preset
          </button>
        </form>
        {saved && (
          <p className="sb-hint" role="status">
            {saved}
          </p>
        )}
        <button className="sb-btn sb-btn--danger" disabled={off} onClick={() => setMotion([b.id], undefined)}>
          Remove animation
        </button>
      </section>
      <p className="sb-hint">Visitors who ask their device for reduced motion see the block without it.</p>
    </div>
  );
}

/** First and last value of one property. Keys in between are edited on the timeline. */
function FromTo({ track: t, disabled, onChange, onRemove }: { track: Track; disabled: boolean; onChange: (t: Track) => void; onRemove: () => void }) {
  const d = PROPS[t.prop];
  const last = t.keys.length - 1;
  const field = (i: number, label: string) => (
    <input
      key={`${i}:${t.keys[i].v}`}
      type="number"
      aria-label={`${d.label} ${label}`}
      defaultValue={t.keys[i].v}
      min={d.min}
      max={d.max}
      step={d.step}
      disabled={disabled}
      onBlur={(e) => {
        const v = Math.min(d.max, Math.max(d.min, Number(e.target.value)));
        if (e.target.value !== "" && Number.isFinite(v) && v !== t.keys[i].v) onChange({ ...t, keys: t.keys.map((k, j) => (j === i ? { ...k, v } : k)) });
      }}
      onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
    />
  );
  return (
    <div className="sb-fromto">
      <span title={d.unit ? `In ${d.unit}` : undefined}>{d.label}</span>
      {field(0, "from")}
      <i aria-hidden="true">→</i>
      {last > 0 ? field(last, "to") : <button className="sb-btn sb-btn--sm" disabled={disabled} onClick={() => onChange({ ...t, keys: [...t.keys, { t: t.keys[0].t < 1 ? 1 : 0, v: d.rest }].sort((a, b) => a.t - b.t) })}>Add end</button>}
      <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${d.label}`} disabled={disabled} onClick={onRemove}>
        ×
      </button>
    </div>
  );
}

const SIZE = 96;
const PAD = 12;
/** Curves may overshoot by half the box, above and below. */
const PAD_Y = 56;
const px = (x: number) => PAD + x * SIZE;
const py = (y: number) => PAD_Y + (1 - y) * SIZE;

/** Curve with two handles to drag (or move with the arrow keys). */
function EasingField({ value, disabled, onChange }: { value: Easing; disabled: boolean; onChange: (e: Easing) => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const [draft, setDraft] = useState<Easing | null>(null);
  const e = draft ?? value;
  const name = easingName(e);
  const limit = (v: Easing): Easing => v.map((n, i) => Math.round(Math.min(i % 2 ? 1.5 : 1, Math.max(i % 2 ? -0.5 : 0, n)) * 100) / 100) as Easing;
  const grab = (h: 0 | 2) => (ev: React.PointerEvent) => {
    if (disabled) return;
    ev.preventDefault();
    let next = value;
    const move = (p: PointerEvent) => {
      const r = svg.current!.getBoundingClientRect();
      const s = (SIZE + PAD * 2) / r.width;
      next = [...next] as Easing;
      next[h] = ((p.clientX - r.left) * s - PAD) / SIZE;
      next[h + 1] = 1 - ((p.clientY - r.top) * s - PAD_Y) / SIZE;
      next = limit(next);
      setDraft(next);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      setDraft(null);
      if (next !== value) onChange(next);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };
  const handle = (h: 0 | 2) => (
    <g>
      <line x1={px(h ? 1 : 0)} y1={py(h ? 1 : 0)} x2={px(e[h])} y2={py(e[h + 1])} className="sb-curve-arm" />
      <circle
        cx={px(e[h])}
        cy={py(e[h + 1])}
        r="6"
        className="sb-curve-dot"
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={h ? "Curve end handle" : "Curve start handle"}
        aria-valuemin={0}
        aria-valuemax={1}
        aria-valuenow={e[h]}
        aria-valuetext={`${e[h]}, ${e[h + 1]}`}
        onPointerDown={grab(h)}
        onKeyDown={(ev) => {
          const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
          if (!d || disabled) return;
          ev.preventDefault();
          ev.stopPropagation();
          const n = [...value] as Easing;
          n[h] += d[0] * 0.05;
          n[h + 1] += d[1] * 0.05;
          onChange(limit(n));
        }}
      />
    </g>
  );
  const points = Array.from({ length: 41 }, (_, i) => `${px(i / 40)},${py(bezier(e, i / 40))}`).join(" ");
  return (
    <div className="sb-easing">
      <label className="sb-field">
        <span>Easing</span>
        <select value={name} disabled={disabled} onChange={(ev) => onChange(EASINGS.find((x) => x.name === ev.target.value)?.value ?? value)}>
          {EASINGS.map((x) => (
            <option key={x.name}>{x.name}</option>
          ))}
          {name === "Custom" && <option>Custom</option>}
        </select>
      </label>
      <svg ref={svg} viewBox={`0 0 ${SIZE + PAD * 2} ${SIZE + PAD_Y * 2}`} aria-label={`Easing curve ${cssEasing(e)}`}>
        <rect x={PAD} y={PAD_Y} width={SIZE} height={SIZE} className="sb-curve-box" />
        {handle(0)}
        {handle(2)}
        <polyline points={points} className="sb-curve-line" />
      </svg>
      <small className="sb-hint">{e.join(", ")}</small>
    </div>
  );
}
