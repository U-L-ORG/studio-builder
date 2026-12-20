"use client";

import type { Block } from "@/lib/schema";
import { HOVER_DEFAULT_MS, HOVER_TYPES, hoverOf } from "@/lib/hover";
import { useEditor } from "@/store/editor";
import { ColorField, NumberField, Toggle } from "./controls";

/** Style tab: how the block looks under the pointer or keyboard focus, and when pressed. Plays in Preview and on the published site. */
export function HoverSettings({ b, box }: { b: Block; box: boolean }) {
  const updateProps = useEditor((s) => s.updateProps);
  if (!HOVER_TYPES.has(b.type)) return null;
  const raw = (b.props.hover && typeof b.props.hover === "object" ? b.props.hover : {}) as Record<string, unknown>;
  const h = hoverOf(b);
  const disabled = !!b.locked;
  const set = (patch: Record<string, unknown>) => {
    const next: Record<string, unknown> = { ...raw, ...patch };
    for (const k of Object.keys(next)) if (next[k] === undefined || next[k] === "" || next[k] === false || next[k] === 0) delete next[k];
    updateProps(b.id, { hover: Object.keys(next).length ? next : undefined });
  };
  return (
    <section className="sb-section">
      <h3 className="sb-section-title">On hover</h3>
      {box && <ColorField label="Background" value={raw.bg} onChange={(v) => set({ bg: v })} />}
      <ColorField label="Text colour" value={raw.fg} onChange={(v) => set({ fg: v })} />
      {box && <ColorField label="Border colour" value={raw.border} onChange={(v) => set({ border: v })} />}
      {box && (
        <label className="sb-field">
          <span>Shadow</span>
          <select value={typeof raw.shadow === "string" ? raw.shadow : ""} disabled={disabled} onChange={(e) => set({ shadow: e.target.value || undefined })}>
            <option value="">None</option>
            <option value="sm">Soft</option>
            <option value="md">Medium</option>
            <option value="lg">Strong</option>
          </select>
        </label>
      )}
      <div className="sb-row2">
        <NumberField label="Lift" unit="px" min={0} max={40} value={raw.lift} placeholder="0" disabled={disabled} onChange={(v) => set({ lift: v })} />
        <NumberField label="Grow" unit="%" min={80} max={130} value={raw.scale} placeholder="100" disabled={disabled} onChange={(v) => set({ scale: v === 100 ? undefined : v })} />
      </div>
      <Toggle label="Shrink a little when pressed" hint="Also on phones, which can't hover" checked={raw.press === true} disabled={disabled} onChange={(v) => set({ press: v })} />
      {h && <NumberField label="Speed" unit="ms" min={0} max={2000} step={50} value={raw.ms} placeholder={String(HOVER_DEFAULT_MS)} disabled={disabled} onChange={(v) => set({ ms: v === HOVER_DEFAULT_MS ? undefined : v })} />}
      <p className="sb-hint">Try it in Preview. Keyboard focus shows the same look. Visitors who ask for reduced motion get the colours without the movement.</p>
      {h && !disabled && (
        <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => updateProps(b.id, { hover: undefined })}>
          Remove hover effect
        </button>
      )}
    </section>
  );
}
