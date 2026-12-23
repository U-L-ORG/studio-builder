import { cloneWithNewIds, flatten, newId } from "./tree";
import { withBinding } from "./data/app";
import { isRich, type CmsCollection, type CmsField } from "./project";
import type { Block, Page } from "./schema";
import { at, band, eyebrow, fade, h, page, rise, section, t } from "./templates/kit";

/**
 * "Add a blog" (CMS): a collection for the posts, a page that lists them and a page that shows one.
 * All of it is ordinary: a collection, blocks and pages that can be changed or deleted like any other.
 */

type Fields = Record<"title" | "summary" | "cover" | "date" | "author" | "category" | "article", string>;

/** Which of a collection's fields plays which part, by name for the author and category. */
export function blogFields(col: Pick<CmsCollection, "fields">): Partial<Fields> {
  const by = (test: (f: CmsField) => boolean) => col.fields.find(test)?.id;
  return {
    title: by((f) => /^(name|title)$/i.test(f.name)) ?? by((f) => f.type === "text"),
    summary: by((f) => f.type === "textarea" && !isRich(f)),
    cover: by((f) => f.type === "image"),
    date: by((f) => f.type === "date"),
    author: by((f) => f.type === "text" && /author|autor|writer/i.test(f.name)),
    category: by((f) => f.type === "text" && /categor|kategor|topic|tag/i.test(f.name)),
    article: by(isRich),
  };
}

/** A collection whose items are articles. */
export const isBlog = (col: Pick<CmsCollection, "fields">) => col.fields.some(isRich);

const EXAMPLES = [
  {
    title: "Example post: how to write a good first post",
    category: "Guides",
    summary: "This is an example. Open it in CMS to see how a post is made, then write your own over it.",
    article: `A good first post answers one question your customers ask all the time. Pick the one you explain most often and write it down the way you would say it.

## Start with the answer

Readers decide in a few seconds if a post is worth their time. Say the most useful thing in the first paragraph and leave the background for later.

## Make it easy to skim

- Use a heading for every new idea
- Keep paragraphs to a few lines
- Add a picture where it explains more than words

> One clear idea per post is easier to write, and easier to remember.

### Before you publish

1. Read it out loud once
2. Check the names, prices and dates
3. Add a cover picture, so it looks good when people share it`,
  },
  {
    title: "Example post: what we learned this season",
    category: "News",
    summary: "A short update works well too. Tell people what is new, what changed and what comes next.",
    article: `Not every post has to be long. News, a finished project or a change in your opening hours all deserve a few lines.

## What is new

Write down what happened and why it matters to the people who read it.

## What comes next

End with something the reader can do, like getting in touch or reading another post.`,
  },
  {
    title: "Example post: a closer look at how we work",
    category: "Behind the scenes",
    summary: "People like to see who they are dealing with. Show a normal day, a tool you love or how something gets made.",
    article: `Show the part of the work that customers never see. It builds more trust than any slogan.

## Pick one moment

A single job, from the first call to the finished result, is plenty for one post.

## Let the pictures talk

Photos from your phone are fine, as long as they are real and well lit.`,
  },
];
export const EXAMPLE_TITLES = EXAMPLES.map((e) => e.title);

/** Fields and example posts of a new blog. `today`: 2026-12-23. */
export function newBlog(today: string): Pick<CmsCollection, "fields" | "items"> {
  const id: Fields = { title: newId("f"), summary: newId("f"), cover: newId("f"), date: newId("f"), author: newId("f"), category: newId("f"), article: newId("f") };
  const daysAgo = (n: number) => new Date(Date.parse(`${today}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10);
  return {
    fields: [
      { id: id.title, name: "Title", type: "text" },
      { id: id.summary, name: "Summary", type: "textarea" },
      { id: id.cover, name: "Cover picture", type: "image" },
      { id: id.date, name: "Date", type: "date" },
      { id: id.author, name: "Author", type: "text" },
      { id: id.category, name: "Category", type: "text" },
      { id: id.article, name: "Article", type: "textarea", rich: true },
    ],
    items: EXAMPLES.map((e, i) => ({
      id: newId("it"),
      status: "published",
      updatedAt: Date.now(),
      data: { [id.title]: e.title, [id.summary]: e.summary, [id.date]: daysAgo(i * 7), [id.category]: e.category, [id.article]: e.article },
    })),
  };
}

const WORDS: Record<string, { all: string; more: string; latest: string }> = {
  en: { all: "Blog", more: "More posts", latest: "From the blog" },
  sr: { all: "Blog", more: "Još objava", latest: "Sa bloga" },
  "sr-Cyrl": { all: "Блог", more: "Још објава", latest: "Са блога" },
  de: { all: "Blog", more: "Weitere Beiträge", latest: "Aus dem Blog" },
  fr: { all: "Blog", more: "Autres articles", latest: "Sur le blog" },
  es: { all: "Blog", more: "Más artículos", latest: "Del blog" },
  it: { all: "Blog", more: "Altri articoli", latest: "Dal blog" },
};
const wordsFor = (language: string) => WORDS[language] ?? WORDS.en;

/** The posts as a list, newest first. */
const list = (col: CmsCollection, itemPage: string, more: Record<string, unknown>) => {
  const f = blogFields(col);
  return { collectionId: col.id, titleField: f.title ?? "", textField: f.summary ?? "", imageField: f.cover ?? "", dateField: f.date ?? "", tagField: f.category ?? "", sortField: f.date ?? "", sortDesc: true, itemPage, look: "plain", ...more };
};

const bind = (b: Block, to: Record<string, string | undefined>): Block => ({ ...b, bindings: Object.entries(to).reduce((all, [prop, field]) => (field ? withBinding({ ...b, bindings: all }, prop, field, "cms") : all), b.bindings) });

/** Room on small screens, where rows are lower: a free row between a title and the list under it, and one under the list. */
function roomy(s: Block): Block {
  const title = s.children.some((b) => b.type === "heading");
  const children = s.children.map((b): Block => {
    if (!title || b.type !== "collection" || !b.place?.desktop || !b.place.mobile) return b;
    const { desktop, mobile } = b.place;
    return { ...b, place: { ...b.place, tablet: { ...desktop, row: desktop.row + 1, h: desktop.h - 2 }, mobile: { ...mobile, row: mobile.row + 1 } } };
  });
  const bottom = Math.max(...children.map((b) => (b.place?.mobile ? b.place.mobile.row + b.place.mobile.h - 1 : 0)));
  return { ...s, children, props: { ...s.props, mobileRows: bottom + 1 } };
}

/** /blog: the title and every post, the newest one large. */
export function blogPage(col: CmsCollection, itemPage: string, language: string, frame: SiteFrame): Block {
  return page(
    ...frame.top,
    roomy(section(3, [at("heading", h(wordsFor(language).all, "h1", { size: 84 }), 2, 2, 16, 1, { motion: rise(0, true) })])),
    roomy(section(12, [at("collection", list(col, itemPage, { firstBig: true, limit: 100, filterField: blogFields(col).category ?? "" }), 2, 1, 16, 11)])),
    ...frame.bottom,
  );
}

/** /blog/:slug: one post, and three others under it. `itemPage` is this page's own id. */
export function postPage(col: CmsCollection, itemPage: string, language: string, frame: SiteFrame): Block {
  const f = blogFields(col);
  const root = page(
    ...frame.top,
    section(5, [
      bind(at("postInfo", { size: "sm", align: "center" }, 4, 2, 12, 1, { motion: fade(0, true) }), { category: f.category, date: f.date, author: f.author, minutes: f.article }),
      bind(at("heading", h("Post title", "h1", { size: 56, align: "center" }), 3, 3, 14, 1, { motion: rise(0, true) }), { text: f.title }),
      bind(at("text", t("", "lg", { align: "center" }), 5, 4, 10, 1, { motion: rise(80, true) }), { text: f.summary }),
    ]),
    roomy(section(8, [bind(at("article", {}, 2, 1, 16, 7), { text: f.article, cover: f.cover })])),
    roomy(band("theme:surface", 9, [
      at("heading", h(wordsFor(language).more, "h2", { size: 40 }), 2, 2, 16, 1),
      at("collection", list(col, itemPage, { limit: 3, colsTablet: 3, skipCurrent: true, textField: "" }), 2, 3, 16, 6),
    ])),
    ...frame.bottom,
  );
  return { ...root, props: { ...root.props, rowCollection: col.id } };
}

/** The newest three posts, for the home page or any other. `blog`: the address of the page with all of them. */
export function latestPosts(col: CmsCollection, itemPage: string, blog: string | null, language: string): Block {
  const words = wordsFor(language);
  return {
    ...roomy(section(10, [
      at("text", eyebrow(words.all), 2, 2, 8, 1, { motion: fade() }),
      at("heading", h(words.latest, "h2", { size: 56 }), 2, 3, 12, 1, { motion: rise() }),
      ...(blog ? [at("button", { label: `${words.more} →`, href: blog, variant: "text", style: { underline: false, weight: 600 } }, 15, 3, 3, 1)] : []),
      at("collection", list(col, itemPage, { limit: 3, colsTablet: 3 }), 2, 4, 16, 6, { motion: rise() }),
    ])),
    name: "Latest posts",
  };
}

/** The site's menu bar and footer, copied from its home page so the blog's pages belong to the site. */
export type SiteFrame = { top: Block[]; bottom: Block[] };

export function siteFrame(home: Pick<Page, "root"> | undefined): SiteFrame {
  const all = shown(home?.root);
  const menu = menuAt(all);
  const footer = home && footerOf(home.root);
  return { top: all.slice(0, menu + 1).map(moved), bottom: footer ? [moved(footer)] : [] };
}

const shown = (root: Block | undefined) => (root?.children ?? []).filter((b) => b.type === "section" && !b.hidden);
const inside = (b: Block) => flatten(b).filter((x) => x.id !== b.id);
const titled = (b: Block) => inside(b).some((x) => x.type === "heading" && x.props.level === "h1");
const menuAt = (all: Block[]) => all.slice(0, 3).findIndex((b) => !titled(b) && (b.props.pin === "top" || inside(b).some((x) => x.type === "logo")));

/** The page's footer: its last section, when that reads like one. */
export function footerOf(root: Block): Block | null {
  const all = shown(root);
  const last = all.at(-1);
  if (!last || all.length - 1 <= menuAt(all) || titled(last)) return null;
  const says = inside(last).map((x) => `${x.type} ${String(x.props.text ?? "")} ${String(x.props.label ?? "")}`).join(" ");
  return /footer/i.test(last.name ?? "") || /^logo | logo |socialLinks|©|privacy|terms|rights|cookie|privatnost|uslovi/im.test(says) ? last : null;
}

/** A copy for another page: links to sections of the home page need its address. */
const moved = (b: Block): Block => {
  const fix = (v: unknown, key: string): unknown => {
    if (typeof v === "string") return key === "href" ? v.replace(/^#(?=.)(?!cookie-settings$)/, "/#") : key === "text" ? v.replace(/\]\(#(?=[^)])(?!cookie-settings\))/g, "](/#") : v;
    if (Array.isArray(v)) return v.map((x) => fix(x, ""));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x, k)]));
    return v;
  };
  const walk = (x: Block): Block => ({ ...x, props: fix(x.props, "") as Block["props"], children: x.children.map(walk) });
  return walk(cloneWithNewIds(b));
};

