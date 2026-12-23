import { describe, expect, it, vi } from "vitest";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fillCopy } from "@/lib/components";
import { compileSite } from "@/lib/export/compile";
import { categoryOf, filterSettings, isFiltered } from "@/lib/filter";
import type { CmsCollection } from "@/lib/project";
import type { Block } from "@/lib/schema";
import { askedFor, categoryList, isIn } from "@/site/categories";
import Filter from "@/site/Filter";
import { blk, page, project } from "./helpers";

// Vitest compiles JSX to React.createElement.
vi.stubGlobal("React", React);

const compile = (blocks: Block[], collections: CmsCollection[] = []) => compileSite({ pages: [page("/", blocks)], project: project({ collections }), assetPath: () => null });

describe("categories", () => {
  it("lists each one once, in order, whatever the capitals and commas", () => {
    expect(categoryList(["Shoes, Sale", "", " shoes ", "Bags,,sale"])).toEqual(["Shoes", "Sale", "Bags"]);
    expect(isIn("Shoes, Sale", "sale")).toBe(true);
    expect(isIn("Shoes", "Shoe")).toBe(false);
    expect(isIn("", "")).toBe(true);
  });
  it("reads the picked one from the address, only when the list has it", () => {
    expect(askedFor("?filter=sale", ["Shoes", "Sale"])).toBe("Sale");
    expect(askedFor("?filter=Hats", ["Shoes"])).toBe("");
    expect(askedFor("?filter=Ko%C5%BEa%20%26%20krzno", ["Koža & krzno"])).toBe("Koža & krzno");
    expect(askedFor("", ["Shoes"])).toBe("");
  });
});

describe("the filter", () => {
  const settings = filterSettings(blk("g", "grid", {}), "sr");
  const html = (of: string[], limit = 0) => renderToStaticMarkup(React.createElement(Filter, { name: "x", settings, of, limit }, of.map((c, i) => React.createElement("p", { key: i }, c))));
  it("has a button per category and hides what is past the limit", () => {
    const out = html(["A", "B", "A"], 2);
    expect(out.match(/<button/g)).toHaveLength(3);
    expect(out).toContain(">Sve<");
    expect(out).toContain(":nth-child(3){display:none!important}");
    expect(out).not.toContain(":nth-child(2)");
  });
  it("shows no buttons with nothing to choose between", () => {
    expect(html(["A", "a", ""])).not.toContain("<button");
  });
});

const card = (id: string, category: string) => blk(id, "card", { props: { category }, children: [blk(`${id}t`, "text", { props: { text: id } })] });

describe("a filter in the exported site", () => {
  it("wraps a grid whose elements have categories", () => {
    const grid = blk("g", "grid", { props: { filter: true }, children: [card("a", "Shoes"), card("b", "Bags"), { ...card("c", "Hats"), hidden: true }] });
    const { files, warnings } = compile([grid]);
    expect(warnings).toEqual([]);
    const code = files["app/page.tsx"];
    expect(code).toContain(`<Filter name={"b-g"} className="b-g"`);
    expect(code).toContain(`of={["Shoes","Bags"]} at={[".b-a",".b-b"]} inside`);
    expect(Object.keys(files)).toEqual(expect.arrayContaining(["components/Filter.tsx", "components/categories.ts"]));
    expect(files["app/globals.css"]).toContain(".ft-bar");
  });
  it("leaves a grid alone when it is off, or has one category", () => {
    for (const g of [blk("g", "grid", { children: [card("a", "Shoes"), card("b", "Bags")] }), blk("g", "grid", { props: { filter: true }, children: [card("a", "Shoes")] })]) {
      const { files } = compile([g]);
      expect(files["app/page.tsx"]).not.toContain("Filter");
      expect(files["components/Filter.tsx"]).toBeUndefined();
      expect(files["app/globals.css"]).not.toContain("ft-bar");
    }
  });
  it("puts every item of a filtered list on the page, and the limit on what shows", () => {
    const col: CmsCollection = {
      id: "c1", name: "Products", slug: "products",
      fields: [{ id: "f1", name: "Name", type: "text" }, { id: "f2", name: "Category", type: "text" }, { id: "f3", name: "Picture", type: "image" }],
      items: ["Shoes", "Bags", "Shoes"].map((c, i) => ({ id: `i${i}`, status: "published", updatedAt: 0, data: { f1: `N${i}`, f2: c, f3: "https://example.com/a.jpg" } })),
    };
    const props = { collectionId: "c1", titleField: "f1", imageField: "f3", limit: 2 };
    for (const look of ["cards", "plain"]) {
      const on = compile([blk("l", "collection", { props: { ...props, look, firstBig: look === "plain", filterField: "f2" } })], [col]).files;
      expect(on["app/page.tsx"]).toContain(`String(item["category"] ?? "")`);
      expect(on["app/page.tsx"]).toContain("limit={2}");
      expect(on["app/page.tsx"]).not.toContain(".slice(");
      // The first list on the page too: hidden pictures must not load.
      expect(on["app/page.tsx"]).toContain(`loading="lazy"`);
      if (look === "plain") expect(on["app/globals.css"]).toContain(".b-l__grid:not([data-picked]) > .b-l__card:first-child");
      const off = compile([blk("l", "collection", { props: { ...props, look, filterField: "gone" } })], [col]).files;
      expect(off["app/page.tsx"]).toContain(".slice(0, 2)");
      expect(off["components/Filter.tsx"]).toBeUndefined();
    }
  });
  it("gives a photo gallery its categories only when the filter is on", () => {
    const photos = [{ src: "https://example.com/1.jpg", alt: "", caption: "", category: "Rooms" }, { src: "https://example.com/2.jpg", alt: "", caption: "", category: "Garden" }];
    const on = compile([blk("p", "photoGallery", { props: { photos, filter: true } })]).files;
    expect(on["app/page.tsx"]).toContain(`"category":"Garden"`);
    expect(on["app/page.tsx"]).not.toContain("import Filter");
    expect(on["app/globals.css"]).toContain(".ft-bar");
    const off = compile([blk("p", "photoGallery", { props: { photos } })]).files;
    expect(off["app/page.tsx"]).not.toContain("Garden\"");
    // The gallery's file still imports it.
    expect(off["components/Filter.tsx"]).toBeDefined();
    expect(off["app/globals.css"]).not.toContain(".ft-bar");
  });
});

describe("categories on blocks", () => {
  it("stay when a reusable block's copy is refreshed", () => {
    const copy = card("a", "Shoes");
    const def = { id: "s", name: "Card", rev: 2, createdAt: 0, variants: [], block: card("d", "Bags") };
    expect(categoryOf(fillCopy(copy, def))).toBe("Shoes");
    expect(categoryOf(fillCopy({ ...copy, props: {} }, def))).toBe("");
  });
  it("only count on blocks that can have a filter", () => {
    expect(isFiltered(blk("s", "stack", { props: { filter: true } }))).toBe(false);
    expect(isFiltered(blk("c", "collection", { props: { filterField: "f" } }))).toBe(true);
  });
});
