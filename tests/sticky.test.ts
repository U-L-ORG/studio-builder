import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { stickyAttr, stickyFxOf } from "@/lib/sticky";
import { blk, page, project } from "./helpers";

const section = (props: Record<string, unknown>) => blk("nav", "section", { props: { cellGrid: 18, rows: 2, ...props } });

describe("stickyFxOf", () => {
  it("only applies to sections stuck to the top with an effect on", () => {
    expect(stickyFxOf(section({ pin: "top" }))).toBeNull();
    expect(stickyFxOf(section({ pin: "bottom", pinShadow: true }))).toBeNull();
    expect(stickyFxOf(blk("c", "card", { props: { pin: "top", pinShadow: true } }))).toBeNull();
    expect(stickyFxOf(section({ pin: "top", pinShadow: true, pinHide: true }))).toEqual({ shadow: true, hide: true });
    expect(stickyAttr({ shadow: false, hide: true })).toBe("hide");
  });
});

describe("export", () => {
  it("marks the section and adds the scroll watcher and its CSS", () => {
    const out = compileSite({ pages: [page("/", [section({ pin: "top", pinShadow: true })]), page("/b", [section({})], "B")], project: project(), assetPath: () => null });
    expect(out.files["app/page.tsx"]).toContain(`<section className="b-nav" data-sticky="shadow">`);
    expect(out.files["app/page.tsx"]).toContain("<StickyNav />");
    expect(out.files["app/b/page.tsx"]).not.toContain("StickyNav");
    expect(out.files["components/StickyNav.tsx"]).toContain("data-hidden");
    expect(out.files["app/globals.css"]).toContain('[data-sticky~="shadow"][data-scrolled]');
  });
  it("adds nothing for a plain sticky section", () => {
    const out = compileSite({ pages: [page("/", [section({ pin: "top" })])], project: project(), assetPath: () => null });
    expect(out.files).not.toHaveProperty(["components/StickyNav.tsx"]);
    expect(out.files["app/globals.css"]).toContain("position: sticky");
  });
});
