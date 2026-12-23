/** The countdown's sums and words, apart from the component so they can be tested. */

export type Unit = "days" | "hours" | "minutes" | "seconds";
export const UNITS: Unit[] = ["days", "hours", "minutes", "seconds"];
const MS: Record<Unit, number> = { days: 86400000, hours: 3600000, minutes: 60000, seconds: 1000 };

/**
 * What is left, from days down to the smallest unit shown. That one is rounded up, so the last day of a
 * countdown in days says 1, and it only reads 0 when the time has come.
 */
export function timeLeft(ms: number, smallest: Unit): { unit: Unit; n: number }[] {
  let left = Math.ceil(Math.max(0, ms) / MS[smallest]) * MS[smallest];
  return UNITS.slice(0, UNITS.indexOf(smallest) + 1).map((unit) => {
    const n = Math.floor(left / MS[unit]);
    left -= n * MS[unit];
    return { unit, n };
  });
}

/** Milliseconds until the shown numbers change. */
export const untilChange = (ms: number, smallest: Unit): number => ms % MS[smallest] || MS[smallest];

/** "day" or "days", "dan" or "dana": the word that goes with a number in any language. */
export function unitWord(language: string, unit: Unit, n: number): string {
  const write = (locale: string) =>
    new Intl.NumberFormat(locale, { style: "unit", unit: unit.slice(0, -1), unitDisplay: "long" })
      .formatToParts(n)
      .filter((p) => p.type === "unit")
      .map((p) => p.value)
      .join("");
  try {
    return write(language);
  } catch {
    return write("en");
  }
}
