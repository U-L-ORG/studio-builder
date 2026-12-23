import type { CSSProperties } from "react";
import type { CountdownProps } from "@/site/Countdown";
import { clockIn } from "@/site/hours";
import { UNITS, unitWord, type Unit } from "@/site/time-left";
import { DEFAULT_TIME_ZONE, dateLanguage, ownWords, validTimeZone, type WordField } from "./business";
import type { Block } from "./schema";
import { boxStyle, num, str, styleOf, textStyle } from "./styles";
import type { SiteTheme } from "./theme";
import { siteWords } from "./words";

/** The countdown block: src/site/Countdown.tsx draws it in the editor and the export; this turns its props into what that needs. */

/** The moment a clock in `timeZone` shows "2026-12-31T20:00". Null when it isn't a date and time. */
export function momentIn(timeZone: string, local: string): number | null {
  const wall = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(local) ? Date.parse(`${local.slice(0, 16)}Z`) : NaN;
  if (Number.isNaN(wall)) return null;
  const ahead = (t: number) => {
    const c = clockIn(timeZone, new Date(t));
    return Date.parse(`${c.date}T00:00:00Z`) + c.minutes * 60000 - t;
  };
  // The second pass is for a guess on the other side of a change to or from summer time.
  return wall - ahead(wall - ahead(wall));
}

/** Where a new countdown starts: two weeks from today, at 20:00. */
export const startDate = (now = new Date()): string => `${new Date(now.getTime() + 14 * 86400000).toISOString().slice(0, 10)}T20:00`;

export const countdownEnd = (b: Block): number | null => momentIn(validTimeZone(b.props.timeZone) ? b.props.timeZone : DEFAULT_TIME_ZONE, str(b.props.until));

const oneOf = <T extends string>(v: unknown, all: readonly T[], fallback: T): T => (all.includes(v as T) ? (v as T) : fallback);

/** Everything the component needs, or null when no date is set. */
export function countdownSettings(b: Block, language: string): Omit<CountdownProps, "className" | "style"> | null {
  const until = countdownEnd(b);
  if (until === null) return null;
  const own = ownWords(b);
  return {
    until,
    smallest: oneOf<Unit>(b.props.smallest, UNITS, "seconds"),
    look: oneOf(b.props.look, ["boxes", "accent", "outline", "clock", "plain"], "boxes"),
    words: Object.fromEntries(UNITS.flatMap((u) => (own[u] ? [[u, own[u]]] : []))),
    language: dateLanguage(language),
    after: oneOf(b.props.after, ["message", "zeros", "hide"], "message"),
    message: str(b.props.message).trim() || siteWords(language).ended,
    moves: b.props.moves !== false,
  };
}

export const countdownWordFields = (language: string): WordField[] =>
  UNITS.map((u) => ({ key: u, label: u[0].toUpperCase() + u.slice(1), standard: unitWord(dateLanguage(language), u, 5) }));

export function countdownStyle(b: Block, theme: SiteTheme): CSSProperties {
  const s = styleOf(b);
  const align = str(b.props.align, "center");
  return {
    ...boxStyle(s, theme),
    ...textStyle(s, true),
    ...textStyle(s, false),
    "--cd-size": `${Math.max(16, Math.min(200, num(b.props.size, 48)))}px`,
    "--cd-align": align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center",
    "--cd-text": align === "start" || align === "end" ? align : "center",
    // A text colour picked by hand also counts on boxes in the site's colour.
    ...(s.color ? { "--cd-ink": "var(--fg)" } : {}),
  } as CSSProperties;
}

/** The numbers shrink with the block's own width, so all of them fit on one line on phones. */
export const COUNTDOWN_CSS = `[data-countdown] {
  container-type: inline-size;
  width: 100%;
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  font-weight: 700;
  line-height: 1.3;
  color: var(--fg);
}
[data-countdown][data-wait] {
  visibility: hidden;
}
.cd-row {
  --cd-n: min(var(--cd-size), calc(100cqi / (var(--cd-units) * 2.7)));
  display: flex;
  flex-wrap: wrap;
  justify-content: var(--cd-align);
  gap: calc(var(--cd-n) * 0.25);
}
.cd-unit {
  position: relative;
  box-sizing: border-box;
  flex: 0 1 calc(var(--cd-n) * 2.4);
  min-width: max-content;
  text-align: center;
}
.cd-n {
  display: block;
  font-family: var(--site-font-heading);
  font-size: var(--cd-n);
  line-height: 1.15;
  font-variant-numeric: tabular-nums;
}
.cd-word {
  display: block;
  font-size: min(1em, max(11px, calc(var(--cd-n) * 0.42)));
  font-weight: 400;
}
.cd-over {
  margin: 0;
  font-family: var(--site-font-heading);
  font-size: max(1em, calc(var(--cd-size) * 0.55));
  line-height: 1.25;
  text-align: var(--cd-text);
}
[data-countdown="boxes"] .cd-unit,
[data-countdown="accent"] .cd-unit,
[data-countdown="outline"] .cd-unit {
  padding: calc(var(--cd-n) * 0.25) calc(var(--cd-n) * 0.12);
  border-radius: var(--site-radius);
}
[data-countdown="boxes"] .cd-unit {
  background: color-mix(in srgb, var(--fg) 9%, transparent);
}
[data-countdown="accent"] .cd-unit {
  background: var(--site-accent);
  color: var(--cd-ink, var(--site-onAccent));
}
[data-countdown="outline"] .cd-unit {
  border: 1.5px solid color-mix(in srgb, var(--fg) 30%, transparent);
}
[data-countdown="plain"] .cd-unit {
  text-align: var(--cd-text);
}
[data-countdown="clock"] .cd-unit + .cd-unit::before {
  content: ":" / "";
  position: absolute;
  top: 0;
  right: calc(100% + var(--cd-n) * 0.125);
  transform: translateX(50%);
  font-family: var(--site-font-heading);
  font-size: var(--cd-n);
  line-height: 1.05;
}
@media (prefers-reduced-motion: no-preference) {
  [data-countdown][data-moves] .cd-n {
    animation: cd-in 260ms ease-out;
  }
}
@keyframes cd-in {
  from {
    opacity: 0;
    transform: translateY(-0.18em);
  }
}`;
