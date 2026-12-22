"use client";

import { useEffect, useRef, useState } from "react";
import { pageBg, pageTheme } from "@/lib/page-color";
import { colorValue } from "@/lib/theme";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { ColorField } from "./controls";

/** The background colour of this page and of the whole site: in the Inspector with nothing selected, and in the canvas bar. */
export function PageBackgroundFields() {
  const root = useEditor((s) => s.page.root);
  const updateProps = useEditor((s) => s.updateProps);
  const theme = useProject((s) => s.project.theme);
  const setThemeColor = useProject((s) => s.setThemeColor);
  const own = pageBg(root);
  const swapped = !!pageTheme(theme, root).flippedFrom;
  const setPage = (v: string) => updateProps(root.id, { bg: v || undefined });
  const setSite = (v: string) => {
    const color = colorValue(v, theme);
    if (color) setThemeColor("background", color);
  };
  return (
    <>
      <ColorField label="This page" value={own} onChange={setPage} none={{ label: "Same as the whole site", color: theme.colors.background }} />
      <ColorField label="Whole site" value={theme.colors.background} onChange={setSite} allowNone={false} />
      {own && (
        <button
          className="sb-link"
          style={{ alignSelf: "flex-start" }}
          onClick={() => {
            setSite(own);
            setPage("");
          }}
        >
          Use this page&apos;s colour on the whole site
        </button>
      )}
      <p className="sb-hint">
        {swapped ? "The text colour was switched so it can be read on this background. " : ""}
        Sections with their own background keep it.
      </p>
    </>
  );
}

export function PageBackgroundSettings() {
  const readOnly = useEditor((s) => s.readOnly);
  if (readOnly) return null;
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">Page background</h3>
      <PageBackgroundFields />
    </section>
  );
}

/** The colour button in the canvas bar. */
export function PageBackgroundButton() {
  const root = useEditor((s) => s.page.root);
  const readOnly = useEditor((s) => s.readOnly);
  const theme = useProject((s) => s.project.theme);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    // Capture, so Escape closes this without also clearing the selection.
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [open]);
  if (readOnly) return null;
  return (
    <div ref={box} className="sb-page-bg">
      <button ref={button} className="sb-icon-btn" aria-label="Page background colour" title="Page background colour" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="sb-swatch" style={{ background: pageTheme(theme, root).colors.background }} />
      </button>
      {open && (
        <div className="sb-page-bg-pop" role="dialog" aria-label="Page background">
          <h3 className="sb-section-title">Page background</h3>
          <PageBackgroundFields />
        </div>
      )}
    </div>
  );
}
