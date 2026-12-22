import { describe, expect, it } from "vitest";
import { ADDRESS, addressPart, cmsAddresses, cmsRow, itemRoute } from "@/lib/cms-pages";
import { boundColumn, pageCollection, withBinding } from "@/lib/data/app";
import { generateItemPage } from "@/lib/data/blocks";
import { checkSite } from "@/lib/checker";
import { compileSite } from "@/lib/export/compile";
import { parseProject, type CmsCollection } from "@/lib/project";
import { blk, page, project } from "./helpers";

const item = (id: string, title: string, extra: Partial<CmsCollection["items"][number]> = {}) => ({ id, status: "published" as const, data: { f1: title, f2: "Body text" }, updatedAt: 0, ...extra });
const posts = (items: CmsCollection["items"]): CmsCollection => ({
  id: "c1",
  name: "Posts",
  slug: "posts",
  fields: [
    { id: "f1", name: "Title", type: "text" },
    { id: "f2", name: "Body", type: "textarea" },
    { id: "f3", name: "Cover", type: "image" },
  ],
  items,
});

describe("item addresses", () => {
  it("writes titles in plain letters, Serbian ones included", () => {
    expect(addressPart("Ana Đorđević")).toBe("ana-djordjevic");
    expect(addressPart("Љубав и Њива!")).toBe("ljubav-i-njiva");
    expect(addressPart("!!!")).toBe("");
  });
  it("keeps typed addresses, then published items, when two clash", () => {
    const at = cmsAddresses(posts([item("a", "Hello", { status: "draft" }), item("b", "Hello"), item("c", "Other", { slug: "hello" })]));
    expect([at.get("c"), at.get("b"), at.get("a")]).toEqual(["hello", "hello-2", "hello-3"]);
  });
  it("gives an item without a title an address too", () => {
    expect(cmsAddresses(posts([item("it_9", "")])).get("it_9")).toBe("it-9");
  });
  it("shows the first published item in the editor, or the one at an address", () => {
    const col = posts([item("a", "Draft", { status: "draft" }), item("b", "Live")]);
    expect(cmsRow(col, null)?.[ADDRESS]).toBe("live");
    expect(cmsRow(col, "draft")?.f1).toBe("Draft");
    expect(cmsRow(col, "gone")).toBeNull();
    expect(cmsRow(posts([]), null)).toBeNull();
  });
  it("keeps a typed address when the project is read again", () => {
    const p = parseProject(JSON.parse(JSON.stringify(project({ collections: [posts([item("a", "A", { slug: "mine" })])] }))));
    expect(p.collections[0].items[0].slug).toBe("mine");
  });
});

describe("item pages", () => {
  const make = (items: CmsCollection["items"], settings = {}, route = itemRoute(posts([]))) => {
    const col = posts(items);
    const { rowCollection, children } = generateItemPage(col);
    const one = { ...page(route, children, "Post"), id: "one" };
    one.root = { ...one.root, props: { rowCollection } };
    const list = page("/", [blk("l", "collection", { props: { collectionId: "c1", titleField: "f1", itemPage: "one" } })]);
    const proj = project({ collections: [col] });
    proj.settings = { ...proj.settings, siteTitle: "Studio", ...settings };
    return { pages: [list, one], proj, out: compileSite({ pages: [list, one], project: proj, assetPath: () => null }) };
  };
  const file = "app/posts/[slug]/page.tsx";

  it("only counts with an address that changes", () => {
    expect(pageCollection("/posts/:slug", "c1")).toBe("c1");
    expect(pageCollection("/posts", "c1")).toBeNull();
    expect(pageCollection("/posts/:slug", undefined)).toBeNull();
  });
  it("builds a page per published item, without needing a database", () => {
    const { out } = make([item("a", "First post"), item("b", "Secret", { status: "draft" })]);
    expect(out.files[file]).toContain("generateStaticParams");
    expect(out.files[file]).toContain(`{show(entry["title"])}`);
    expect(out.files[file]).not.toContain("export const metadata");
    expect(out.files["content/posts.json"]).toContain(`"_address": "first-post"`);
    expect(out.files["content/posts.json"]).not.toContain("Secret");
    // lib/data makes publishing ask for a database, so a CMS-only site must not have it.
    expect(out.files["lib/data.ts"]).toBeUndefined();
    expect(out.files["components/Row.tsx"]).toBeUndefined();
    expect(out.warnings).toEqual([]);
  });
  it("links the cards, and lists the items in the sitemap only when the site has a domain", () => {
    const { out } = make([item("a", "First post")]);
    expect(out.files["app/page.tsx"]).toContain(`href={"/posts/" + String(item._address)}`);
    expect(out.files["app/sitemap.ts"]).toBeUndefined();
    expect(make([item("a", "First post")], { siteUrl: "example.com" }).out.files["app/sitemap.ts"]).toContain("https://example.com/posts/first-post");
  });
  it("warns when there is nothing to show or the page shows another collection", () => {
    expect(make([]).out.warnings.join(" ")).toMatch(/no published items/);
    const { pages, proj } = make([item("a", "A")]);
    pages[1].root.props.rowCollection = "gone";
    const w = compileSite({ pages, project: proj, assetPath: () => null }).warnings.join(" ");
    expect(w).toMatch(/collection that was deleted/);
    expect(w).toMatch(/don't link anywhere/);
  });
  it("doesn't call connected blocks empty in the site check", () => {
    const { pages, proj } = make([item("a", "A")]);
    expect(checkSite(pages, proj).filter((i) => i.pageId === "one" && i.area === "Content")).toEqual([]);
  });
  it("reads CMS connections like row ones", () => {
    const h = blk("h", "heading");
    expect(boundColumn({ ...h, bindings: withBinding(h, "text", "f1", "cms") }, "text")).toBe("f1");
  });
  it("leaves a collection without an item page as it was", () => {
    const list = page("/", [blk("l", "collection", { props: { collectionId: "c1", titleField: "f1" } })]);
    const out = compileSite({ pages: [list], project: project({ collections: [posts([item("a", "A")])] }), assetPath: () => null });
    expect(out.files["app/page.tsx"]).toContain("<article");
    expect(out.files["content/posts.json"]).not.toContain("_address");
  });
});
