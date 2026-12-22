import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BLOCKS, makeBlock } from "../src/lib/blocks";
import { EFFECTS, effectIn, effectsOf, fxAttr, sectionFx, withEffect } from "../src/lib/effects/model";
import { playAnyway, EFFECTS_CSS } from "../src/lib/effects/css";
import { effectsSourceFile } from "../src/lib/effects/source";
import { TEXT_FX } from "../src/lib/motion/textfx";
import { compileSite } from "../src/lib/export/compile";
import { DEFAULT_PROJECT } from "../src/lib/project";
import type { Block, Page } from "../src/lib/schema";

const mk = (type: string, props: Record<string, unknown> = {}, children: Block[] = []): Block => makeBlock(type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props }, children });
const fx = (id: string, amount?: number) => ({ [EFFECTS.find((e) => e.id === id)!.slot]: { id, ...(amount === undefined ? {} : { amount }) } });
const pageOf = (children: Block[], props: Record<string, unknown> = {}): Page => ({ id: "home", name: "", route: "/", access: "public", roles: [], root: { id: "root", type: "page", span: { desktop: 12 }, props, bindings: [], actions: [], children } });
const compile = (page: Page) =>
  compileSite({
    pages: [page],
    project: structuredClone(DEFAULT_PROJECT),
    assetPath: (ref) => (ref === "asset:photo" ? "/assets/photo.jpg" : null),
    pictureSize: (ref) => (ref === "asset:photo" ? { width: 4000, height: 3000 } : null),
  }).files;

describe("effects on a block", () => {
  it("adds, changes and removes one per slot", () => {
    const b = mk("section");
    b.props.fx = withEffect(b, "scroll", { id: "stack" });
    b.props.fx = withEffect(b, "bg", { id: "aurora", amount: 80 });
    expect(effectsOf(b).map((a) => a.effect.id).sort()).toEqual(["aurora", "stack"]);
    b.props.fx = withEffect(b, "scroll", { id: "pin" });
    expect(effectIn(b, "scroll")?.effect.id).toBe("pin");
    b.props.fx = withEffect(b, "scroll", null);
    b.props.fx = withEffect(b, "bg", null);
    expect(b.props.fx).toBeUndefined();
  });

  it("ignores effects it doesn't know and ones that don't fit", () => {
    expect(effectsOf(mk("section", { fx: { scroll: { id: "nope" } } }))).toEqual([]);
    expect(effectsOf(mk("heading", { fx: fx("aurora") }))).toEqual([]);
    expect(fxAttr(mk("heading", { fx: "junk" }))).toBeFalsy();
  });

  it("holds a section only when another follows it", () => {
    const a = mk("section", { fx: fx("stack") });
    const b = mk("section");
    const root = pageOf([a, b]).root;
    expect(sectionFx(root, a).hold).toBeTruthy();
    expect(sectionFx(pageOf([b, a]).root, a).hold).toBeFalsy();
  });

  it("keeps a revealed last section under everything else, also after a section that slides", () => {
    const [a, b, last] = [mk("section", { fx: fx("stack") }), mk("section"), mk("section", { fx: fx("reveal") })];
    const { root } = pageOf([a, b, last]);
    expect(sectionFx(root, b).covers).toBe(true);
    expect(sectionFx(root, last)).toMatchObject({ under: true, covers: false });
  });
});

describe("effects in the exported site", () => {
  it("adds nothing to a page without effects", () => {
    const f = compile(pageOf([mk("section", {}, [mk("heading")])]));
    expect(f["lib/effects.ts"]).toBeUndefined();
    expect(f["components/Effects.tsx"]).toBeUndefined();
    expect(f["app/globals.css"]).not.toContain(".fx-");
    expect(f["app/page.tsx"]).not.toContain("data-fx");
  });

  it("writes the attribute, the styles and the player", () => {
    const f = compile(pageOf([mk("section", { fx: { ...fx("aurora"), ...fx("stack") } }, [mk("card", { fx: fx("tilt", 70) })]), mk("section")]));
    expect(f["app/page.tsx"]).toContain("pointer:tilt:70");
    expect(f["app/page.tsx"]).toContain("fx-deco fx-aurora");
    expect(f["app/page.tsx"]).toContain("<Effects");
    expect(f["lib/effects.ts"]).toContain("startEffects");
    expect(f["app/globals.css"]).toContain(".fx-aurora");
  });

  it("draws a moving background picture in its own layer, resized like any other", () => {
    const f = compile(pageOf([mk("section", { fx: fx("parallax"), style: { bgImage: "asset:photo" } }, [mk("heading")])]));
    expect(f["app/globals.css"]).toMatch(/> \.fx-bg > \.fx-pic \{[^}]*\/assets\/img\/photo-\d+\.webp/);
    expect(f["app/globals.css"].match(/\.b-[\w-]+ \{[^}]*photo-/)).toBeNull();
  });

  it("serves the pictures of the moving blocks in every width", () => {
    const f = compile(pageOf([mk("marquee", { items: [{ src: "asset:photo", text: "Client" }] }), mk("story", { items: [{ title: "One", text: "a", src: "asset:photo", alt: "A" }, { title: "Two", text: "b", src: "", alt: "" }] }), mk("compare", { before: "asset:photo", after: "asset:photo" })]));
    const page = f["app/page.tsx"];
    expect(page).toContain('className="mq ');
    expect(page).toContain("data-story");
    expect(page).toContain("<Compare");
    expect(page).not.toContain('"/assets/photo.jpg"');
    // 40px high and 4:3: no need for a big copy.
    expect(page).toContain('sizes="54px"');
  });

  it("has the logo intro and the cursor only when turned on", () => {
    expect(compile(pageOf([mk("section")]))["app/page.tsx"]).not.toContain("fx-intro");
    const f = compile(pageOf([mk("section")], { fx: { ...fx("intro"), ...fx("ringcursor") } }));
    expect(f["app/page.tsx"]).toContain("fx-intro");
    expect(f["app/page.tsx"]).toContain("cursor:ringcursor");
  });
});

it("the player shipped with sites is the current one (npm run sync:effects)", () => {
  expect(readFileSync("src/lib/export/effects-source.ts", "utf8")).toBe(effectsSourceFile(readFileSync("src/lib/effects/runtime.ts", "utf8")));
});

it("playAnyway leaves no rule that waits for the computer's motion setting", () => {
  expect(EFFECTS_CSS).toContain("prefers-reduced-motion");
  expect(playAnyway(EFFECTS_CSS)).not.toMatch(/prefers-reduced-motion:\s*(reduce|no-preference)\)/);
});

it("every headline effect reaches the exported page", () => {
  for (const { id } of TEXT_FX) expect(compile(pageOf([mk("heading", { textFx: id })]))["app/page.tsx"]).toContain(`data-textfx="${id}"`);
});
