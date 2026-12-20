import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { fxPieces, pageTransitionOf, textFxOf } from "@/lib/motion/textfx";
import { blk, page, project, root } from "./helpers";

describe("text effects", () => {
  it("reads the block's effect with defaults, only on headings and text", () => {
    expect(textFxOf(blk("h", "heading", { props: { textFx: "words" } }))).toEqual({ kind: "words", trigger: "inView", step: 80 });
    expect(textFxOf(blk("t", "text", { props: { textFx: "typewriter", textFxTrigger: "load", textFxStep: 20 } }))).toEqual({ kind: "typewriter", trigger: "load", step: 20 });
    expect(textFxOf(blk("b", "button", { props: { textFx: "words" } }))).toBeNull();
    expect(textFxOf(blk("t", "text", { props: {} }))).toBeNull();
  });

  it("cuts text into words or letters, keeping spaces as plain text", () => {
    expect(fxPieces("Hi  there", "words")).toEqual([["Hi"], "  ", ["there"]]);
    expect(fxPieces("Hi yo", "typewriter")).toEqual([["H", "i"], " ", ["y", "o"]]);
  });

  it("exports animated spans with growing delays, and the observer only when needed", () => {
    const out = compileSite({
      pages: [page("/", [blk("h", "heading", { props: { text: "Hi **you**", textFx: "words" } })]), page("/b", [blk("t", "text", { props: { text: "Ok", textFx: "typewriter", textFxTrigger: "load" } })], "B")],
      project: project(),
      assetPath: () => null,
    });
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`data-textfx="words"`);
    expect(home).toContain(`<strong><span className="fx-u" style={{ animationDelay: "80ms" }}>{"you"}</span></strong>`);
    expect(home).toContain("<TextFx />");
    const b = out.files["app/b/page.tsx"];
    expect(b).toContain(`data-textfx="typewriter" data-in`);
    expect(b).not.toContain("TextFx");
    expect(out.files["app/globals.css"]).toContain("@keyframes fx-word");
    expect(out.files["components/TextFx.tsx"]).toContain("IntersectionObserver");
  });
});

describe("page transitions", () => {
  it("reads the page's transition and clamps its length", () => {
    expect(pageTransitionOf(root())).toBeNull();
    expect(pageTransitionOf(blk("root", "page", { props: { transition: "zoom", transitionMs: 99999 } }))).toEqual({ kind: "zoom", ms: 3000 });
  });

  it("exports the entrance on <main> with its CSS", () => {
    const p = page("/", []);
    p.root.props = { transition: "fade" };
    const out = compileSite({ pages: [p], project: project(), assetPath: () => null });
    expect(out.files["app/page.tsx"]).toContain(`<main className="page" data-enter="fade" style={{ animationDuration: "450ms" }}>`);
    expect(out.files["app/globals.css"]).toContain("@keyframes page-fade");
    expect(out.files["app/globals.css"]).toContain("prefers-reduced-motion: no-preference");
  });
});
