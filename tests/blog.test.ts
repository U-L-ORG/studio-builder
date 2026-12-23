import { describe, expect, it } from "vitest";
import { articleHtml, articleText, articleWords, longDate, parseArticle, readingTime, wordCount } from "@/lib/article";
import { blogFields, blogPage, footerOf, isBlog, latestPosts, newBlog, postPage, siteFrame } from "@/lib/blog";
import { checkSite } from "@/lib/checker";
import { sortItems } from "@/lib/cms-pages";
import { boundColumn } from "@/lib/data/app";
import { compileSite } from "@/lib/export/compile";
import { SORT_LIB } from "@/lib/export/item-page";
import { parseProject, type CmsCollection } from "@/lib/project";
import { flatten } from "@/lib/tree";
import { blk, page, project } from "./helpers";

const FULL = `Hello **bold** and _italic_ with [a link](/about).
Second line

## Heading

### Smaller

- One
- Two **strong**

1. First
2. Second

> Wise words
> on two lines

![A cat](asset:a_1 "On the sofa")

---

The end`;

describe("article text", () => {
  it("reads every kind of block and writes the same text back", () => {
    const blocks = parseArticle(FULL);
    expect(blocks.map((b) => b.t)).toEqual(["p", "h2", "h3", "ul", "ol", "quote", "img", "hr", "p"]);
    expect(articleText(blocks)).toBe(FULL);
  });
  it("shows plain text from an ordinary long text field as paragraphs", () => {
    expect(parseArticle("One\nline\r\n\r\nTwo").map((b) => b.t === "p" && b.runs[0].t)).toEqual(["One\nline", "Two"]);
    expect(parseArticle("")).toEqual([]);
  });
  it("keeps words that only look like a mark", () => {
    for (const t of ["- not a list", "# 1 in town", "## not a heading", "1. not numbered", "> not a quote"]) {
      const text = articleText([{ t: "p", runs: [{ t }] }]);
      expect(parseArticle(text)).toEqual([{ t: "p", runs: [{ t }] }]);
    }
  });
  it("keeps odd characters in a picture's words", () => {
    const b = { t: "img" as const, src: "asset:x", alt: "A ] and \\ sign", caption: 'Say "hi" (now)' };
    expect(parseArticle(articleText([b]))).toEqual([{ ...b, caption: "Say ”hi” (now)" }]);
  });
  it("never runs what somebody typed", () => {
    expect(parseArticle("![x](javascript:alert(1))").some((b) => b.t === "img")).toBe(false);
    expect(parseArticle("![x](data:image/svg+xml,a)")).toEqual([]);
    expect(articleHtml('<img src=x onerror=alert(1)>\n\n![" onerror="x](asset:a)')).not.toMatch(/<img src=x|" onerror="x"/);
    expect(JSON.stringify(parseArticle("[x](javascript:alert)"))).not.toContain("href");
  });
  it("counts words and reading time, and writes dates in the site's language", () => {
    expect(articleWords("## Two words\n\n![skip](asset:a)\n\n- **three**")).toBe("Two words three");
    expect(wordCount("")).toBe(0);
    expect(readingTime("", "en")).toBe("");
    expect(readingTime("word ".repeat(900), "en")).toBe("4 min read");
    expect(longDate("2026-12-23", "en")).toBe("December 23, 2026");
    expect(longDate("2026-12-23", "sr")).toMatch(/^23\. decembar 2026/);
    expect(longDate("soon", "en")).toBe("soon");
  });
});

describe("sorting a list", () => {
  it("is the same in the editor and in the exported site", () => {
    const rows = [{ v: "2026-01-02" }, { v: null }, { v: "2026-03-01" }, { v: "" }, { v: "2025-12-31" }];
    const js = SORT_LIB.replace(/type Item.*\n/, "").replace("export ", "").replace(/: (unknown|Item\[\]|string|boolean)(?=[,) {])/g, "");
    const sortBy = new Function(`${js}; return sortBy;`)() as (l: unknown[], k: string, d: boolean) => unknown[];
    for (const desc of [true, false]) expect(sortBy(rows, "v", desc)).toEqual(sortItems(rows, (r) => r.v, desc));
    expect(sortItems(rows, (r) => r.v, true).map((r) => r.v)).toEqual(["2026-03-01", "2026-01-02", "2025-12-31", "", null]);
    // Two posts of one day: the one added last comes first.
    expect(sortItems([{ v: "a", n: 1 }, { v: "a", n: 2 }], (r) => r.v, true)[0].n).toBe(2);
  });
});

const blog = (): CmsCollection => ({ id: "c1", name: "Blog", slug: "blog", ...newBlog("2026-12-23") });
const make = (col = blog(), language = "en") => {
  const home = page("/", [
    blk("nav", "section", { children: [blk("lg", "logo"), blk("m", "button", { props: { label: "Team", href: "#team" } })] }),
    blk("hero", "section", { props: { anchor: "team" }, children: [blk("t", "heading", { props: { text: "Hi", level: "h1" } })] }),
    blk("foot", "section", { children: [blk("ft", "text", { props: { text: "© Us [Team](#team)" } })] }),
  ]);
  const frame = siteFrame(home);
  const all = { ...page("/blog", []), id: "all", root: blogPage(col, "post", language, frame) };
  const post = { ...page("/blog/:slug", []), id: "post", root: postPage(col, "post", language, frame) };
  const latest = { ...page("/news", [latestPosts(col, "post", "/blog", language)]), id: "news" };
  const proj = project({ collections: [col] });
  proj.settings = { ...proj.settings, language };
  const pages = [home, all, post, latest];
  return { frame, pages, proj, out: compileSite({ pages, project: proj, assetPath: (r) => `/assets/${r.slice(6)}.jpg`, pictureSize: () => ({ width: 2000, height: 1500 }) }) };
};

describe("a new blog", () => {
  it("has the fields a post needs, connected on the post page", () => {
    const col = blog();
    const f = blogFields(col);
    expect(isBlog(col)).toBe(true);
    expect(Object.values(f).every(Boolean)).toBe(true);
    const blocks = flatten(make(col).pages[2].root);
    const article = blocks.find((b) => b.type === "article")!;
    expect([boundColumn(article, "text"), boundColumn(article, "cover")]).toEqual([f.article, f.cover]);
  });
  it("keeps the article mark when the project is read again", () => {
    expect(isBlog(parseProject(JSON.parse(JSON.stringify(make().proj))).collections[0])).toBe(true);
  });
  it("brings the site's menu and footer, with links that still work from another page", () => {
    const { frame } = make();
    expect([frame.top.length, frame.bottom.length]).toEqual([1, 1]);
    expect(frame.top[0].children[1].props.href).toBe("/#team");
    expect(frame.bottom[0].children[0].props.text).toBe("© Us [Team](/#team)");
    expect(frame.top[0].id).not.toBe("nav");
    expect(siteFrame(undefined)).toEqual({ top: [], bottom: [] });
  });
  it("finds the footer, so the latest posts go above it", () => {
    const home = make().pages[0].root;
    expect(footerOf(home)?.id).toBe("foot");
    expect(footerOf({ ...home, children: home.children.slice(0, 2) })).toBeNull();
  });
  it("exports without warnings: posts, pictures and dates are worked out ahead", () => {
    const col = blog();
    const f = blogFields(col);
    Object.assign(col.items[0].data, { [f.cover!]: "asset:top", [f.article!]: "Text\n\n![A](asset:in)" });
    const { out } = make(col);
    expect(out.warnings).toEqual([]);
    const posts = JSON.parse(out.files["content/blog.json"]);
    expect(posts[0]._date_long).toBe("December 23, 2026");
    expect(posts[0]._article_article[1]).toMatchObject({ t: "img", alt: "A" });
    expect(posts[0]._article_article[1].srcSet).toContain("/assets/img/in-");
    expect(posts[0].article).toBe("Text");
    expect(out.usedAssets).toEqual(expect.arrayContaining(["asset:top", "asset:in"]));
    const code = out.files["app/blog/[slug]/page.tsx"];
    expect(code).toContain(`type: "article"`);
    expect(code).toContain("item.id !== entry.id");
    expect(out.files["app/blog/page.tsx"]).toContain(`sortBy((items_blog as Record<string, unknown>[]), "date", true)`);
    // Publishing asks for a database when this file is there.
    expect(out.files["lib/data.ts"]).toBeUndefined();
  });
  it("leaves drafts out everywhere", () => {
    const col = blog();
    col.items[0].status = "draft";
    const { out } = make(col);
    expect(Object.values(out.files).join("")).not.toContain("how to write a good first post");
  });
  it("speaks the site's language", () => {
    const { out } = make(blog(), "sr");
    expect(out.files["app/blog/[slug]/page.tsx"]).toContain("Još objava");
    expect(out.files["content/blog.json"]).toContain("min čitanja");
  });
  it("is told apart from finished posts by the site check", () => {
    const { pages, proj } = make();
    expect(checkSite(pages, proj).find((i) => i.panel === "cms")?.message).toContain("3 example posts");
  });
});
