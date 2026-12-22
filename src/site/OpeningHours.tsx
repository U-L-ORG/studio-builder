"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { clockIn, showRanges, showTime, statusAt, upcoming, weekdayOf, type Hours, type Moment } from "./hours";

export type HoursWords = {
  open: string;
  closed: string;
  closes: string;
  opens: string;
  opensLater: string;
  closedDay: string;
  allDay: string;
  special: string;
  /** Monday first. */
  days: string[];
};

type Props = {
  className?: string;
  style?: CSSProperties;
  hours: Hours;
  words: HoursWords;
  /** Weekdays per line of the table, 0 = Monday. Empty = no table. */
  rows: number[][];
  status: boolean;
  clock: "24" | "12";
  /** For writing dates. */
  language: string;
  /** Exceptions are listed this many days ahead. */
  ahead: number;
};

/** Opening hours with a live "Open now" line on the business's own clock. The line appears once the page runs in the browser. */
export default function OpeningHours({ className, style, hours, words, rows, status, clock, language, ahead }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const date = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString(language, { day: "numeric", month: "long", timeZone: "UTC" });
  const fill = (text: string, m: Moment) => text.replace("{time}", showTime(m.minutes, clock)).replace("{day}", m.inDays < 7 ? words.days[weekdayOf(m.date)] : date(m.date));
  const s = now && status ? statusAt(hours, now) : null;
  const more = s?.until ? fill(words.closes, s.until) : s?.next ? fill(s.next.inDays ? words.opensLater : words.opens, s.next) : "";
  const today = now ? clockIn(hours.timeZone, now).date : null;
  const special = today ? upcoming(hours.special, today, ahead) : [];
  // On a holiday the usual hours don't apply, so its own line is marked instead of the weekday.
  const usual = today && !special.some((x) => x.now) ? weekdayOf(today) : null;
  return (
    <div className={className} style={style} data-hours="">
      {status ? (
        <p className="oh-status" data-open={s ? s.open : undefined}>
          {s ? (
            <>
              <strong>{s.open ? words.open : words.closed}</strong>
              {more ? <span>{more}</span> : null}
            </>
          ) : (
            "\u00a0"
          )}
        </p>
      ) : null}
      {rows.length ? (
        <dl className="oh-table">
          {rows.map((days) => (
            <div key={days[0]} data-today={usual !== null && days.includes(usual) ? "" : undefined}>
              <dt>{days.length > 1 ? words.days[days[0]] + " – " + words.days[days[days.length - 1]] : words.days[days[0]]}</dt>
              <dd>{showRanges(hours.week[days[0]] || [], clock, words)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {special.length ? (
        <div className="oh-special">
          <p>{words.special}</p>
          <dl className="oh-table">
            {special.map((x, i) => (
              <div key={i} data-today={x.now ? "" : undefined}>
                <dt>
                  {x.day.label ? x.day.label + ", " : ""}
                  {date(x.from)}
                  {x.to !== x.from ? " – " + date(x.to) : ""}
                </dt>
                <dd>{showRanges(x.day.ranges, clock, words)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  );
}
