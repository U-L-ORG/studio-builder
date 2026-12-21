import { describe, expect, it } from "vitest";
import { backdrop, convertSite, matchFont, pageKey, routeFor, stackUp } from "../src/lib/import/convert";
import { normaliseUrl, privateIp } from "../src/lib/import/net";
import type { PageSnap, SnapItem } from "../src/lib/import/types";
import type { Block } from "../src/lib/schema";

const item = (o: Partial<SnapItem> & Pick<SnapItem, "kind">): SnapItem => ({ x: 120, y: 0, w: 400, h: 40, style: {}, ...o });

const snap = (url: string, title: string, items: SnapItem[], extra: Partial<PageSnap> = {}): PageSnap => ({
  url,
  title,
  description: "",
  lang: "en",
  width: 1440,
  pageBg: "#ffffff",
  textColor: "#222222",
  links: [],
  forms: 0,
  sections: [{ tag: "section", x: 0, y: 0, w: 1440, h: 800, items }],
  ...extra,
});

const all = (b: Block): Block[] => [b, ...b.children.flatMap(all)];

describe("site import: conversion", () => {
  const home = snap("https://acme.com/", "Home | Acme", [
    item({ kind: "heading", level: 1, text: "Hello", y: 100, h: 80, style: { size: 64, color: "#222222", font: "Montserrat" } }),
    item({ kind: "button", label: "About us", href: "https://acme.com/about/", x: 120, y: 300, w: 160, h: 48, style: { bg: "#e4572e", color: "#ffffff", radius: 8 } }),
    item({ kind: "image", src: "https://acme.com/a.jpg", x: 800, y: 100, w: 500, h: 400, cover: true }),
  ]);
  const about = snap("https://acme.com/about/", "About us | Acme", [item({ kind: "text", text: "We are **Acme**.", y: 120 })]);
  const site = convertSite([home, about]);

  it("makes one page per page read, home first, with clean addresses and names", () => {
    expect(site.pages.map((p) => [p.route, p.name])).toEqual([
      ["/", "Home"],
      ["/about", "About us"],
    ]);
    expect(site.name).toBe("Acme");
  });

  it("points links between imported pages at their new addresses", () => {
    const btn = all(site.pages[0].root).find((b) => b.type === "button")!;
    expect(btn.props.href).toBe("/about");
    expect(btn.props.variant).toBe("primary");
  });

  it("places blocks on the section's squares without overlaps, with a mobile spot each", () => {
    const sec = site.pages[0].root.children[0];
    expect(sec.type).toBe("section");
    const cells = sec.children.map((b) => b.place!.desktop!);
    for (const c of cells) {
      expect(c.col).toBeGreaterThanOrEqual(1);
      expect(c.col + c.w - 1).toBeLessThanOrEqual(18);
    }
    for (let i = 0; i < cells.length; i++)
      for (let j = i + 1; j < cells.length; j++) {
        const [a, b] = [cells[i], cells[j]];
        const overlap = a.col < b.col + b.w && b.col < a.col + a.w && a.row < b.row + b.h && b.row < a.row + a.h;
        expect(overlap).toBe(false);
      }
    expect(sec.children.every((b) => b.place?.mobile)).toBe(true);
  });

  it("collects the files to copy and builds a theme from the site", () => {
    expect(site.files).toContain("https://acme.com/a.jpg");
    expect(site.theme.colors.accent).toBe("#e4572e");
    expect(site.theme.headingFont).toBe("Poppins");
  });

  it("keeps a section's background picture and darkening", () => {
    const s = convertSite([snap("https://x.com/", "X", [item({ kind: "heading", text: "Hi", style: { color: "#ffffff" } })], { sections: [{ tag: "header", x: 0, y: 0, w: 1440, h: 600, bgImage: "https://x.com/bg.jpg", bgDim: 40, items: [item({ kind: "heading", text: "Hi", y: 200 })] }] })]);
    const style = s.pages[0].root.children[0].props.style as Record<string, unknown>;
    expect(style.bgImage).toBe("https://x.com/bg.jpg");
    expect(style.bgDim).toBe(40);
    expect(s.files).toContain("https://x.com/bg.jpg");
  });

  it("turns a full-size picture with things over it into the band's background", () => {
    const sec = backdrop({ tag: "body", x: 0, y: 0, w: 1440, h: 900, items: [item({ kind: "image", src: "https://x.com/slide.jpg", x: 0, y: 0, w: 1440, h: 900 }), item({ kind: "heading", text: "Hi", y: 300 })] });
    expect(sec.bgImage).toBe("https://x.com/slide.jpg");
    expect(sec.items.map((i) => i.kind)).toEqual(["heading"]);
  });

  it("stacks lines of text set close together", () => {
    const out = stackUp([item({ kind: "heading", text: "2020", y: 0, h: 24 }), item({ kind: "heading", text: "Title", y: 30, h: 24 }), item({ kind: "text", text: "Body", y: 60, h: 60 }), item({ kind: "text", text: "Far", y: 400, h: 20 })]);
    expect(out.map((o) => o.kind)).toEqual(["stack", "text"]);
    expect(out[0].children).toHaveLength(3);
  });
});

describe("site import: addresses", () => {
  it("turns page addresses into routes", () => {
    expect(routeFor("https://a.com/")).toBe("/");
    expect(routeFor("https://a.com/index.html")).toBe("/");
    expect(routeFor("https://a.com/About Us.html")).toBe("/about-us");
    expect(routeFor("https://a.com/services/web/")).toBe("/services/web");
    expect(pageKey("https://www.a.com/x/?q=1#top")).toBe(pageKey("https://a.com/x"));
  });

  it("matches fonts to the builder's list", () => {
    expect(matchFont("Inter")).toBe("Inter");
    expect(matchFont("Roboto Slab", true)).toBe("Lora");
    expect(matchFont("Helvetica Neue")).toBe("Inter");
    expect(matchFont("Unknown Serif Face", true)).toBe("Lora");
  });

  it("only goes to public websites", () => {
    expect(normaliseUrl("acme.com")?.href).toBe("https://acme.com/");
    expect(normaliseUrl("javascript:alert(1)")).toBeNull();
    expect(normaliseUrl("http://user:pw@acme.com")).toBeNull();
    expect(privateIp("127.0.0.1")).toBe(true);
    expect(privateIp("10.2.3.4")).toBe(true);
    expect(privateIp("169.254.169.254")).toBe(true);
    expect(privateIp("::ffff:192.168.1.1")).toBe(true);
    expect(privateIp("93.184.216.34")).toBe(false);
  });
});
