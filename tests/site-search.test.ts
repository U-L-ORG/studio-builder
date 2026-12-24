import { describe, expect, it } from "vitest";
import { BLOCKS } from "@/lib/blocks";
import { blogPage, newBlog, postPage } from "@/lib/blog";
import { compileSite } from "@/lib/export/compile";
import type { Block, Page } from "@/lib/schema";
import type { CmsCollection } from "@/lib/project";
import { searchEntries, searchSettings } from "@/lib/site-search";
import { prepare, search, type Entry } from "@/site/search";
import { blk, page, project } from "./helpers";

const text = (id: string, t: string, extra: Partial<Block> = {}) => blk(id, "text", { props: { text: t }, ...extra });
const heading = (id: string, t: string) => blk(id, "heading", { props: { text: t } });
const section = (id: string, children: Block[]) => blk(id, "section", { children });
const image = (id: string) => blk(id, "image", { props: { src: "asset:p" } });
const locked = (p: Page): Page => ({ ...p, root: { ...p.root, props: { ...p.root.props, access: "password" } } });
const find = (entries: Entry[], q: string, jump?: boolean) => search(prepare(entries), q, jump);
const titles = (entries: Entry[], q: string) => find(entries, q).map((r) => r.entry.title);
const list = (pages: Page[], collections: CmsCollection[] = []) => searchEntries(pages, project({ collections }), { picture: (s) => s.replace("asset:", "/") });

const shop: CmsCollection = {
  id: "c",
  name: "Products",
  slug: "products",
  fields: [
    { id: "n", name: "Name", type: "text" },
    { id: "k", name: "Kind", type: "text" },
    { id: "s", name: "Supplier price", type: "text" },
  ],
  items: [["Red bag", "Bags"], ["Blue bag", "Bags"], ["Hat", "Hats"], ["Scarf", ""]].map(([n, k], i) => ({ id: `i${i}`, status: "published" as const, updatedAt: 0, data: { n, k, s: "secret 12" } })),
};
const shopList = (props = {}) => blk("l", "collection", { props: { collectionId: "c", titleField: "n", limit: 2, ...props } });

describe("finding", () => {
  const e = (title: string, more: Partial<Entry> = {}): Entry => ({ title, href: "/x", ...more });
  it("doesn't mind capitals, accents or alphabet", () => {
    const all = [e("Đorđeve čizme"), e("Ћевапи")];
    for (const q of ["djordjeve", "ĐORĐE", "ђорђеве чизме", "cizme"]) expect(titles(all, q)).toEqual(["Đorđeve čizme"]);
    expect(titles(all, "cevapi")).toEqual(["Ћевапи"]);
  });
  it("needs every word, and puts titles first", () => {
    const all = [e("Care", { text: "How to clean a wool rug" }), e("Wool rug"), e("Wool")];
    expect(titles(all, "wool rug")).toEqual(["Wool rug", "Care"]);
    expect(titles(all, "wool silk")).toEqual([]);
    expect(titles(all, " ,. ")).toEqual([]);
  });
  it("forgives the end of a longer word, but not a match inside one", () => {
    expect(titles([e("Brown shoe"), e("Horseshoe crab")], "shoes")).toEqual(["Brown shoe"]);
    expect(titles([e("Zimske cipele")], "cipela")).toEqual(["Zimske cipele"]);
    expect(titles([e("Table")], "ab")).toEqual([]);
  });
  it("marks what was found, as written", () => {
    const [r] = find([e("Čaša, šolja", { text: `${"dugačak uvod ".repeat(20)}pa ĐAKON na kraju` })], "djakon");
    expect(r.about.filter((p) => p.hit)).toEqual([{ t: "ĐAKON", hit: true }]);
    expect(r.about[0].t.startsWith("…")).toBe(true);
    expect(find([e("Čaša")], "ca")[0].title).toEqual([{ t: "Ča", hit: true }, { t: "ša" }]);
  });
  it("shows all of a short text, so a product keeps its price", () => {
    expect(find([e("Tote", { text: "€65\nBags" })], "bag")[0].about).toEqual([{ t: "€65 · " }, { t: "Bag", hit: true }, { t: "s" }]);
  });
  it("leads to the place on the page, unless the page itself was found", () => {
    const about = e("About", { text: "We opened in 1998\nOur long-running shop, since then" });
    expect(find([about], "long")[0].href).toBe("/x#:~:text=long%2Drunning%20shop%2C%20since%20then");
    expect(find([about], "about")[0].href).toBe("/x");
    expect(find([about], "long", false)[0].href).toBe("/x");
    expect(find([e("Gold ring", { part: true })], "ring")[0].href).toBe("/x#:~:text=Gold%20ring");
  });
});

describe("what can be found on pages", () => {
  it("lists the words of open pages", () => {
    const pages = [page("/about", [section("a", [heading("h", "Who **we** are"), blk("q", "accordion", { props: { items: [{ title: "Parking?", text: "Yes, [here](/map)" }] } }), blk("b", "button", { props: { label: "Call" } })])], "About")];
    expect(list(pages)).toEqual([{ title: "About", href: "/about", text: "Who we are\nParking?\nYes, here" }]);
  });
  it("keeps private and hidden things out", () => {
    const hiddenPage = page("/draft", [text("d", "noindex words")], "Draft");
    hiddenPage.root.props.noindex = true;
    const everywhere = { hiddenOn: ["desktop", "tablet", "mobile"] as ("desktop" | "tablet" | "mobile")[] };
    const all = JSON.stringify(list([locked(page("/vip", [text("a", "password words")], "Vip")), hiddenPage, page("/ok", [text("b", "hidden words", { hidden: true }), text("c", "variable words", { visibility: { when: "x==1" } }), text("e", "nowhere words", { visibility: everywhere })], "Ok")]));
    expect(all).toBe(JSON.stringify([{ title: "Ok", href: "/ok" }]));
  });
  it("counts a footer once and leaves menus out", () => {
    const frame = (n: string) => [section(`m${n}`, [text(`t${n}`, "[Work](/work) [About](/about)")]), section(`f${n}`, [text(`u${n}`, "Main street 5")])];
    const got = list([page("/a", frame("1"), "A"), page("/", frame("2"), "Home")]);
    expect(got.map((e) => [e.href, e.text])).toEqual([["/", "Main street 5"], ["/a", undefined]]);
  });
  it("lists a card with a picture by itself, at its own link when it has one", () => {
    const card = (id: string, name: string, more: Block[] = []) => blk(id, "stack", { children: [image(`${id}i`), heading(`${id}h`, name), text(`${id}t`, "€20"), ...more] });
    const got = list([page("/shop", [section("s", [blk("g", "grid", { children: [card("a", "Ring"), card("b", "Bowl", [blk("x", "button", { props: { label: "Buy", href: "/bowl" } })])] })])], "Shop")]);
    expect(got.slice(1)).toEqual([
      { title: "Ring", href: "/shop", kind: "Shop", picture: "/p", text: "€20", part: true },
      { title: "Bowl", href: "/bowl", kind: "Shop", picture: "/p", text: "€20" },
    ]);
  });
});

describe("what can be found in the CMS", () => {
  it("leads to an item's own page, with the article's words, and leaves drafts out", () => {
    const blog = { id: "b", name: "Blog", slug: "blog", ...newBlog("2026-12-23") };
    blog.items[1].status = "draft";
    const pages = [{ ...page("/blog", [], "Blog"), root: blogPage(blog, "post", "en", { top: [], bottom: [] }) }, { ...page("/blog/:slug", [], "Post"), id: "post", root: postPage(blog, "post", "en", { top: [], bottom: [] }) }];
    const got = list(pages, [blog]).filter((e) => e.s === "blog");
    expect(got).toHaveLength(2);
    expect(got[0]).toMatchObject({ href: "/blog/example-post-how-to-write-a-good-first-post", kind: "Blog" });
    expect(find(got, "read it out loud").map((r) => r.entry.href)).toEqual([got[0].href]);
    // Nothing can be read from a post behind the password.
    expect(list([pages[0], locked(pages[1])], [blog]).filter((e) => e.text?.includes("out loud"))).toEqual([]);
  });
  it("without own pages, leads to the list that shows the item, with the filter's category when it is past the limit", () => {
    const at = (props: object) => list([page("/shop", [shopList(props)], "Shop")], [shop]).filter((e) => e.s).map((e) => [e.title, e.href]);
    expect(at({})).toEqual([["Red bag", "/shop"], ["Blue bag", "/shop"]]);
    expect(at({ filterField: "k" })).toEqual([["Red bag", "/shop"], ["Blue bag", "/shop"], ["Hat", "/shop?filter=Hats"]]);
    expect(at({ sortField: "n" })).toEqual([["Red bag", "/shop"], ["Scarf", "/shop"]]);
  });
  it("never gives away a field the site doesn't show, or a collection it doesn't use", () => {
    expect(JSON.stringify(list([page("/shop", [shopList()], "Shop")], [shop]))).not.toContain("secret");
    expect(list([page("/", [], "Home")], [shop]).filter((e) => e.s)).toEqual([]);
  });
});

describe("the block", () => {
  const mk = (props = {}) => blk("s", "siteSearch", { props: { ...structuredClone(BLOCKS.siteSearch.defaultProps), ...props } });
  it("speaks the site's language and turns ids into names used in the file", () => {
    const p = project({ collections: [shop] });
    p.settings.language = "sr";
    expect(searchSettings(mk({ skip: ["pages", "c", "gone"] }), p)).toMatchObject({ look: "field", label: "Pretraga", hint: "Šta tražite?", skip: ["", "products"] });
    expect(searchSettings(mk({ look: "icon", label: "Find" }), p)).toMatchObject({ look: "icon", label: "Find" });
  });
  it("adds the file only to a site with a search", () => {
    const compile = (children: Block[]) => compileSite({ pages: [page("/", [...children, text("t", "Hello there")], "Home")], project: project(), assetPath: () => null });
    const { files } = compile([mk()]);
    expect(files["app/page.tsx"]).toContain("<SiteSearch className=");
    expect(files["components/SiteSearch.tsx"]).toContain('from "./search"');
    expect(files["components/search.ts"]).toContain("export function search");
    expect(JSON.parse(files["public/search.json"])).toEqual([{ title: "Untitled project", href: "/", text: "Hello there" }]);
    expect(files["app/globals.css"]).toContain(".site-search");
    expect(compile([]).files["public/search.json"]).toBeUndefined();
  });
});
