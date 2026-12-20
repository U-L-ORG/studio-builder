import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { hoverCss, hoverOf } from "@/lib/hover";
import { blk, page, project } from "./helpers";

describe("hoverOf", () => {
  it("is null with nothing set, or on blocks that can't have one", () => {
    expect(hoverOf(blk("a", "button"))).toBeNull();
    expect(hoverOf(blk("a", "button", { props: { hover: { ms: 300 } } }))).toBeNull();
    expect(hoverOf(blk("a", "table", { props: { hover: { bg: "theme:accent" } } }))).toBeNull();
  });
  it("reads and limits the values", () => {
    expect(hoverOf(blk("a", "card", { props: { hover: { bg: "theme:accent", lift: 99, scale: 100, shadow: "xl" } } }))).toEqual({ bg: "theme:accent", fg: undefined, border: undefined, shadow: undefined, lift: 40, scale: undefined, press: false, ms: 200 });
  });
});

describe("hoverCss", () => {
  const css = hoverCss(".x", { bg: "theme:accent", fg: "#fff", shadow: "md", lift: 4, scale: 104, press: true, ms: 250 });
  it("changes the look on hover, only where hovering exists, and on keyboard focus", () => {
    expect(css).toContain("@media (hover: hover) {\n  .x:hover {");
    expect(css).toContain("background-color: var(--site-accent);");
    expect(css).toContain("--fg: #fff;");
    expect(css).toContain(".x:focus-visible {");
    expect(css).toContain("transform: translateY(-4px) scale(1.04);");
    expect(css).toContain("transition: background-color 250ms ease");
  });
  it("shrinks when pressed and keeps still for reduced motion", () => {
    expect(css).toMatch(/\.x:active \{\n {2}transform: translateY\(-4px\) scale\(1\.0088\);/);
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
  it("can't be broken out of with a colour", () => {
    expect(hoverCss(".x", { bg: "red;} body{display:none", ms: 100 })).not.toContain("}body");
    expect(hoverCss(".x", { bg: "red;} body{display:none", ms: 100 })).not.toMatch(/red;\}/);
  });
  it("marks rules important for the editor", () => {
    expect(hoverCss("[data-block-id=a]", { bg: "#000", ms: 100 }, true)).toContain("background-color: #000 !important;");
  });
});

describe("export", () => {
  it("writes hover CSS for a leaf's element and a container's box", () => {
    const out = compileSite({
      pages: [page("/", [blk("btn", "button", { props: { label: "Go", href: "/", hover: { bg: "theme:dark" } } }), blk("crd", "card", { props: { hover: { lift: 6 } } })])],
      project: project(),
      assetPath: () => null,
    });
    const g = out.files["app/globals.css"];
    expect(g).toContain("/* Hover and press */");
    expect(g).toContain(".b-btn__e:hover");
    expect(g).toContain(".b-crd:hover");
  });
});
