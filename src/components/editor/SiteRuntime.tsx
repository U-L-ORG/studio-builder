"use client";

import { playAnyway } from "@/lib/effects/css";
import { useFx } from "@/store/fx";
import { STICKY_CSS } from "@/lib/sticky";
import { useEffect, useMemo, type CSSProperties } from "react";
import { PAGE_ENTER_CSS, TEXT_FX_CSS } from "@/lib/motion/textfx";
import { fillVars, splitVars, type Effect } from "@/lib/data/app";
import { pageTheme, pageVars } from "@/lib/page-color";
import { looksOn, otherPage } from "@/lib/looks";
import { useUi } from "@/store/ui";
import { toastStyles } from "@/lib/widgets";
import { useEditor } from "@/store/editor";
import { useProject, useSite } from "@/store/project";
import { runEffects, startValues, useVars } from "@/store/vars";

/**
 * What visitors' clicks do, in Preview: site variables shown in text, and messages.
 * The exported site has the same behaviour in components/Site.tsx (lib/export/site.ts).
 */

/** Every variable's current value: its starting value, or what a click in Preview changed it to. */
export function useVarValues(): Record<string, string> {
  const vars = useSite((p) => p.variables);
  const changed = useVars((s) => s.changed);
  return useMemo(() => ({ ...startValues(vars), ...changed }), [vars, changed]);
}

/** Text with {{name}} placeholders filled from the variables. */
export function VarText({ text }: { text: string }) {
  const values = useVarValues();
  const parts = splitVars(text);
  if (parts.length === 1) return <>{text}</>;
  return <>{parts.map((p, i) => (i % 2 ? (values[p] ?? `{{${p}}}`) : p))}</>;
}

function applyStyle(el: HTMLElement, style: CSSProperties) {
  for (const [k, v] of Object.entries(style)) if (v !== undefined) (el.style as unknown as Record<string, string>)[k] = typeof v === "number" && !["zIndex", "lineHeight", "opacity"].includes(k) ? `${v}px` : String(v);
}

/** The theme the canvas is drawn with. */
function shownTheme() {
  const { project } = useProject.getState();
  const { root } = useEditor.getState().page;
  return useUi.getState().otherLook && looksOn(project, [root]) ? otherPage(root, project.theme).theme : pageTheme(project.theme, root);
}

/** Shows a message at the bottom of the window for a few seconds, announced to screen readers. */
export function showToast(text: string) {
  let region = document.getElementById("sb-site-toasts");
  if (!region) {
    region = document.createElement("div");
    region.id = "sb-site-toasts";
    region.setAttribute("role", "status");
    region.setAttribute("aria-live", "polite");
    // Above the editor's floating canvas bar.
    applyStyle(region, { ...toastStyles.region, bottom: 88 });
    const kf = document.createElement("style");
    kf.textContent = `${toastStyles.keyframes}\n@media (prefers-reduced-motion: reduce) { #sb-site-toasts > * { animation: none !important; } }`;
    region.appendChild(kf);
    document.body.appendChild(region);
  }
  // The site's theme, so the message looks like it will on the published site.
  for (const [k, v] of Object.entries(pageVars(shownTheme()))) region.style.setProperty(k, v);
  const t = document.createElement("div");
  applyStyle(t, toastStyles.toast);
  t.textContent = text;
  region.appendChild(t);
  setTimeout(() => t.remove(), toastStyles.duration);
}

/** Runs a button's messages and variable changes in Preview. */
export function useRunEffects() {
  return (effects: Effect[] | undefined) => {
    const vars = useProject.getState().project.variables;
    runEffects(effects, vars, (text) => {
      const values = { ...startValues(vars), ...useVars.getState().changed };
      showToast(fillVars(text, values));
    });
  };
}

/** Puts the text-effect and page-transition CSS in the page once (Preview needs the same rules as the export). */
export function useSiteMotionCss() {
  // On a computer with animations off, the person can ask to see them anyway.
  const anyway = useFx((s) => s.anyway);
  useEffect(() => {
    let el = document.getElementById("sb-site-motion");
    if (!el) {
      el = document.createElement("style");
      el.id = "sb-site-motion";
      document.head.appendChild(el);
    }
    const css = `${TEXT_FX_CSS}\n${PAGE_ENTER_CSS}\n${STICKY_CSS}`;
    const text = anyway ? playAnyway(css) : css;
    if (el.textContent !== text) el.textContent = text;
  }, [anyway]);
}
