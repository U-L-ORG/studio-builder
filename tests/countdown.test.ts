import { describe, expect, it } from "vitest";
import { BLOCKS, makeBlock } from "@/lib/blocks";
import { checkSite } from "@/lib/checker";
import { countdownEnd, countdownSettings, momentIn, startDate } from "@/lib/countdown";
import { compileSite } from "@/lib/export/compile";
import { timeLeft, unitWord, untilChange } from "@/site/time-left";
import { blk, page, project } from "./helpers";

const mk = (props: Record<string, unknown> = {}) => blk("c", "countdown", { props: { ...structuredClone(BLOCKS.countdown.defaultProps), until: "2030-06-01T20:00", ...props } });
const numbers = (ms: number, smallest: Parameters<typeof timeLeft>[1]) => timeLeft(ms, smallest).map((x) => x.n);
const [S, M, H, D] = [1000, 60000, 3600000, 86400000];

describe("the numbers", () => {
  it("splits what is left into units", () => {
    expect(numbers(2 * D + 3 * H + 4 * M + 5 * S, "seconds")).toEqual([2, 3, 4, 5]);
    expect(numbers(D, "seconds")).toEqual([1, 0, 0, 0]);
  });
  it("reads zero only when the time has come", () => {
    expect(numbers(1, "seconds")).toEqual([0, 0, 0, 1]);
    expect(numbers(H, "days")).toEqual([1]);
    expect(numbers(H - 1, "minutes")).toEqual([0, 1, 0]);
    expect(numbers(0, "days")).toEqual([0]);
    expect(numbers(-5000, "seconds")).toEqual([0, 0, 0, 0]);
  });
  it("wakes when a number changes", () => {
    expect(untilChange(5300, "seconds")).toBe(300);
    expect(untilChange(5000, "seconds")).toBe(1000);
  });
  it("uses the word that goes with the number", () => {
    expect([1, 2].map((n) => unitWord("en", "days", n))).toEqual(["day", "days"]);
    expect([1, 5].map((n) => unitWord("sr-Latn", "days", n))).toEqual(["dan", "dana"]);
    expect(unitWord("not a language", "hours", 2)).toBe("hours");
  });
});

describe("the date", () => {
  const iso = (zone: string, local: string) => new Date(momentIn(zone, local)!).toISOString().slice(0, 16);
  it("is on the business's clock, in winter and summer time", () => {
    expect(iso("Europe/Belgrade", "2026-12-31T20:00")).toBe("2026-12-31T19:00");
    expect(iso("Europe/Belgrade", "2026-07-01T20:00")).toBe("2026-07-01T18:00");
    expect(iso("America/New_York", "2026-12-31T20:00")).toBe("2027-01-01T01:00");
    // The hours around the change on 29 March and 25 October 2026.
    expect(iso("Europe/Belgrade", "2026-03-29T01:30")).toBe("2026-03-29T00:30");
    expect(iso("Europe/Belgrade", "2026-03-29T03:30")).toBe("2026-03-29T01:30");
    expect(iso("Europe/Belgrade", "2026-10-25T04:00")).toBe("2026-10-25T03:00");
  });
  it("is null until one is picked", () => {
    for (const x of ["", "soon", "2026-12-31", "2026-13-40T10:00"]) expect(momentIn("Europe/Belgrade", x)).toBeNull();
    expect(countdownEnd(mk({ timeZone: "Mars/Base" }))).toBe(countdownEnd(mk()));
  });
  it("starts two weeks ahead on a new block", () => {
    expect(startDate(new Date("2026-12-23T10:00Z"))).toBe("2027-01-06T20:00");
    expect(countdownEnd(makeBlock("countdown"))!).toBeGreaterThan(Date.now());
  });
});

describe("settings", () => {
  it("follow the site's language unless changed", () => {
    expect(countdownSettings(mk(), "sr")).toMatchObject({ language: "sr-Latn", message: "Vreme je isteklo", words: {} });
    expect(countdownSettings(mk({ message: "Sale over", words: { days: "sleeps", hours: " " } }), "en")).toMatchObject({ message: "Sale over", words: { days: "sleeps" } });
  });
  it("fall back when a value isn't known", () => {
    expect(countdownSettings(mk({ look: "neon", smallest: "years", after: 3 }), "en")).toMatchObject({ look: "boxes", smallest: "seconds", after: "message" });
  });
});

describe("export and site check", () => {
  const compile = (props = {}) => compileSite({ pages: [page("/", [mk(props)])], project: project(), assetPath: () => null });
  const messages = (props = {}) => checkSite([page("/", [mk(props)])], project()).map((i) => i.message).join("\n");
  it("copies the component and its sums", () => {
    const { files } = compile();
    expect(files["app/page.tsx"]).toContain(`<Countdown className=`);
    expect(files["app/page.tsx"]).toContain(`"until":${momentIn("Europe/Belgrade", "2030-06-01T20:00")}`);
    expect(files["components/Countdown.tsx"]).toContain('from "./time-left"');
    expect(files["components/time-left.ts"]).toContain("export function timeLeft");
    expect(files["app/globals.css"]).toContain("[data-countdown]");
  });
  it("leaves one without a date out and says so", () => {
    const out = compile({ until: "" });
    expect(out.files["app/page.tsx"]).not.toContain("Countdown");
    expect(out.warnings.join()).toContain("has no date");
    expect(messages({ until: "" })).toContain("has no date");
  });
  it("points out one that has ended", () => {
    expect(messages({ until: "2020-01-01T10:00" })).toContain("has ended");
    expect(messages()).not.toContain("countdown");
  });
});
