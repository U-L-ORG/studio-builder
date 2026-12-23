"use client";

import type { Block } from "@/lib/schema";
import { PAGE_TRANSITIONS, TEXT_FX, TEXT_FX_DEFAULT_STEP, byWord, pageTransitionOf, playsOnce, textFxOf } from "@/lib/motion/textfx";
import { useEditor } from "@/store/editor";
import { NumberField, Segmented } from "./controls";
import { useFxReplay } from "@/store/fx";
import { Icon } from "./icons";
import { MotionOff } from "./EffectsPanel";

/** Motion tab of a Heading or Text: the text effect. Plays in Preview and on the published site. */
export function TextEffectSettings({ b }: { b: Block }) {
  const updateProps = useEditor((s) => s.updateProps);
  const play = useFxReplay((s) => s.play);
  if (b.type !== "heading" && b.type !== "text") return null;
  const fx = textFxOf(b);
  const off = !!b.locked;
  return (
    <section className="sb-section">
      <h3 className="sb-section-title">Text effect</h3>
      <label className="sb-field">
        <span>Effect</span>
        <select
          value={fx?.kind ?? ""}
          disabled={off}
          onChange={(e) => {
            const v = e.target.value;
            updateProps(b.id, v ? { textFx: v, textFxStep: undefined } : { textFx: undefined, textFxStep: undefined, textFxTrigger: undefined });
            if (v) play(b.id);
          }}
        >
          <option value="">None</option>
          {TEXT_FX.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {fx && !playsOnce(fx.kind) && (
        <>
          <button className="sb-btn" style={{ alignSelf: "flex-start" }} onClick={() => play(b.id)}>
            <Icon name="play" size={12} /> Play on the canvas
          </button>
          <p className="sb-hint">{TEXT_FX.find((x) => x.id === fx.kind)!.hint}. Visitors who ask for reduced motion see it without the movement.</p>
        </>
      )}
      {fx && playsOnce(fx.kind) && (
        <>
          <Segmented
            label="Starts"
            value={fx.trigger}
            disabled={off}
            options={[
              { value: "inView", label: "On scroll" },
              { value: "load", label: "On open" },
            ]}
            onChange={(v) => updateProps(b.id, { textFxTrigger: v })}
          />
          <NumberField
            label={byWord(fx.kind) ? "Per word" : "Per letter"}
            value={fx.step}
            min={5}
            max={1000}
            step={5}
            unit="ms"
            disabled={off}
            onChange={(v) => v !== undefined && updateProps(b.id, { textFxStep: v === TEXT_FX_DEFAULT_STEP[fx.kind] ? undefined : v })}
          />
          <button className="sb-btn" style={{ alignSelf: "flex-start" }} onClick={() => play(b.id)}>
            <Icon name="play" size={12} /> Play on the canvas
          </button>
          <p className="sb-hint">Plays once, in Preview and on the published site{fx.trigger === "inView" ? ", when the text scrolls into view" : ", when the page opens"}. Visitors who ask for reduced motion see the text straight away.</p>
          <MotionOff />
        </>
      )}
    </section>
  );
}

/** Shown with nothing selected: how this page appears when a visitor arrives on it. */
export function PageTransitionSettings() {
  const root = useEditor((s) => s.page.root);
  const readOnly = useEditor((s) => s.readOnly);
  const updateProps = useEditor((s) => s.updateProps);
  const t = pageTransitionOf(root);
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">Page transition</h3>
      <Segmented
        label="When it opens"
        value={t?.kind ?? "none"}
        disabled={readOnly}
        options={PAGE_TRANSITIONS.map((p) => ({ value: p.id, label: p.label }))}
        onChange={(v) => updateProps(root.id, { transition: v === "none" ? undefined : v })}
      />
      {t && <NumberField label="Length" value={t.ms} min={100} max={3000} step={50} unit="ms" disabled={readOnly} onChange={(v) => v !== undefined && updateProps(root.id, { transitionMs: v })} />}
      <p className="sb-hint">Plays when a visitor arrives on this page. Try it in Preview. Off for visitors who ask for reduced motion.</p>
    </section>
  );
}
