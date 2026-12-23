import { describe, expect, it } from "vitest";
import { makeBlock } from "../src/lib/blocks";
import { ITEMS, TARGETS, itemsFor, landing, targetOf } from "../src/components/editor/effect-items";
import type { Block } from "../src/lib/schema";

const item = (key: string) => ITEMS.find((i) => i.key === key)!;
const heading = makeBlock("heading");
const inCard = makeBlock("text");
const card = makeBlock("card", { children: [inCard] });
const picture = makeBlock("image");
const first = makeBlock("section", { children: [heading, card, picture] });
const last = makeBlock("section");
const root: Block = { ...makeBlock("stack", { children: [first, last] }), id: "root", type: "page" };
const on = (key: string, b: Block) => {
  const to = landing(item(key), root, b.id);
  return "block" in to ? to.block.id : to.why;
};

describe("effects by what they work on", () => {
  it("offers each kind of element only what works on it", () => {
    const keys = (t: (typeof TARGETS)[number]["id"]) => itemsFor(t).map((i) => i.key);
    expect(keys("text")).toEqual(expect.arrayContaining(["text:letters", "effect:float", "motion:fade-up"]));
    expect(keys("text")).not.toEqual(expect.arrayContaining(["effect:aurora"]));
    expect(keys("picture")).toContain("effect:iris");
    expect(keys("button")).toContain("effect:tilt");
    expect(keys("button")).not.toContain("motion:stagger");
    expect(keys("section")).toContain("effect:aurora");
    expect(keys("section")).not.toContain("text:letters");
    expect(itemsFor("page").every((i) => i.when === "page")).toBe(true);
  });

  it("lists every effect somewhere, under a name of its own for that element", () => {
    const seen = new Set(TARGETS.flatMap((t) => itemsFor(t.id)));
    expect(ITEMS.filter((i) => !seen.has(i)).map((i) => i.key)).toEqual([]);
    expect(new Set(ITEMS.map((i) => i.key)).size).toBe(ITEMS.length);
  });

  it("knows what an element is", () => {
    expect([heading, picture, card, first, root].map(targetOf)).toEqual(["text", "picture", "box", "section", "page"]);
  });
});

describe("dropping an effect on an element", () => {
  it("lands on the element when it works there", () => {
    expect(on("text:letters", heading)).toBe(heading.id);
    expect(on("effect:iris", picture)).toBe(picture.id);
  });
  it("goes to the nearest element around it that it works on", () => {
    expect(on("effect:tilt", inCard)).toBe(card.id);
    expect(on("effect:aurora", heading)).toBe(first.id);
    expect(on("effect:progress", heading)).toBe("root");
  });
  it("is refused, with the reason, where it doesn't work", () => {
    expect(on("text:letters", picture)).toMatch(/only works on a heading or text/);
    expect(on("effect:tilt", heading)).toMatch(/only works on/);
    expect(on("effect:reveal", heading)).toMatch(/last section/);
    expect(on("effect:stack", last)).toMatch(/section after it/);
    expect(on("text:letters", root)).toMatch(/only works on/);
  });
  it("leaves locked elements alone", () => {
    const locked = { ...root, children: [{ ...first, children: [{ ...heading, locked: true }] }] };
    expect(landing(item("text:letters"), locked, heading.id)).toHaveProperty("why");
  });
});
