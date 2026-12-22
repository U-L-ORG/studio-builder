import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { siteSources } from "../scripts/site-sources";
import { BLOCKS } from "@/lib/blocks";
import { cleanPhone, contactHref, mapSrc, socialItems, socialSettings } from "@/lib/business";
import { checkSite } from "@/lib/checker";
import { DEFAULT_CONSENT } from "@/lib/consent";
import { compileSite } from "@/lib/export/compile";
import type { Project } from "@/lib/project";
import { blk, page, project } from "./helpers";

const mk = (type: string, props: Record<string, unknown> = {}, id = "x") => blk(id, type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props } });
const compile = (blocks: ReturnType<typeof blk>[], more: Partial<Project> = {}) => compileSite({ pages: [page("/", blocks)], project: project(more), assetPath: (r) => (r === "asset:gone" ? null : `/assets/${r.slice(6)}.jpg`) });
const messages = (b: ReturnType<typeof blk>, more: Partial<Project> = {}) => checkSite([page("/", [b])], project(more)).map((i) => i.message).join("\n");

it("the export's copy of src/site is up to date (npm run sync:site)", () => {
  expect(readFileSync("src/lib/export/site-sources.ts", "utf8").replace(/\r\n/g, "\n")).toBe(siteSources());
});

describe("contact button", () => {
  const href = (props: Record<string, unknown>) => contactHref(mk("contactButton", props));
  it("cleans numbers as people write them", () => {
    expect(["+381 (0)64 123-4567", "00381 64/123 4567", "064 123 4567", "abc"].map(cleanPhone)).toEqual(["+381641234567", "+381641234567", "0641234567", null]);
  });
  it("links to each app", () => {
    const phone = "+381 64 123 4567";
    expect(href({ phone, message: "Zdravo & ćao" })).toEqual({ href: "https://wa.me/381641234567?text=Zdravo%20%26%20%C4%87ao" });
    expect(href({ channel: "viber", phone })).toEqual({ href: "viber://chat?number=%2B381641234567" });
    expect(href({ channel: "call", phone: "064 123 4567" })).toEqual({ href: "tel:0641234567" });
    expect(href({ channel: "email", email: "info@cafe.rs", subject: "Sto za 2" })).toEqual({ href: "mailto:info@cafe.rs?subject=Sto%20za%202" });
  });
  it("says what is missing, and leaves a dead button out of the site", () => {
    expect(href({ phone: "064 123 4567" })).toEqual({ problem: "country" });
    expect(href({ channel: "email", email: "a@b.co?bcc=x@y.z" })).toEqual({ problem: "email" });
    expect(messages(mk("contactButton", { phone: "064 123 4567" }))).toContain("without its country code");
    const out = compile([mk("contactButton")]);
    expect(out.files["app/page.tsx"]).not.toContain("ContactButton");
    expect(out.warnings.join()).toContain("no usable number");
  });
});

describe("map", () => {
  it("needs no key, and only takes Google's own code", () => {
    const u = new URL(mapSrc(mk("mapEmbed", { address: "Kafana & bar, Beograd" }), "sr")!);
    expect(u.origin + u.pathname).toBe("https://www.google.com/maps");
    expect(Object.fromEntries(u.searchParams)).toEqual({ q: "Kafana & bar, Beograd", z: "15", hl: "sr-Latn", output: "embed" });
    expect(mapSrc(mk("mapEmbed", { code: '<iframe src="https://www.google.com/maps/embed?pb=1&amp;x=2"></iframe>' }), "en")).toBe("https://www.google.com/maps/embed?pb=1&x=2");
    expect(mapSrc(mk("mapEmbed", { code: "https://evil.example/google.com/maps", address: "x" }), "en")).toBeNull();
  });
  it("waits for the cookie banner when there is one, and the banner asks about it", () => {
    const map = mk("mapEmbed", { address: "Beograd" });
    expect(compile([map]).files["app/page.tsx"]).toContain('"wait":"no"');
    const out = compile([map], { consent: { ...DEFAULT_CONSENT, enabled: true, version: 4 } });
    expect(out.files["app/page.tsx"]).toContain('"wait":"consent","version":4');
    expect(out.files["app/layout.tsx"]).toContain('kinds={["external"]}');
    expect(compile([mk("mapEmbed", { address: "Beograd", load: "click" })], { consent: { ...DEFAULT_CONSENT, enabled: true } }).files["app/layout.tsx"]).toContain("kinds={[]}");
    expect(messages(map)).toContain("before visitors agree");
  });
});

describe("social links", () => {
  it("recognises networks from what was typed", () => {
    const items = socialItems(mk("socialLinks", { links: ["instagram.com/kafana", "https://m.facebook.com/kafana", "https://notx.com/a", "javascript:alert(1)", "https://www.instagram.com/"].map((href) => ({ href })) }));
    expect(items.map((x) => [x.name, x.profile])).toEqual([["Instagram", true], ["Facebook", true], ["notx.com", true], ["", false], ["Instagram", false]]);
  });
  it("exports only real addresses, and the check points out unfinished ones", () => {
    const b = mk("socialLinks", { links: [{ href: "x.com/a" }, { href: "javascript:alert(1)" }] });
    expect(socialSettings(b).links.map((l) => l.href)).toEqual(["https://x.com/a"]);
    expect(compile([b]).files["app/page.tsx"]).not.toContain("javascript:");
    expect(messages(mk("socialLinks"))).toContain("Instagram's own home page");
  });
});

describe("photo gallery", () => {
  const photos = [{ src: "asset:a", alt: "Sto", caption: "Ručak" }, { src: "asset:gone", alt: "", caption: "" }, { src: "javascript:x", alt: "", caption: "" }];
  it("exports its photos, uploads included, in the site's language", () => {
    const out = compile([mk("photoGallery", { photos })], { settings: { ...project().settings, language: "sr" } });
    const code = out.files["app/page.tsx"];
    expect(code).toContain('"src":"/assets/a.jpg"');
    expect(code).toContain('"close":"Zatvori"');
    expect(code).not.toContain("javascript:x");
    expect(out.usedAssets).toEqual(["asset:a"]);
    expect(out.files["components/PhotoGallery.tsx"]).toContain("showModal");
    expect(out.files["app/globals.css"]).toMatch(/--pg-columns: 3;[\s\S]*max-width: 640px[\s\S]*--pg-columns: 2;/);
  });
  it("is left out while empty", () => {
    const out = compile([mk("photoGallery")]);
    expect(out.files["app/page.tsx"]).not.toContain("PhotoGallery");
    expect(out.warnings.join()).toContain("has no photos");
  });
  it("asks for alt text", () => {
    expect(messages(mk("photoGallery", { photos: [{ src: "a", alt: "", caption: "" }, { src: "b", alt: "B", caption: "" }] }))).toContain("1 photo in a gallery");
  });
});
