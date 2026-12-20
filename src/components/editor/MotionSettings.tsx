"use client";

import type { Block } from "@/lib/schema";
import { PAGE_TRANSITIONS, TEXT_FX_DEFAULT_STEP, pageTransitionOf, textFxOf } from "@/lib/motion/textfx";
import { useEditor } from "@/store/editor";
import { NumberField, Segmented } from "./controls";
import { useFxReplay } from "./TextFx";
import { Icon } from "./icons";
import { useEffect, useState } from "react";

/** This computer asks for reduced motion (Windows: Animation effects off; Mac: Reduce motion on). */
function useReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** Motion tab of a Heading or Text: the text effect. Plays in Preview and on the published site. */
export function TextEffectSettings({ b }: { b: Block }) {
  const updateProps = useEditor((s) => s.updateProps);
  const play = useFxReplay((s) => s.play);
  const reduce = useReducedMotion();
  if (b.type !== "heading" && b.type !== "text") return null;
  const fx = textFxOf(b);
  const off = !!b.locked;
  return (
    <section className="sb-section">
      <h3 className="sb-section-title">Text effect</h3>
      <Segmented
        label="Effect"
        value={fx?.kind ?? "none"}
        disabled={off}
        options={[
          { value: "none", label: "None" },
          { value: "typewriter", label: "Typewriter" },
          { value: "words", label: "Words" },
        ]}
        onChange={(v) => updateProps(b.id, v === "none" ? { textFx: undefined, textFxStep: undefined, textFxTrigger: undefined } : { textFx: v, textFxStep: undefined })}
      />
      {fx && (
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
            label={fx.kind === "typewriter" ? "Per letter" : "Per word"}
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
          {reduce && (
            <p className="sb-hint" style={{ color: "var(--warn)" }}>
              This computer has animations turned off (Windows: Settings › Accessibility › Visual effects › Animation effects), so Preview shows the text without the effect, as those visitors see it. Play on the canvas still shows it.
            </p>
          )}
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
