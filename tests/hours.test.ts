import { describe, expect, it } from "vitest";
import { hoursOf, hoursSettings, weekRows } from "@/lib/business";
import { rangesOn, showRanges, showTime, specialOn, statusAt, upcoming, type Hours, type Range } from "@/site/hours";
import { blk } from "./helpers";

const r = (s: string): Range[] => (s ? s.split(",").map((x) => ({ from: x.split("-")[0], to: x.split("-")[1] })) : []);
/** Monday to Sunday. */
const hours = (days: string[], special: Hours["special"] = [], timeZone = "Europe/Belgrade"): Hours => ({ timeZone, week: days.map(r), special });
const every = (s: string) => Array.from({ length: 7 }, () => s);
/** 2026-12-21 is a Monday; Belgrade is an hour ahead of UTC in winter. */
const at = (utc: string) => new Date(`${utc}Z`);

describe("open now", () => {
  const office = hours([...Array.from({ length: 5 }, () => "09:00-17:00"), "10:00-14:00", ""]);

  it("follows the business's clock, not the visitor's", () => {
    expect(statusAt(office, at("2026-12-21T07:59")).open).toBe(false);
    expect(statusAt(office, at("2026-12-21T08:00"))).toMatchObject({ open: true, until: { inDays: 0, minutes: 17 * 60 } });
    expect(statusAt({ ...office, timeZone: "America/New_York" }, at("2026-12-21T08:00")).open).toBe(false);
    // Summer time: two hours ahead.
    expect(statusAt(office, at("2026-07-06T07:00")).open).toBe(true);
  });
  it("is closed from the closing minute on", () => {
    expect(statusAt(office, at("2026-12-21T15:59")).open).toBe(true);
    expect(statusAt(office, at("2026-12-21T16:00"))).toMatchObject({ open: false, next: { inDays: 1, minutes: 540 } });
  });
  it("finds the next opening after a day off", () => {
    expect(statusAt(office, at("2026-12-26T14:00"))).toMatchObject({ open: false, next: { inDays: 2, date: "2026-12-28" } });
  });
  it("handles split shifts", () => {
    const h = hours(every("08:00-12:00,17:00-21:00"));
    expect(statusAt(h, at("2026-12-21T12:00"))).toMatchObject({ open: false, next: { inDays: 0, minutes: 17 * 60 } });
    expect(statusAt(h, at("2026-12-21T17:00"))).toMatchObject({ open: true, until: { minutes: 21 * 60 } });
  });
  it("runs past midnight into a day off", () => {
    const h = hours(["", "", "", "", "18:00-02:00", "", ""]);
    // Saturday 01:30 in Belgrade.
    expect(statusAt(h, at("2026-12-26T00:30"))).toMatchObject({ open: true, until: { inDays: 0, minutes: 120 } });
    expect(statusAt(h, at("2026-12-26T01:00")).open).toBe(false);
    expect(statusAt(h, at("2026-12-25T22:00"))).toMatchObject({ open: true, until: { inDays: 1, minutes: 120 } });
  });
  it("joins hours that touch, and never closes when open around the clock", () => {
    expect(statusAt(hours(["20:00-24:00", "00:00-04:00", "", "", "", "", ""]), at("2026-12-21T20:00"))).toMatchObject({ open: true, until: { inDays: 1, minutes: 240 } });
    expect(statusAt(hours(every("00:00-00:00")), at("2026-12-21T20:00"))).toEqual({ open: true, until: null, next: null });
  });
  it("has nothing to say about a place that never opens", () => {
    expect(statusAt(hours(every("")), at("2026-12-21T20:00"))).toEqual({ open: false, until: null, next: null });
  });
});

describe("holidays", () => {
  const day = (more: object) => ({ date: "2026-12-25", label: "Christmas", ranges: [], ...more });

  it("closes on a holiday and skips it when looking for the next opening", () => {
    const h = hours(every("09:00-17:00"), [day({ until: "2026-12-27" })]);
    expect(statusAt(h, at("2026-12-25T10:00"))).toMatchObject({ open: false, next: { date: "2026-12-28", inDays: 3 } });
  });
  it("can have its own hours, also on a day that is usually closed", () => {
    const h = hours(every(""), [day({ ranges: r("10:00-12:00") })]);
    expect(statusAt(h, at("2026-12-25T10:00"))).toMatchObject({ open: true, until: { minutes: 720 } });
  });
  it("repeats every year, over New Year too, and gives way to a dated entry", () => {
    const newYear = day({ date: "2024-12-31", until: "2025-01-02", label: "NY", yearly: true });
    expect(["2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"].map((d) => !!specialOn([newYear], d))).toEqual([false, true, true, true, false]);
    const open = day({ date: "2027-01-02", ranges: r("10:00-12:00") });
    expect(rangesOn(hours(every(""), [newYear, open]), "2027-01-02")).toEqual(r("10:00-12:00"));
  });
  it("lists the coming ones with this year's dates", () => {
    const list = upcoming([day({ yearly: true, date: "2020-01-07", label: "Božić" }), day({}), day({ date: "2027-03-01", label: "Later" })], "2026-12-25", 30);
    expect(list.map((x) => [x.day.label, x.from, x.now])).toEqual([["Christmas", "2026-12-25", true], ["Božić", "2027-01-07", false]]);
    expect(upcoming([day({ yearly: true, date: "2024-12-31", until: "2025-01-02" })], "2027-01-01", 30)[0]).toMatchObject({ from: "2026-12-31", to: "2027-01-02", now: true });
  });
});

describe("words", () => {
  const words = { closedDay: "Closed", allDay: "24 hours" };
  it("writes times on both clocks", () => {
    expect([0, 570, 720, 1020, 1440].map((m) => showTime(m, "12"))).toEqual(["12 AM", "9:30 AM", "12 PM", "5 PM", "12 AM"]);
    expect(showTime(1500, "24")).toBe("01:00");
    expect(showRanges(r("08:00-12:00,17:00-02:00"), "24", words)).toBe("08:00 – 12:00, 17:00 – 02:00");
    expect([showRanges([], "24", words), showRanges(r("00:00-24:00"), "24", words)]).toEqual(["Closed", "24 hours"]);
  });
  it("joins neighbouring days with the same hours", () => {
    const week = ["09:00-17:00", "09:00-17:00", "", "09:00-17:00", "", "", ""].map(r);
    expect(weekRows(week, true)).toEqual([[0, 1], [2], [3], [4, 5, 6]]);
    expect(weekRows(week, false)).toHaveLength(7);
  });
  it("follows the site's language and keeps changed words", () => {
    const b = blk("h", "openingHours", { props: { words: { open: "Dođite", day0: "Pon", closed: "  " } } });
    expect(hoursSettings(b, "sr").words).toMatchObject({ open: "Dođite", closed: "Zatvoreno", days: expect.arrayContaining(["Pon", "utorak"]) });
    expect(hoursSettings(b, "sr").language).toBe("sr-Latn");
  });
  it("survives broken data", () => {
    const h = hoursOf(blk("h", "openingHours", { props: { week: [[{ from: "9", to: "17:00" }, null], "x"], special: [{ date: "soon" }, null, { date: "2026-12-25" }], timeZone: "Mars/Base" } }));
    expect(h).toEqual({ timeZone: "Europe/Belgrade", week: [[], [], [], [], [], [], []], special: [{ date: "2026-12-25", label: "", ranges: [] }] });
  });
});
