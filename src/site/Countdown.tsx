"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { timeLeft, unitWord, untilChange, type Unit } from "./time-left";

export type CountdownProps = {
  className?: string;
  style?: CSSProperties;
  /** The moment it counts to, in milliseconds since 1970, so it is the same for visitors everywhere. */
  until: number;
  smallest: Unit;
  look: "boxes" | "accent" | "outline" | "clock" | "plain";
  /** Words used in place of the language's own. */
  words: Partial<Record<Unit, string>>;
  language: string;
  /** What visitors see once the time has come. */
  after: "message" | "zeros" | "hide";
  message: string;
  /** Numbers slide in when they change. */
  moves: boolean;
};

/** Counts down to a moment. The numbers appear once the page runs in the browser, because only it knows the time. */
export default function Countdown({ className, style, until, smallest, look, words, language, after, message, moves }: CountdownProps) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      // Wakes when a number changes, and at least once a minute in case the visitor's clock was put right.
      if (time < until) timer = setTimeout(tick, Math.min(60000, untilChange(until - time, smallest)));
    };
    tick();
    // Browsers slow timers down in tabs that aren't looked at.
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [until, smallest]);

  const over = now !== null && now >= until;
  if (over && after === "hide") return null;
  const parts = timeLeft(now === null ? 0 : until - now, smallest);
  return (
    <div className={className} style={{ ...style, "--cd-units": parts.length } as CSSProperties} data-countdown={look} data-moves={moves ? "" : undefined} data-wait={now === null ? "" : undefined}>
      {over && after === "message" ? (
        <p className="cd-over">{message}</p>
      ) : (
        <div className="cd-row" role="timer">
          {parts.map(({ unit, n }) => (
            <div key={unit} className="cd-unit">
              <span key={n} className="cd-n">
                {String(n).padStart(2, "0")}
              </span>{" "}
              <span className="cd-word">{now === null ? "\u00a0" : words[unit] || unitWord(language, unit, n)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
