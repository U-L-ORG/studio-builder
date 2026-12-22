/**
 * Opening hours: is the business open right now, and when does that change?
 * Everything is worked out on the business's own clock (its time zone), wherever the visitor is.
 */

/** "09:00" to "17:00". An end at or before the start is the next morning; the same time twice is 24 hours. */
export type Range = { from: string; to: string };
/** A holiday or other exception, for one day or from `date` through `until`. No ranges = closed. */
export type SpecialDay = { date: string; until?: string; label: string; yearly?: boolean; ranges: Range[] };
export type Hours = {
  /** IANA name, like "Europe/Belgrade". */
  timeZone: string;
  /** Monday first; each day has any number of ranges, none = closed. */
  week: Range[][];
  special: SpecialDay[];
};

/** A moment on the business's clock. `inDays` counts from its today. */
export type Moment = { inDays: number; date: string; minutes: number };
/** `until`: when it closes (null = not in the coming week). `next`: when it opens (null = nothing planned). */
export type Status = { open: boolean; until: Moment | null; next: Moment | null };

const DAY = 1440;

/** The date and minutes since midnight in a time zone. */
export function clockIn(timeZone: string, now: Date): { date: string; minutes: number } {
  const parts: Record<string, string> = {};
  const format = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (const p of format.formatToParts(now)) parts[p.type] = p.value;
  return { date: parts.year + "-" + parts.month + "-" + parts.day, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = Monday. */
export const weekdayOf = (date: string): number => (new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7;

/** Minutes since midnight, or null for something that isn't a time. "24:00" is midnight at the end of the day. */
export function toMinutes(time: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!m || Number(m[2]) > 59) return null;
  const n = Number(m[1]) * 60 + Number(m[2]);
  return n <= DAY ? n : null;
}

/** The exception that covers a date. One for that very year wins over one that repeats. */
export function specialOn(special: SpecialDay[], date: string): SpecialDay | null {
  const covers = (s: SpecialDay) => {
    if (!s.date) return false;
    const end = s.until || s.date;
    if (!s.yearly) return s.date <= date && date <= end;
    const [d, a, z] = [date.slice(5), s.date.slice(5), end.slice(5)];
    // Over New Year, the end comes before the start.
    return a <= z ? a <= d && d <= z : d >= a || d <= z;
  };
  return special.find((s) => !s.yearly && covers(s)) || special.find((s) => s.yearly && covers(s)) || null;
}

export function rangesOn(h: Hours, date: string): Range[] {
  const s = specialOn(h.special, date);
  return s ? s.ranges : h.week[weekdayOf(date)] || [];
}

export function statusAt(h: Hours, now: Date): Status {
  const { date, minutes } = clockIn(h.timeZone, now);
  // Every opening from yesterday (it may run past midnight) to a year ahead, in minutes from today's midnight.
  const spans: { from: number; to: number }[] = [];
  for (let day = -1; day <= 366; day++) {
    for (const r of rangesOn(h, addDays(date, day))) {
      const from = toMinutes(r.from);
      const to = toMinutes(r.to);
      if (from === null || to === null) continue;
      spans.push({ from: day * DAY + from, to: day * DAY + (to > from ? to : to + DAY) });
    }
  }
  spans.sort((a, b) => a.from - b.from);
  const moment = (m: number): Moment => {
    const inDays = Math.floor(m / DAY);
    return { inDays, date: addDays(date, inDays), minutes: m - inDays * DAY };
  };
  let end: number | null = null;
  for (const s of spans) {
    // Ranges that touch (until 24:00, then from 00:00) are one opening.
    if (end === null ? s.from <= minutes && minutes < s.to : s.from <= end) end = Math.max(end === null ? s.to : end, s.to);
  }
  if (end !== null) return { open: true, until: end - minutes > 7 * DAY ? null : moment(end), next: null };
  const next = spans.find((s) => s.from > minutes);
  return { open: false, until: null, next: next ? moment(next.from) : null };
}

/** "17:00", or "5 PM" on a 12-hour clock. */
export function showTime(minutes: number, clock: "24" | "12"): string {
  const m = minutes % DAY;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  if (clock === "24") return String(h).padStart(2, "0") + ":" + mm;
  return (h % 12 || 12) + (m % 60 ? ":" + mm : "") + (h < 12 ? " AM" : " PM");
}

/** A day's hours in words: "09:00 – 13:00, 17:00 – 22:00", or the word for closed or open all day. */
export function showRanges(ranges: Range[], clock: "24" | "12", words: { closedDay: string; allDay: string }): string {
  const out: string[] = [];
  for (const r of ranges) {
    const from = toMinutes(r.from);
    const to = toMinutes(r.to);
    if (from === null || to === null) continue;
    if (from % DAY === to % DAY) return words.allDay;
    out.push(showTime(from, clock) + " – " + showTime(to, clock));
  }
  return out.length ? out.join(", ") : words.closedDay;
}

/** Exceptions that apply today or in the next `days` days, soonest first, with the dates they fall on this time. */
export function upcoming(special: SpecialDay[], today: string, days: number): { day: SpecialDay; from: string; to: string; now: boolean }[] {
  const out: { day: SpecialDay; from: string; to: string; now: boolean }[] = [];
  for (const s of special) {
    if (!s.date) continue;
    const length = Math.round((Date.parse(s.until || s.date) - Date.parse(s.date)) / 86400000);
    const years = s.yearly ? [-1, 0, 1].map((n) => Number(today.slice(0, 4)) + n + s.date.slice(4)) : [s.date];
    for (const from of years) {
      if (Number.isNaN(Date.parse(from))) continue;
      const to = addDays(from, Math.max(0, length));
      if (to >= today && from <= addDays(today, days)) {
        out.push({ day: s, from, to, now: from <= today });
        break;
      }
    }
  }
  return out.sort((a, b) => (a.from < b.from ? -1 : 1));
}
