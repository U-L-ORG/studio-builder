import { describe, expect, it } from "vitest";
import { checkSite, exportIssues } from "@/lib/checker";
import { DEFAULT_PROJECT } from "@/lib/project";
import { blk, page, project } from "./helpers";

const ready = () =>
  project({
    settings: { ...DEFAULT_PROJECT.settings, siteTitle: "Studio", description: "We design things.", favicon: "/icon.png", siteUrl: "https://example.com", shareImage: "/share.png" },
  });
const h1 = (text = "Welcome") => blk("h1", "heading", { props: { text, level: "h1" } });
const messages = (pages: ReturnType<typeof page>[], proj = ready()) => checkSite(pages, proj).map((i) => `${i.level}: ${i.message}`);

describe("checkSite", () => {
  it("finds nothing to fix on a finished site", () => {
    const issues = checkSite([page("/", [h1(), blk("b", "button", { props: { label: "Contact us", href: "/contact" } })]), page("/contact", [h1("Contact")], "Contact")], ready());
    expect(issues.filter((i) => i.level !== "tip")).toEqual([]);
  });

  it("flags a site hidden from search engines and missing settings", () => {
    const all = messages([page("/", [h1()])], project({ settings: { ...DEFAULT_PROJECT.settings, noindex: true } }));
    expect(all[0]).toMatch(/^fix: The whole site is hidden/);
    expect(all.join("\n")).toContain("no address");
    expect(all.join("\n")).toContain("no favicon");
    expect(all.join("\n")).toContain("no description");
  });

  it("flags placeholder text, empty buttons and broken links, with the block to show", () => {
    const issues = checkSite(
      [
        page("/", [
          h1(),
          blk("t", "text", { props: { text: "Body text" } }),
          blk("b1", "button", { props: { label: "Button", href: "#" } }),
          blk("b2", "button", { props: { label: "Prices", href: "/prices" } }),
          blk("t2", "text", { props: { text: "See [our work](/work/7)" } }),
        ]),
        page("/work/:id", [h1("Work")], "Work"),
      ],
      ready(),
    );
    const at = (id: string) => issues.filter((i) => i.blockId === id).map((i) => i.message);
    expect(at("t").join()).toContain("placeholder text");
    expect(at("b1").join()).toContain("still says “Button”");
    expect(at("b1").join()).toContain("doesn't go anywhere");
    expect(at("b2").join()).toContain("/prices, which isn't a page");
    // A detail page's address matches /work/:id.
    expect(at("t2")).toEqual([]);
  });

  it("checks headings, alt text and embeds", () => {
    const all = messages([
      page("/", [
        blk("a", "heading", { props: { text: "Hi", level: "h2" } }),
        blk("b", "heading", { props: { text: "Deep", level: "h4" } }),
        blk("i", "image", { props: { src: "/x.png", alt: "" } }),
        blk("e", "embed", { props: { mode: "url", url: "http://x.example.com" } }),
      ]),
    ]).join("\n");
    expect(all).toContain("no main heading (H1)");
    expect(all).toContain("jumps from H2 to H4");
    expect(all).toContain("no alt text");
    expect(all).toContain("its link needs https://");
  });

  it("flags hard-to-read theme colours", () => {
    const p = ready();
    p.theme = { ...p.theme, colors: { ...p.theme.colors, text: "#bbbbbb", background: "#ffffff" } };
    expect(messages([page("/", [h1()])], p).join("\n")).toMatch(/fix: Text and background colours are hard to read/);
  });

  it("flags shared titles and pages the export can't keep private", () => {
    const a = page("/a", [h1()], "Same");
    const b = { ...page("/b", [h1()], "Same"), access: "signedIn" as const };
    const all = messages([page("/", [h1()]), a, b]).join("\n");
    expect(all).toContain("2 pages share the title");
    expect(all).toContain("shows it to everyone");
  });

  it("lists fixes first", () => {
    const levels = checkSite([page("/", [blk("t", "text", { props: { text: "Body text" } })])], project()).map((i) => i.level);
    expect(levels).toEqual([...levels].sort((x, y) => ["fix", "review", "tip"].indexOf(x) - ["fix", "review", "tip"].indexOf(y)));
  });
});

describe("exportIssues", () => {
  it("keeps export warnings the check doesn't already explain", () => {
    const out = exportIssues(["“Home” links to /x, which isn't a page in this project.", "An uploaded file (a.png) isn't in this browser, so it was left out.", "The site reads your database: copy .env.example"]);
    expect(out.map((i) => i.level)).toEqual(["review", "tip"]);
  });
});
