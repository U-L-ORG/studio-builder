import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { resolveStyles } from "@/lib/shared-styles";
import { blk, page, project, root } from "./helpers";

const primary = { id: "sty1", name: "Primary button", type: "button", style: { bg: "#ff0066", radius: 24 } };
const linked = (id: string, own = {}) => blk(id, "button", { props: { label: "Go", href: "#", styleRef: "sty1", style: own } });

describe("saved styles", () => {
  it("gives linked blocks the saved look and leaves the rest alone", () => {
    const plain = blk("b0", "button", { props: { label: "Plain", style: { bg: "#000" } } });
    const tree = root([blk("s", "section", { children: [linked("b1", { bg: "#111" }), plain] })]);
    const out = resolveStyles(tree, [primary]);
    expect(out.children[0].children[0].props.style).toEqual({ bg: "#ff0066", radius: 24 });
    expect(out.children[0].children[1]).toBe(plain);
    expect(resolveStyles(tree, [])).toBe(tree);
  });

  it("falls back to the block's own look when the style was deleted", () => {
    const tree = root([linked("b1", { bg: "#111" })]);
    expect(resolveStyles(tree, [{ ...primary, id: "other" }]).children[0].props.style).toEqual({ bg: "#111" });
  });

  it("exports the saved look", () => {
    const out = compileSite({ pages: [page("/", [linked("b1")])], project: project({ styles: [primary] }), assetPath: () => null });
    expect(Object.values(out.files).join("\n").toLowerCase()).toContain("#ff0066");
  });
});
