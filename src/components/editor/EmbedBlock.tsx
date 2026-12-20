"use client";

import { useEffect, useRef, useState } from "react";
import type { Block } from "@/lib/schema";
import { EMBED_ALLOW, EMBED_SANDBOX, embedDoc, embedFrameStyle, embedOf, embedShellStyle } from "@/lib/embed";

/**
 * Embed block on the canvas and in Preview. Pasted code always runs in a sandboxed frame here, even when it is set to
 * run on the page in the published site, so it can never reach the builder. While editing, the frame doesn't take
 * clicks, so the block can be selected and moved; double-click it to use it (play a video, move a map), click
 * outside or press Escape to stop.
 */
export function EmbedBlock({ b, editable, fill }: { b: Block; editable: boolean; fill: boolean }) {
  const e = embedOf(b);
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const using = editable && live;
  useEffect(() => {
    if (!using) return;
    const out = (ev: PointerEvent) => {
      if (!box.current?.contains(ev.target as Node)) setLive(false);
    };
    const key = (ev: KeyboardEvent) => ev.key === "Escape" && setLive(false);
    // Clicks inside the frame never reach this page, so any pointerdown seen here is outside the embed's frame.
    document.addEventListener("pointerdown", out, true);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", out, true);
      document.removeEventListener("keydown", key);
    };
  }, [using]);
  const shell = embedShellStyle(b, fill);
  if (!e) {
    const bad = b.props.mode !== "html" && typeof b.props.url === "string" && b.props.url.trim();
    return (
      <div style={{ ...shell, display: "grid", placeItems: "center", padding: 12, textAlign: "center", background: "color-mix(in srgb, var(--fg) 6%, transparent)", color: "color-mix(in srgb, var(--fg) 60%, transparent)", fontSize: 13 }}>
        {editable ? (bad ? "This link can't be embedded. Use an https:// address or the service's <iframe> code." : "Paste a link or code in the inspector") : ""}
      </div>
    );
  }
  const frame = { ...embedFrameStyle, pointerEvents: editable && !live ? ("none" as const) : undefined };
  return (
    <div
      ref={box}
      style={{ ...shell, ...(using ? { outline: "2px solid var(--site-accent)", outlineOffset: -2 } : {}) }}
      onDoubleClick={editable ? (ev) => (ev.stopPropagation(), setLive(true)) : undefined}
      title={editable && !live ? "Double-click to use it (play, move the map)" : undefined}
    >
      {e.kind === "url" ? (
        <iframe src={e.src} title={e.title} style={frame} allow={EMBED_ALLOW} referrerPolicy="strict-origin-when-cross-origin" loading="lazy" tabIndex={editable && !live ? -1 : undefined} />
      ) : (
        <iframe srcDoc={embedDoc(e.html)} title={e.title} style={frame} sandbox={EMBED_SANDBOX} tabIndex={editable && !live ? -1 : undefined} />
      )}
      {using && (
        <span style={{ position: "absolute", left: 6, top: 6, padding: "2px 6px", borderRadius: 4, background: "var(--site-dark)", color: "var(--site-onDark)", fontSize: 11, pointerEvents: "none" }}>Using it · click outside or press Esc to stop</span>
      )}
      {editable && !using && e.kind === "html" && !e.isolated && (
        <span style={{ position: "absolute", right: 6, bottom: 6, padding: "2px 6px", borderRadius: 4, background: "var(--site-dark)", color: "var(--site-onDark)", fontSize: 11 }}>Runs on the page when published</span>
      )}
    </div>
  );
}
