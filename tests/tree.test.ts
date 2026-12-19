import { describe, expect, it } from "vitest";
import {
  autoLabels,
  cloneWithNewIds,
  findBlock,
  findParent,
  flatten,
  insertBlock,
  isAncestor,
  mapBlock,
  moveBlock,
  newId,
  pathTo,
  removeBlock,
  spanAt,
} from "@/lib/tree";
import { BlockSchema } from "@/lib/schema";
import { blk, root } from "./helpers";

// root
// ├── s1 (section)
// │   ├── h1 (heading)
// │   └── c1 (card)
// │       └── t1 (text)
// └── s2 (section)
const sample = () =>
  root([
    blk("s1", "section", { children: [blk("h1", "heading"), blk("c1", "card", { children: [blk("t1", "text")] })] }),
    blk("s2", "section"),
  ]);
const ids = (b: { id: string; children: { id: string }[] }) => b.children.map((c) => c.id);

describe("lookups", () => {
  const tree = sample();

  it("findBlock finds root, deep blocks, and returns null for unknown ids", () => {
    expect(findBlock(tree, "root")).toBe(tree);
    expect(findBlock(tree, "t1")?.type).toBe("text");
    expect(findBlock(tree, "nope")).toBeNull();
  });

  it("findParent gives the parent and index", () => {
    const hit = findParent(tree, "c1");
    expect(hit?.parent.id).toBe("s1");
    expect(hit?.index).toBe(1);
    expect(findParent(tree, "root")).toBeNull();
  });

  it("pathTo and isAncestor follow the tree", () => {
    expect(pathTo(tree, "t1")).toEqual(["root", "s1", "c1", "t1"]);
    expect(pathTo(tree, "nope")).toEqual([]);
    expect(isAncestor(tree, "s1", "t1")).toBe(true);
    expect(isAncestor(tree, "t1", "t1")).toBe(false);
    expect(isAncestor(tree, "s2", "t1")).toBe(false);
  });

  it("flatten is depth-first, root first", () => {
    expect(flatten(tree).map((b) => b.id)).toEqual(["root", "s1", "h1", "c1", "t1", "s2"]);
  });
});

describe("edits never mutate and keep untouched branches", () => {
  it("mapBlock replaces one block and keeps sibling references", () => {
    const tree = sample();
    const before = structuredClone(tree);
    const next = mapBlock(tree, "t1", (b) => ({ ...b, props: { text: "hi" } }));
    expect(findBlock(next, "t1")?.props.text).toBe("hi");
    expect(next.children[1]).toBe(tree.children[1]); // s2 untouched
    expect(tree).toEqual(before);
  });

  it("mapBlock returns the same tree when the id is missing", () => {
    const tree = sample();
    expect(mapBlock(tree, "nope", (b) => ({ ...b }))).toBe(tree);
  });

  it("removeBlock removes at any depth and is a no-op for unknown ids", () => {
    const tree = sample();
    expect(findBlock(removeBlock(tree, "t1"), "t1")).toBeNull();
    expect(ids(removeBlock(tree, "s1"))).toEqual(["s2"]);
    expect(removeBlock(tree, "nope")).toBe(tree);
  });

  it("insertBlock clamps the index into range", () => {
    const tree = sample();
    expect(ids(insertBlock(tree, "root", 0, blk("x", "text")))).toEqual(["x", "s1", "s2"]);
    expect(ids(insertBlock(tree, "root", 99, blk("x", "text")))).toEqual(["s1", "s2", "x"]);
    expect(ids(insertBlock(tree, "root", -5, blk("x", "text")))).toEqual(["x", "s1", "s2"]);
  });
});

describe("moveBlock", () => {
  it("moves into another parent", () => {
    const next = moveBlock(sample(), "h1", "s2", 0);
    expect(ids(findBlock(next, "s1")!)).toEqual(["c1"]);
    expect(ids(findBlock(next, "s2")!)).toEqual(["h1"]);
  });

  it("counts the index before the move when reordering in the same parent", () => {
    const tree = root([blk("a", "text"), blk("b", "text"), blk("c", "text")]);
    // Drop "a" in the slot after "b" (index 2 before the move).
    expect(ids(moveBlock(tree, "a", "root", 2))).toEqual(["b", "a", "c"]);
    expect(ids(moveBlock(tree, "a", "root", 3))).toEqual(["b", "c", "a"]);
    expect(ids(moveBlock(tree, "c", "root", 0))).toEqual(["c", "a", "b"]);
  });

  it("refuses to move a block into itself or its own descendant", () => {
    const tree = sample();
    expect(moveBlock(tree, "s1", "s1", 0)).toBe(tree);
    expect(moveBlock(tree, "s1", "c1", 0)).toBe(tree);
  });

  it("ignores unknown blocks", () => {
    const tree = sample();
    expect(moveBlock(tree, "nope", "s2", 0)).toBe(tree);
  });
});

describe("ids and labels", () => {
  it("newId is unique and uses the prefix", () => {
    const seen = new Set(Array.from({ length: 500 }, () => newId("sec")));
    expect(seen.size).toBe(500);
    for (const id of seen) expect(id.startsWith("sec_")).toBe(true);
  });

  it("cloneWithNewIds gives every block a fresh id and keeps the shape", () => {
    const s1 = sample().children[0];
    const copy = cloneWithNewIds(s1);
    const a = flatten(s1);
    const b = flatten(copy);
    expect(b.map((x) => x.type)).toEqual(a.map((x) => x.type));
    for (const x of b) expect(a.some((y) => y.id === x.id)).toBe(false);
    expect(new Set(b.map((x) => x.id)).size).toBe(b.length);
  });

  it("spanAt falls back tablet → desktop and mobile → 12", () => {
    const b = blk("x", "text", { span: { desktop: 4 } });
    expect(spanAt(b, "desktop")).toBe(4);
    expect(spanAt(b, "tablet")).toBe(4);
    expect(spanAt(b, "mobile")).toBe(12);
    const c = blk("y", "text", { span: { desktop: 4, tablet: 6, mobile: 3 } });
    expect([spanAt(c, "tablet"), spanAt(c, "mobile")]).toEqual([6, 3]);
  });

  it("autoLabels numbers per type in page order and keeps custom names", () => {
    const tree = sample();
    tree.children[1].name = "Footer";
    const labels = autoLabels(tree, (t) => t[0].toUpperCase() + t.slice(1));
    expect(labels.get("s1")).toBe("Section 1");
    expect(labels.get("s2")).toBe("Footer");
    expect(labels.get("h1")).toBe("Heading 1");
    expect(labels.has("root")).toBe(false);
  });
});

describe("schema", () => {
  it("parses a stored tree and fills motion defaults", () => {
    const parsed = BlockSchema.parse({
      ...sample(),
      children: [{ ...blk("m", "text"), motion: { tracks: [{ prop: "opacity", keys: [{ t: 0, v: 0 }, { t: 1, v: 1 }] }] } }],
    });
    expect(parsed.children[0].motion).toMatchObject({ trigger: "load", durationMs: 600, once: true, respectReducedMotion: true });
  });

  it("rejects spans outside 1-12", () => {
    expect(() => BlockSchema.parse(blk("x", "text", { span: { desktop: 13 } }))).toThrow();
    expect(() => BlockSchema.parse(blk("x", "text", { span: { desktop: 0 } }))).toThrow();
  });
});
