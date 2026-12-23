"use client";

import { useEditor } from "@/store/editor";
import { useUi } from "@/store/ui";
import { LookButton } from "./Looks";
import { PageBackgroundButton } from "./PageBackground";

const ZOOMS = [0.25, 0.5, 0.75, 1, 1.5];

/** Floating over the canvas's corner: zoom, the page's background, commands. */
export function CanvasBar({ zoom }: { zoom: number }) {
  const preview = useEditor((s) => s.preview);
  const chosen = useUi((s) => s.zoom);
  const { setZoom, setPalette } = useUi.getState();
  if (preview) return null;
  return (
    <div className="sb-canvas-bar" role="toolbar" aria-label="Canvas">
      <select className="sb-bar-zoom" aria-label="Zoom" value={chosen ?? "fit"} onChange={(e) => setZoom(e.target.value === "fit" ? null : Number(e.target.value))}>
        <option value="fit">{chosen ? "Fit" : `Fit · ${Math.round(zoom * 100)}%`}</option>
        {ZOOMS.map((z) => (
          <option key={z} value={z}>
            {z * 100}%
          </option>
        ))}
      </select>
      <PageBackgroundButton />
      <LookButton />
      <button className="sb-status-btn" title="Commands" onClick={() => setPalette(true)}>
        Commands <kbd>⌘K</kbd>
      </button>
    </div>
  );
}
