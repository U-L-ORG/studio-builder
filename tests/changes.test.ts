import { describe, expect, it } from "vitest";
import { describeChange } from "@/lib/changes";
import { blk, root } from "./helpers";

const heading = (extra = {}) => blk("h1", "heading", { props: { text: "Hi" }, place: { desktop: { col: 1, row: 1, w: 4, h: 1 } }, ...extra });
const section = (children = [heading()], props = { rows: 3 }) => blk("s1", "section", { props, children });

describe("describeChange", () => {
  it("names added and deleted blocks", () => {
    expect(describeChange(root([section([])]), root([section()]))).toBe("Added Heading 1");
    expect(describeChange(root([section()]), root([section([])]))).toBe("Deleted Heading 1");
    expect(describeChange(root([]), root([section()]))).toBe("Added Section 1");
  });

  it("tells moves, resizes, text edits and styling apart", () => {
    const before = root([section()]);
    expect(describeChange(before, root([section([heading({ place: { desktop: { col: 3, row: 1, w: 4, h: 1 } } })])]))).toBe("Moved Heading 1");
    expect(describeChange(before, root([section([heading({ place: { desktop: { col: 1, row: 1, w: 6, h: 1 } } })])]))).toBe("Resized Heading 1");
    expect(describeChange(before, root([section([heading({ props: { text: "Hello" } })])]))).toBe("Edited the text of Heading 1");
    expect(describeChange(before, root([section([heading({ props: { text: "Hi", style: { color: "red" } } })])]))).toBe("Styled Heading 1");
    expect(describeChange(before, root([section([heading()], { rows: 5 })]))).toBe("Resized Section 1");
  });

  it("names reordered sections", () => {
    const a = blk("a", "section", { props: { rows: 1 } });
    const b = blk("b", "section", { props: { rows: 1 } });
    expect(describeChange(root([a, b]), root([b, a]))).toBe("Reordered sections");
  });
});
