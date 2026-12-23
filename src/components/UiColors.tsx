"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/cloud/ui";
import { DEFAULT_COLORS, UI_COLOR_SETS, chooseColors, followLogin, sameColors, useUiColors, type UiColors as Colors } from "@/lib/ui-colors";
import { cloudEnabled } from "@/lib/cloud/config";

/** Keeps the builder in the colours of whoever is logged in. */
export function UiColors() {
  useEffect(followLogin, []);
  return null;
}

/** Ready-made pairs, and a picker for each of the two colours. */
export function UiColorFields() {
  const colors = useUiColors((s) => s.colors);
  const save = useUiColors((s) => s.save);
  const set = (part: Partial<Colors>) => chooseColors({ ...colors, ...part });
  return (
    <div className="sb-stack">
      <div className="sb-ui-sets" role="group" aria-label="Ready-made colours">
        {UI_COLOR_SETS.map((s) => (
          <button key={s.name} type="button" aria-pressed={sameColors(s, colors)} onClick={() => chooseColors({ base: s.base, accent: s.accent })}>
            <span style={{ background: s.base }}>
              <i style={{ background: s.accent }} />
            </span>
            {s.name}
          </button>
        ))}
      </div>
      <div className="sb-row2">
        <UiColorInput label="Bars and panels" value={colors.base} onChange={(base) => set({ base })} />
        <UiColorInput label="Buttons" value={colors.accent} onChange={(accent) => set({ accent })} />
      </div>
      <p className={save === "error" ? "sb-error" : "sb-hint"} role={save === "error" ? "alert" : "status"}>
        {save === "error"
          ? "These colours are on this device, but couldn't be saved to your account. Check your connection and pick them again."
          : save === "saving"
            ? "Saving…"
            : save === "saved"
              ? "Saved to your account."
              : cloudEnabled
                ? "They follow your login to every device. Teammates keep their own."
                : "Kept in this browser."}
      </p>
      {!sameColors(colors, DEFAULT_COLORS) && (
        <button type="button" className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => chooseColors(DEFAULT_COLORS)}>
          Back to the standard colours
        </button>
      )}
    </div>
  );
}

function UiColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const type = (t: string) => {
    setText(t);
    const hex = t.trim().replace(/^#?/, "#").toLowerCase();
    if (/^#[0-9a-f]{6}$/.test(hex) && hex !== value) onChange(hex);
  };
  return (
    <div className="sb-field">
      <span>{label}</span>
      <div className="sb-color-custom">
        <input type="color" aria-label={`${label}: pick a colour`} value={value} onChange={(e) => onChange(e.target.value)} />
        <input className="sb-hex" aria-label={`${label}: hex colour`} value={text} onChange={(e) => type(e.target.value)} onBlur={() => setText(value)} />
      </div>
    </div>
  );
}

/** The same choice on its own, opened from the editor's More menu. */
export function UiColorsDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Builder colours" onClose={onClose}>
      <p className="sb-dialog-text">Only the builder changes, and only for you. Your sites keep their colours.</p>
      <UiColorFields />
    </Dialog>
  );
}
