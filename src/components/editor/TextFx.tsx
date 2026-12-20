"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { create } from "zustand";
import { fxPieces, type TextFx } from "@/lib/motion/textfx";
import { RichText } from "./RichText";
import { useSiteMotionCss } from "./SiteRuntime";

/** The Play button of the Text effect settings: which block replays on the canvas, and a count to restart it. */
export const useFxReplay = create<{ id: string | null; n: number; play: (id: string) => void; stop: () => void }>((set) => ({
  id: null,
  n: 0,
  play: (id) => set((s) => ({ id, n: s.n + 1 })),
  stop: () => set({ id: null }),
}));

/** How long an effect takes to finish, for ending a replay. */
export function fxDuration(text: string, fx: TextFx): number {
  const units = fxPieces(text, fx.kind).reduce<number>((n, p) => n + (typeof p === "string" ? 0 : fx.kind === "words" ? 1 : p.length), 0);
  return units * fx.step + (fx.kind === "words" ? 700 : 150);
}

/**
 * A replay asked for in the editor plays even when this computer asks for reduced motion:
 * the person pressed Play to see it. Visitors with that setting still see the text straight away.
 */
const FORCED_CSS = `[data-textfx][data-force] .fx-u { opacity: 1; }
[data-textfx="words"][data-force] .fx-u { animation: fx-word 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
[data-textfx="typewriter"][data-force] .fx-u { animation: fx-type 0.08s linear both; }`;

/**
 * A Heading or Text with a text effect, as visitors see it (Preview). It plays when the page opens or
 * when it scrolls into view, once, like components/TextFx.tsx in the exported site.
 * `force`: a replay from the Play button; it starts at once and ignores reduced motion.
 */
export function FxText({ as: Tag, text, style, fx, force }: { as: "h1" | "h2" | "h3" | "h4" | "p"; text: string; style: CSSProperties; fx: TextFx; force?: boolean }) {
  useSiteMotionCss();
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(fx.trigger === "load" || !!force);
  useEffect(() => {
    if (shown || !ref.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [shown]);
  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      style={style}
      data-textfx={fx.kind}
      data-in={shown || undefined}
      data-force={force || undefined}
    >
      {force && <style>{FORCED_CSS}</style>}
      <RichText text={text} fx={fx} />
    </Tag>
  );
}

/** On the canvas while editing: the replay of this block's effect, then nothing (the editable text comes back). */
export function useReplay(id: string, text: string, fx: TextFx | null): number | null {
  const replay = useFxReplay((s) => (s.id === id ? s.n : null));
  useEffect(() => {
    if (replay === null || !fx) return;
    const t = setTimeout(() => useFxReplay.getState().stop(), fxDuration(text, fx) + 400);
    return () => clearTimeout(t);
  }, [replay, text, fx]);
  return fx ? replay : null;
}
