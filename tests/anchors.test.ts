import { describe, expect, it } from "vitest";
import { cleanAnchor, linkedSection, linksIn, renameAnchor, sectionAnchors, siteLink } from "@/lib/anchors";
import { checkSite } from "@/lib/checker";
import { fillCopy } from "@/lib/components";
import { compileSite } from "@/lib/export/compile";
import { findBlock } from "@/lib/tree";
import { blk, page, project, root } from "./helpers";

const sec = (id: string, heading: string, props: Record<string, unknown> = {}, extra = {}) =>
  blk(id, "section", { props: { cellGrid: 18, rows: 3, ...props }, children: heading ? [blk(`${id}h`, "heading", { props: { text: heading, level: "h2" } })] : [], ...extra });
const link = (id: string, href: string) => blk(id, "button", { props: { label: "Go", href } });
const names = (r: Parameters<typeof sectionAnchors>[0]) => [...sectionAnchors(r).values()].map((a) => a.name);

describe("section names in links", () => {
  it("cleans typed names and keeps other alphabets", () => {
    expect(cleanAnchor(" Our Team! ")).toBe("our-team");
    expect(cleanAnchor("Čaršija")).toBe("carsija");
    expect(cleanAnchor("Наше цене")).toBe("наше-цене");
  });
  it("come from the section's own name, layer name, heading, or number, and never repeat", () => {
    expect(names(root([sec("a", "**Prices**"), sec("b", "Other", { anchor: "prices" }), sec("c", "x", {}, { name: "Team" }), sec("d", ""), sec("e", "Cookie settings")]))).toEqual(["prices-2", "prices", "team", "section-4", "cookie-settings-2"]);
  });
  it("reads links inside the site only", () => {
    expect(siteLink("/about/?x=1#our-team")).toEqual({ path: "/about", hash: "our-team" });
    expect(siteLink("/#a")).toEqual({ path: "/", hash: "a" });
    expect(siteLink("#%D1%86")).toEqual({ path: "", hash: "ц" });
    for (const h of ["https://x.com/#a", "//x.com#a", "mailto:a@b.c"]) expect(siteLink(h)).toBeNull();
  });
  it("finds links in fields, texts and list items, but not in a button that does something else", () => {
    expect(linksIn(blk("t", "tabs", { props: { items: [{ title: "A", text: "x [y](/a#b)" }] } }))).toEqual(["/a#b"]);
    expect(linksIn({ ...link("b", "/#x"), actions: [{ trigger: "click", steps: [{ type: "toast", args: { text: "Hi" } }] }] })).toEqual([]);
  });
});

describe("renameAnchor", () => {
  const r = root([sec("a", "Prices"), link("b", "/#prices"), blk("t", "text", { props: { text: "[p](#prices) [q](/other#prices)" } })]);
  it("takes this page's links along and leaves other pages' links alone", () => {
    const next = renameAnchor(r, "/", "a", "Our Rates");
    expect(findBlock(next, "a")!.props.anchor).toBe("our-rates");
    expect(findBlock(next, "b")!.props.href).toBe("/#our-rates");
    expect(findBlock(next, "t")!.props.text).toBe("[p](#our-rates) [q](/other#prices)");
    expect(findBlock(renameAnchor(next, "/", "a", ""), "b")!.props.href).toBe("/#prices");
  });
});

describe("reusable copies", () => {
  it("keep their own name in links", () => {
    const def = { id: "s", name: "S", rev: 2, block: sec("d", "New", { anchor: "from-def" }), variants: [] } as unknown as Parameters<typeof fillCopy>[1];
    expect(fillCopy(sec("c", "Old", { anchor: "mine" }), def).props.anchor).toBe("mine");
    expect(fillCopy(sec("c", "Old"), def).props).not.toHaveProperty("anchor");
  });
});

describe("export", () => {
  const nav = (props = {}) => sec("nav", "", { pin: "top", ...props });
  const build = (homeNav: Record<string, unknown> = {}) => {
    const home = page("/", [{ ...nav(homeNav), children: [link("l1", "/#prices"), link("l2", "/about#our-team")] }, sec("p", "Prices"), sec("q", "Unlinked")]);
    return compileSite({ pages: [home, page("/about", [sec("t", "Our team")], "About")], project: project(), assetPath: () => null });
  };
  it("gives linked sections an id and scrolls on the page itself", () => {
    const out = build();
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`<section id={"prices"} className="b-p">`);
    expect(home).toContain(`<section className="b-q">`);
    expect(home).toContain(`href={"#prices"}`);
    expect(home).toContain(`href={"/about#our-team"}`);
    expect(home).toContain(`className="b-nav" data-pin="top"`);
    expect(home).toContain("<SectionLinks />");
    expect(out.files["app/about/page.tsx"]).toContain(`id={"our-team"}`);
    expect(out.files["app/about/page.tsx"]).not.toContain("SectionLinks");
    expect(out.files["app/globals.css"]).toContain("scroll-behavior: smooth");
    expect(out.warnings).toEqual([]);
  });
  it("adds nothing to a site without section links, and warns about lost ones", () => {
    const plain = compileSite({ pages: [page("/", [nav(), sec("p", "Prices")])], project: project(), assetPath: () => null });
    expect(plain.files["app/globals.css"]).not.toContain("scroll-behavior: smooth");
    expect(plain.files["app/page.tsx"]).not.toContain("data-pin");
    expect(plain.files).not.toHaveProperty(["components/SectionLinks.tsx"]);
    const lost = page("/", [link("b", "#nope")]);
    expect(compileSite({ pages: [lost], project: project(), assetPath: () => null }).warnings[0]).toContain("no section with that name");
    expect(checkSite([lost], project()).some((i) => i.level === "fix" && i.message.includes("#nope"))).toBe(true);
  });
  it("accepts an id from the page's own embed code", () => {
    const p = page("/", [link("b", "#map"), blk("e", "embed", { props: { mode: "html", code: '<div id="map"></div>' } })]);
    expect(linkedSection("#map", p, [p], (x) => sectionAnchors(x.root))).toBeNull();
  });
});
