"use client";

import { useEffect, useState } from "react";
import type { Breakpoint } from "@/lib/schema";
import { useEditor } from "@/store/editor";
import { useUi } from "@/store/ui";
import { DEVICE_NAME, DEVICE_WIDTH } from "./Canvas";
import { Icon } from "./icons";
import { PageBackgroundButton } from "./PageBackground";

const ZOOMS = [0.25, 0.5, 0.75, 1, 1.5];

/** Floating toolbar over the canvas: undo, device, zoom, editor appearance, commands. */
export function CanvasBar({ zoom }: { zoom: number }) {
  const bp = useEditor((s) => s.breakpoint);
  const { undo, redo, setBreakpoint } = useEditor.getState();
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const preview = useEditor((s) => s.preview);
  const chosen = useUi((s) => s.zoom);
  const { setZoom, setPalette } = useUi.getState();
  const [theme, setTheme] = useEditorTheme();

  return (
    <div className="sb-canvas-bar" role="toolbar" aria-label="Canvas">
      {!preview && (
        <>
          <button className="sb-icon-btn" aria-label="Undo" title="Undo (⌘Z)" disabled={!canUndo} onClick={undo}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
            </svg>
          </button>
          <button className="sb-icon-btn" aria-label="Redo" title="Redo (⇧⌘Z)" disabled={!canRedo} onClick={redo}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 14 5-5-5-5" />
              <path d="M20 9H10a6 6 0 0 0 0 12h3" />
            </svg>
          </button>
          <span className="sb-bar-sep" aria-hidden="true" />
        </>
      )}
      <div className="sb-bar-devices" role="group" aria-label="Device">
        {(Object.keys(DEVICE_WIDTH) as Breakpoint[]).map((d) => (
          <button key={d} className="sb-icon-btn" aria-label={`${DEVICE_NAME[d]}, ${DEVICE_WIDTH[d]} pixels`} title={`${DEVICE_NAME[d]} ${DEVICE_WIDTH[d]}`} aria-pressed={bp === d} onClick={() => setBreakpoint(d)}>
            <Icon name={d} size={17} />
          </button>
        ))}
      </div>
      {!preview && (
        <>
          <span className="sb-bar-sep" aria-hidden="true" />
          <select className="sb-bar-zoom" aria-label="Zoom" value={chosen ?? "fit"} onChange={(e) => setZoom(e.target.value === "fit" ? null : Number(e.target.value))}>
            <option value="fit">{chosen ? "Fit" : `Fit · ${Math.round(zoom * 100)}%`}</option>
            {ZOOMS.map((z) => (
              <option key={z} value={z}>
                {z * 100}%
              </option>
            ))}
          </select>
          <PageBackgroundButton />
          <button
            className="sb-icon-btn"
            aria-label={theme === "dark" ? "Switch the editor to light mode" : "Switch the editor to dark mode"}
            title="Editor appearance (doesn't change the site)"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
              </svg>
            )}
          </button>
          <button className="sb-status-btn" title="Commands" onClick={() => setPalette(true)}>
            Commands <kbd>⌘K</kbd>
          </button>
        </>
      )}
    </div>
  );
}

/** Dark until the person picks light. Only their own choice is remembered. */
function useEditorTheme() {
  const [theme, set] = useState<"light" | "dark">("dark");
  useEffect(() => {
    // app/layout.tsx applied the saved choice before the first paint.
    if (document.documentElement.dataset.theme === "light") set("light");
  }, []);
  const choose = (t: "light" | "dark") => {
    set(t);
    document.documentElement.dataset.theme = t;
    localStorage.setItem("sb:appearance", t);
  };
  return [theme, choose] as const;
}
