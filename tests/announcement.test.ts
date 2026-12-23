import { describe, expect, it } from "vitest";
import { DEFAULT_ANNOUNCEMENT, announcementId, announcementOff, announcementScript, type Announcement } from "@/lib/announcement";
import { checkSite } from "@/lib/checker";
import { compileSite } from "@/lib/export/compile";
import { parseProject } from "@/lib/project";
import { blk, page, project } from "./helpers";

const bar = (over: Partial<Announcement> = {}): Announcement => ({ ...DEFAULT_ANNOUNCEMENT, enabled: true, text: "Sale today", ...over });
const compile = (a: Announcement) => compileSite({ pages: [page("/", []), page("/shop", [blk("s", "section", { props: { anchor: "sale" } })])], project: project({ announcement: a }), assetPath: () => null });

describe("announcement bar", () => {
  it("stands above every page, from the layout", () => {
    const { files } = compile(bar({ href: "/shop#sale", linkLabel: "See it" }));
    const layout = files["app/layout.tsx"];
    expect(layout.indexOf("<AnnouncementBar")).toBeLessThan(layout.indexOf("{children}"));
    expect(layout).toContain(`href={"/shop#sale"}`);
    expect(files["app/shop/page.tsx"]).toContain(`id={"sale"}`);
    expect(files["components/AnnouncementBar.tsx"]).toBeTruthy();
    expect(files["app/globals.css"]).toContain(".site-bar");
  });

  it("adds nothing when it is off or has no text", () => {
    for (const a of [DEFAULT_ANNOUNCEMENT, bar({ text: " " })]) {
      const { files } = compile(a);
      expect(files["app/layout.tsx"]).not.toContain("AnnouncementBar");
      expect(files["components/AnnouncementBar.tsx"]).toBeUndefined();
      expect(files["app/globals.css"]).not.toContain(".site-bar");
    }
  });

  it("drops script links and odd dates", () => {
    const { files } = compile(bar({ href: "javascript:alert(1)", from: `"+alert(1)+"` }));
    expect(files["app/layout.tsx"]).not.toContain("alert(1)");
  });

  it("shows from its first day to its last", () => {
    const a = bar({ from: "2026-12-24", until: "2026-12-26" });
    expect(["2026-12-23", "2026-12-24", "2026-12-26", "2026-12-27"].map((d) => announcementOff(a, d))).toEqual(["early", null, null, "ended"]);
  });

  it("closing one message doesn't hide the next", () => {
    expect(announcementId(bar())).not.toBe(announcementId(bar({ text: "Sale tomorrow" })));
    expect(announcementId(bar())).toBe(announcementId(bar({ look: "dark" })));
  });

  it("the script hides a closed one before the first paint", () => {
    const run = (a: Announcement, kept: string | null) => {
      const el = { hidden: false };
      new Function("document", "localStorage", announcementScript(a))({ currentScript: { previousElementSibling: el } }, { getItem: () => kept });
      return el.hidden;
    };
    expect(run(bar(), null)).toBe(false);
    expect(run(bar(), announcementId(bar()))).toBe(true);
    expect(run(bar({ until: "2020-01-01" }), null)).toBe(true);
    expect(announcementScript(bar({ closable: false }))).toBe("");
  });

  it("opens projects saved before it existed", () => {
    const { announcement: _, ...old } = project();
    expect(parseProject(old).announcement).toEqual(DEFAULT_ANNOUNCEMENT);
  });

  it("the site check finds a wrong link and a passed date", () => {
    const said = checkSite([page("/", [])], project({ announcement: bar({ href: "/gone", until: "2020-01-01" }) })).map((i) => i.message).join();
    expect(said).toContain("links to /gone");
    expect(said).toContain("last day has passed");
  });
});
