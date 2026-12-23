import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/lib/blocks";
import { bookingSettings, bookingShow, bookingUrl } from "@/lib/booking";
import { checkSite } from "@/lib/checker";
import { DEFAULT_CONSENT } from "@/lib/consent";
import { compileSite } from "@/lib/export/compile";
import type { Project } from "@/lib/project";
import { blk, page, project } from "./helpers";

const mk = (props: Record<string, unknown> = {}, type = "booking") => blk("x", type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props } });
const compile = (blocks: ReturnType<typeof blk>[], more: Partial<Project> = {}) => compileSite({ pages: [page("/", blocks)], project: project(more), assetPath: () => null });
const messages = (b: ReturnType<typeof blk>, more: Partial<Project> = {}) => checkSite([page("/", [b])], project(more)).map((i) => i.message).join("\n");
const url = (link: string) => bookingUrl(mk({ link }))?.href ?? null;
const src = (link: string, more: Record<string, unknown> = {}) => new URL(bookingSettings(mk({ link, ...more }), "en", DEFAULT_CONSENT, project().theme)!.src);
const consent = { ...DEFAULT_CONSENT, enabled: true, version: 4 };

describe("booking link", () => {
  it("takes a link as people paste it", () => {
    expect(url(" calendly.com/ana/30min ")).toBe("https://calendly.com/ana/30min");
    expect(url("https://ana.simplybook.me/v2/")).toBe("https://ana.simplybook.me/v2/");
  });
  it("finds the link in the code each service gives", () => {
    expect(url('<div class="calendly-inline-widget" data-url="https://calendly.com/ana/30min?hide_gdpr_banner=1&amp;x=2" style="height:700px;"></div><script src="https://assets.calendly.com/assets/external/widget.js" async></script>')).toBe("https://calendly.com/ana/30min?hide_gdpr_banner=1&x=2");
    expect(url(`<link href="https://assets.calendly.com/widget.css" rel="stylesheet"><a href="" onclick="Calendly.initPopupWidget({url: 'https://calendly.com/ana'});return false;">Schedule</a>`)).toBe("https://calendly.com/ana");
    expect(url('<script>Cal("inline", { elementOrSelector:"#my-cal-inline", calLink: "ana/30min", config: {"layout":"month_view"} });</script>')).toBe("https://cal.com/ana/30min");
    expect(url('<iframe src="https://calendar.google.com/calendar/appointments/schedules/AcZ?gv=true" style="border: 0" width="100%" height="600"></iframe>')).toBe("https://calendar.google.com/calendar/appointments/schedules/AcZ?gv=true");
    expect(url('<script>new SimplybookWidget({"widget_type":"iframe","url":"https:\\/\\/ana.simplybook.me","theme":"air"});</script>')).toBe("https://ana.simplybook.me/");
    expect(url('<a href="https://ana.setmore.com"><img src="https://x.co/b.png" /></a>')).toBe("https://ana.setmore.com/");
  });
  it("refuses what isn't a booking page", () => {
    for (const bad of ["", "hello", "http://calendly.com/ana", "javascript:alert(1)", "https://calendly.com", "https://calendly.com/event_types/user/me", "https://app.cal.com/event-types", "<b>hi</b>"]) expect(url(bad), bad).toBeNull();
    expect(messages(mk())).toContain("has no booking link");
    expect(messages(mk({ link: "https://calendly.com/" }))).toContain("isn't a booking page");
  });
  it("opens services that can't be shown inside a site in a new tab", () => {
    for (const link of ["https://www.fresha.com/a/ana", "https://booksy.com/en-us/1", "https://calendar.app.google/abc"]) expect(bookingShow(mk({ link })), link).toBe("tab");
    expect(bookingShow(mk({ link: "https://calendly.com/ana", show: "popup" }))).toBe("popup");
  });
  it("gives Google and Calendly the address their frame needs", () => {
    expect(src("https://calendar.google.com/calendar/u/0/appointments/schedules/AcZ").href).toBe("https://calendar.google.com/calendar/appointments/schedules/AcZ?gv=true");
    expect(src("https://calendly.com/ana").searchParams.get("primary_color")).toBe(project().theme.colors.accent.slice(1));
    expect(src("https://calendly.com/ana?primary_color=112233").searchParams.getAll("primary_color")).toEqual(["112233"]);
    expect(src("https://calendly.com/ana", { siteColors: false }).search).toBe("");
  });
});

describe("booking on the site", () => {
  const map = () => ({ ...mk({ address: "Beograd" }, "mapEmbed"), id: "m" });
  it("exports the calendar with everything it imports", () => {
    const out = compile([mk({ link: "https://calendly.com/ana/30min" })], { settings: { ...project().settings, language: "sr" } });
    expect(out.warnings).toEqual([]);
    expect(out.files["app/page.tsx"]).toContain("https://calendly.com/ana/30min?");
    expect(out.files["app/page.tsx"]).toContain("Zakažite termin");
    expect(out.files["components/Booking.tsx"]).toContain("use-consent");
    expect(out.files["components/use-consent.ts"]).toBeTruthy();
    expect(compile([map()]).files["components/use-consent.ts"]).toBeTruthy();
  });
  it("leaves out a block without a link", () => {
    const out = compile([mk()]);
    expect(out.files["app/page.tsx"]).not.toContain("Booking");
    expect(out.warnings.join()).toContain("has no booking link");
  });
  it("waits for the cookie banner when there is one, and the banner names it", () => {
    const link = "https://calendly.com/ana";
    const layout = (blocks: ReturnType<typeof blk>[]) => compile(blocks, { consent }).files["app/layout.tsx"];
    expect(compile([mk({ link })]).files["app/page.tsx"]).toContain('"wait":"no"');
    expect(messages(mk({ link }))).toContain("before visitors agree");
    expect(messages(mk({ link, load: "click" }))).not.toContain("before visitors agree");
    expect(compile([mk({ link })], { consent }).files["app/page.tsx"]).toContain('"wait":"consent","version":4');
    expect(layout([mk({ link })])).toContain('kinds={["external"]}');
    expect(layout([mk({ link })])).toContain('"external":"Booking"');
    expect(layout([mk({ link }), map()])).toContain('"external":"Maps and booking"');
    expect(layout([map()])).toContain('"external":"Maps"');
    // Opening a new tab loads nothing here.
    expect(layout([mk({ link, show: "tab" })])).toContain("kinds={[]}");
  });
});
