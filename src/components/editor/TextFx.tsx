"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FORCED_CSS, byWord, followsScroll, fxPieces, playsOnce, type TextFx } from "@/lib/motion/textfx";
import { fill } from "@/lib/effects/runtime";
import { useFxReplay } from "@/store/fx";
import { RichText } from "./RichText";
import { useSiteMotionCss } from "./SiteRuntime";

/** How long an effect takes to finish, for ending a replay. */
export function fxDuration(text: string, fx: TextFx): number {
  if (!playsOnce(fx.kind)) return followsScroll(fx.kind) ? 2600 : 5000;
  const units = fxPieces(text, fx.kind).reduce<number>((n, p) => n + (typeof p === "string" ? 0 : byWord(fx.kind) ? 1 : p.length), 0);
  return units * fx.step + (fx.kind === "typewriter" ? 150 : 900);
}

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
  // On the canvas nothing scrolls, so a replay of one that follows the scrollbar runs through by itself.
  useEffect(() => {
    if (!force || !followsScroll(fx.kind) || !ref.current) return;
    const words = fill(ref.current);
    const t0 = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      words.set(Math.min(1, (now - t0) / 2200));
      if (now - t0 < 2200) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [force, fx.kind]);
  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      style={style}
      data-textfx={fx.kind}
      data-in={(shown && playsOnce(fx.kind)) || undefined}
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
