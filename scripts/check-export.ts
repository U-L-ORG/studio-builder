/**
 * Compiles a sample site that uses every exportable block, writes it to .export-check/,
 * and typechecks it with the repo's own Next, React and TypeScript.
 * Run with `npm run check:export`. Catches exported code that would not build.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { compileSite } from "../src/lib/export/compile";
import { BLOCKS, PRESETS, makeBlock } from "../src/lib/blocks";
import { blogPage, latestPosts, newBlog, postPage, siteFrame } from "../src/lib/blog";
import { generateItemPage } from "../src/lib/data/blocks";
import { EFFECTS } from "../src/lib/effects/model";
import { MOTION_PRESETS } from "../src/lib/motion/model";
import { TEXT_FX } from "../src/lib/motion/textfx";
import { DEFAULT_PROJECT, type Project } from "../src/lib/project";
import { SECTIONS } from "../src/lib/sections";
import type { Block, Page } from "../src/lib/schema";

const root = (children: Block[]): Block => ({ id: "root", type: "page", span: { desktop: 12 }, props: {}, bindings: [], actions: [], children });
/** makeBlock with the type's default props merged under `props`. */
const mk = (type: string, props: Record<string, unknown> = {}, extra: Partial<Block> = {}) =>
  makeBlock(type, { ...extra, props: { ...structuredClone(BLOCKS[type].defaultProps), ...props } });
const motion = (id: string) => MOTION_PRESETS.find((m) => m.id === id)!.motion;

const project: Project = {
  ...structuredClone(DEFAULT_PROJECT),
  announcement: { enabled: true, text: "Free <b>delivery</b> \"today\"", linkLabel: "Shop now", href: "/work/case", newTab: false, look: "dark", closable: true, from: "", until: "2099-12-31" },
  chat: { enabled: true, apps: "both", phone: "+381 64 123 4567", viberPhone: "", message: "Hi! \"I'd\" like <b>more</b>", label: "Chat {with} us", side: "right", colors: "app" },
  consent: {
    enabled: true,
    position: "bottom",
    title: "",
    text: "",
    policyHref: "/work/case",
    version: 2,
    scripts: [
      { id: "s1", name: "Counter", category: "analytics", code: '<script>window.analyticsRan = (window.analyticsRan || 0) + 1;</script>' },
      { id: "s2", name: "Ads", category: "marketing", code: '<script>window.adsRan = true; document.title += " <\\/script>";</script>' },
    ],
  },
  settings: { ...DEFAULT_PROJECT.settings, siteTitle: "Studio", description: "A sample site.", siteUrl: "https://example.com", shareImage: "/share.png" },
  collections: [
    {
      id: "c1",
      name: "Posts",
      slug: "posts",
      fields: [
        { id: "f1", name: "Title", type: "text" },
        { id: "f2", name: "Body", type: "textarea" },
        { id: "f3", name: "Cover", type: "image" },
      ],
      items: [{ id: "i1", status: "published", data: { f1: "Hello", f2: "World", f3: "https://example.com/a.jpg" }, updatedAt: 0 }],
    },
  ],
  data: {
    env: "dev",
    dev: { url: "https://example.supabase.co", key: "" },
    prod: null,
    tables: [{ name: "leads", columns: [{ name: "id", type: "number" }, { name: "email", type: "text", required: true }, { name: "note", type: "text" }, { name: "age", type: "number" }] }],
  },
  variables: [
    { name: "count", value: "0" },
    { name: "open", value: "false" },
  ],
};

const home: Page = {
  id: "home",
  name: "",
  route: "/",
  access: "public",
  roles: [],
  root: root([
    // Links to sections, on this page and another one, and blocks hidden on some devices.
    mk("section", { rows: 4, anchor: "links" }, { children: [mk("button", { label: "To links", href: "/#links" }), mk("text", { text: "[Case](/work/case#details)" }, { visibility: { hiddenOn: ["mobile"] } }), mk("logo", { href: "#links" }, { visibility: { hiddenOn: ["desktop", "tablet"] } })] }),
    // Sticky navigation with a shadow and hide-on-scroll.
    mk("section", { rows: 2, pin: "top", pinShadow: true, pinHide: true }, { children: [mk("button", { label: "Sticky", href: "/work/case" }, { place: { desktop: { col: 1, row: 1, w: 3, h: 1 } } })] }),
    ...PRESETS.map((p) => p.build()),
    ...SECTIONS.map((s) => s.build()),
    mk("stack", {}, { motion: motion("stagger"), children: [mk("heading"), mk("text"), mk("button", {}, { motion: motion("hover-lift") })] }),
    mk("grid", {}, { children: [mk("card", { hover: { lift: 6, shadow: "md" } }), mk("image", { src: "https://example.com/b.jpg", hover: { scale: 104 } })] }),
    mk("button", { label: "Cookie settings", href: "#cookie-settings", variant: "secondary" }),
    mk("button", { label: "Hover me", href: "/work/case", hover: { bg: "theme:dark", fg: "theme:onDark", press: true, ms: 150 } }),
    mk("video", { src: "https://youtu.be/dQw4w9WgXcQ", autoplay: true }),
    mk("video", { src: "/clip.mp4", controls: true }),
    mk("collection", { collectionId: "c1", titleField: "f1", textField: "f2", imageField: "f3", limit: 3 }),
    mk("table", { table: "leads", search: true }),
    mk("form", {
      table: "leads",
      fields: [
        { column: "email", label: "Email", input: "email", required: true },
        { column: "note", label: "Note", input: "textarea", required: false, minLength: 5, maxLength: 200, pattern: "[a-z]+", message: "" },
        { column: "id", label: "Code", input: "text", required: false, pattern: "[0-9]+", message: "Digits only, please." },
        { column: "age", label: "Age", input: "number", required: false, min: 18, max: 120 },
      ],
    }),
    // Button actions and site variables.
    mk("text", { text: "Clicked **{{count}}** times" }),
    mk("button", { label: "Add one ({{count}})" }, { actions: [{ trigger: "click", steps: [{ type: "setState", args: { name: "count", op: "add", value: "1" } }, { type: "toast", args: { text: "Now {{count}}" } }] }] }),
    mk("button", { label: "Toggle" }, { actions: [{ trigger: "click", steps: [{ type: "setState", args: { name: "open", op: "toggle", value: "" } }, { type: "navigate", args: { link: true } }] }] }),
    mk("button", { label: "Go with a message" }, { actions: [{ trigger: "click", steps: [{ type: "toast", args: { text: "Welcome!" } }, { type: "navigate", args: { page: "nested" } }] }] }),
    mk("heading", { text: "Shown when open" }, { visibility: { when: "open==true" } }),
    // Text effects.
    mk("heading", { text: "Typed **out** {{count}}", textFx: "typewriter", textFxTrigger: "load" }),
    mk("text", { text: "Words _fade_ in when [scrolled](/work/case) to", textFx: "words", textFxStep: 60 }),
    mk("spacer"),
    mk("divider"),
    // Interactive blocks, loose and on a section's squares.
    mk("tabs", { items: [{ title: "One", text: "**Bold** and [a link](/work/case)" }, { title: "Two", text: "Second" }] }),
    mk("accordion"),
    mk("accordion", { single: false, openFirst: false }),
    mk("carousel", { slides: [{ src: "https://example.com/c.jpg", alt: "A", caption: "First" }, { src: "", alt: "", caption: "" }], autoplay: true }),
    // Photo gallery and business blocks.
    mk("photoGallery", { photos: Array.from({ length: 7 }, (_, i) => ({ src: `https://example.com/g${i}.jpg`, alt: i ? "" : "A table", caption: i % 2 ? "" : "Lunch" })), limit: 5, captions: true }),
    mk("photoGallery", { photos: [{ src: "https://example.com/m.jpg", alt: "", caption: "" }], layout: "masonry", opens: false }),
    mk("photoGallery", { filter: true, photos: [{ src: "https://example.com/m.jpg", alt: "", caption: "", category: "Rooms" }, { src: "https://example.com/n.jpg", alt: "", caption: "", category: "Rooms, Garden" }] }),
    mk("openingHours", { special: [{ date: "2026-12-31", until: "2027-01-02", label: "New Year", yearly: true, ranges: [] }], words: { open: "Come in" } }),
    mk("openingHours", { show: "status", clock: "12" }),
    mk("mapEmbed", { address: "Knez Mihailova 1, Beograd" }),
    mk("mapEmbed", { address: "Beograd", load: "click", view: "satellite" }),
    ...["whatsapp", "viber", "call", "email"].map((channel) => mk("contactButton", { channel, phone: "+381 64 123 4567", email: "a@b.co", message: "Hi & hello" })),
    mk("contactButton", { phone: "+381 64 123 4567", position: "right", hover: { lift: 4 } }),
    mk("contactForm", { to: "a@b.co", note: "We answer soon.", noteHref: "/work/case", fields: [...(BLOCKS.contactForm.defaultProps.fields as object[]), { column: "agree", label: "", input: "checkbox", required: true }] }),
    mk("contactForm", { columns: "one" }),
    mk("socialLinks", { links: [{ href: "instagram.com/a" }, { href: "https://example.com/blog", name: "Blog" }], colors: "networks", look: "filled", names: true }),
    mk("booking", { link: "https://calendly.com/ana/30min" }),
    mk("booking", { link: "https://cal.com/ana", show: "popup", hover: { lift: 4 } }),
    mk("booking", { link: "https://www.fresha.com/a/ana" }),
    mk("countdown", { until: "2030-06-01T20:00" }),
    mk("countdown", { until: "2030-06-01T20:00", smallest: "days", look: "clock", after: "hide", words: { days: "sleeps" }, style: { color: "theme:accent" } }),
    mk("siteSearch"),
    mk("siteSearch", { look: "word", label: "Find", skip: ["pages"], pictures: false }),
    mk("lookSwitch"),
    mk("lookSwitch", { kind: "switch" }),
    mk("lookSwitch", { kind: "words" }),
    mk("popup", { image: "https://example.com/p.jpg", ctaHref: "/work/case" }),
    mk("dropdown", { label: "Menu ({{count}})", options: [{ label: "Case", href: "/work/case#details" }, { label: "Count {{count}}", href: "https://example.com", newTab: true }], listLook: "dark" }),
    mk("button", { dropdown: true, options: [{ label: "Links", href: "/#links" }] }),
    mk("mobileMenu"),
    mk("mobileMenu", { label: "Menu", look: "dark", menuAlign: "center", icon: "two", ctaLabel: "Book ({{count}})", ctaHref: "/#links", note: "Call us\n+381 64", items: [{ label: "Work", href: "" }, { label: "Case {{count}}", href: "/work/case#details", sub: true }, { label: "Out", href: "https://example.com", newTab: true }] }),
    mk("popup", { opens: "load", variant: "secondary", title: "" }),
    ...["bar", "line", "pie", "donut"].map((chartType) => mk("chart", { chartType, title: chartType, suffix: "%" })),
    // Embeds: a link, code in its own frame, code that runs on the page, and one on squares.
    mk("embed", { url: '<iframe src="https://www.google.com/maps/embed?pb=1&amp;x=2" width="600"></iframe>', title: "Map" }),
    mk("embed", { mode: "html", code: '<p id="hi">Hi</p>\n<script>document.getElementById("hi").textContent = "Framed " + "</" + "p>";</script>' }),
    mk("embed", { mode: "html", isolated: false, code: '<p id="inline">Waiting</p><script>document.getElementById("inline").textContent = "Ran on the page";</script>' }),
    mk("embed", { url: "http://insecure.example.com" }),
    mk("section", { rows: 8 }, {
      children: [
        mk("carousel", {}, { place: { desktop: { col: 1, row: 1, w: 9, h: 6 } } }),
        mk("chart", { chartType: "donut" }, { place: { desktop: { col: 10, row: 1, w: 9, h: 6 } } }),
        mk("tabs", {}, { place: { desktop: { col: 1, row: 7, w: 9, h: 2 } } }),
        mk("popup", {}, { place: { desktop: { col: 10, row: 7, w: 3, h: 1 } } }),
        mk("embed", { url: "https://cal.com/demo" }, { place: { desktop: { col: 13, row: 7, w: 6, h: 2 } } }),
      ],
    }),
  ]),
};
const nested: Page = { ...home, id: "nested", name: "Case", route: "/work/case", root: { ...root([mk("video", { src: "/clip.mp4" }), mk("section", { rows: 2 }, { name: "Details" })]), props: { transition: "up", transitionMs: 600, seoTitle: "A case study", seoDescription: "How we did it.", shareImage: "https://example.com/case.png", noindex: true } } };

// Every effect, on a block it goes on, and the blocks that move.
const effect = (id: string) => ({ fx: { [EFFECTS.find((e) => e.id === id)!.slot]: { id } } });
const slot = (s: string) => EFFECTS.filter((e) => e.slot === s);
const photo = { src: "asset:photo", alt: "Photo" };
const effects: Page = {
  ...home,
  id: "effects",
  name: "Effects",
  route: "/effects",
  root: {
    ...root([
      ...slot("scroll").filter((e) => e.id !== "reveal").map((e) => mk("section", { rows: 6, ...effect(e.id) }, { children: [mk("image", photo), mk("heading", { text: e.name })] })),
      ...slot("bg").map((e) => mk("section", { rows: 6, ...effect(e.id), style: { bgImage: "asset:photo", bgDim: 30 } }, { children: [mk("heading", { text: e.name })] })),
      mk("section", { rows: 12 }, { children: [...slot("picture"), ...slot("pointer"), ...slot("loop")].map((e) => mk("image", { ...photo, fit: false, ...effect(e.id) })) }),
      ...TEXT_FX.map(({ id: textFx }) => mk("heading", { text: "A **big** headline", textFx })),
      mk("marquee", { items: [{ src: "asset:photo", text: "Logo" }, { src: "", text: "Words" }] }),
      mk("section", { rows: 8 }, { children: [mk("story", { items: [{ title: "One", text: "**First**", ...photo }, { title: "Two", text: "Second", src: "", alt: "" }] }, { place: { desktop: { col: 1, row: 1, w: 18, h: 8 } } })] }),
      mk("story", { kind: "side" }),
      mk("compare", { before: "asset:photo", after: "asset:photo" }),
      mk("section", { rows: 4, ...effect("reveal") }, { children: [mk("text")] }),
    ]),
    props: { fx: { ...effect("progress").fx, ...effect("ringcursor").fx, ...effect("intro").fx } },
  },
};

// A password-protected page: adds the middleware, the password page and its route handler.
const members: Page = { ...home, id: "members", name: "Members", route: "/members", root: { ...root([mk("heading", { text: "Members only" })]), props: { access: "password", bg: "theme:dark" } } };

// One page per CMS item, cards that open it, and buttons that save rows.
const saves = (type: "insert" | "update", values: unknown[], more: unknown[] = []) => ({ actions: [{ trigger: "click", steps: [...more, { type, args: { table: "leads", values } }] }] }) as Partial<Block>;
const itemPage = generateItemPage(project.collections[0]);
const post: Page = {
  ...home,
  id: "post",
  name: "Post",
  route: "/posts/:slug",
  root: { ...root([...itemPage.children, mk("button", { label: "Interested" }, saves("insert", [{ column: "email", how: "value", value: "a@b.co" }, { column: "note", how: "field", value: "f1" }]))]), props: { rowCollection: itemPage.rowCollection } },
};
const lists: Page = {
  ...home,
  id: "lists",
  name: "Lists",
  route: "/posts",
  root: root([
    mk("collection", { collectionId: "c1", titleField: "f1", itemPage: "post" }),
    mk("image", { src: "asset:photo", alt: "Photo" }),
    mk("carousel", { slides: [{ src: "asset:photo", alt: "Photo" }] }),
    mk("button", { label: "Sign up" }, saves("insert", [{ column: "email", how: "value", value: "a@b.co" }], [{ type: "toast", args: { text: "Thanks" } }])),
  ]),
};
const lead: Page = { ...home, id: "lead", name: "Lead", route: "/leads/:id", root: { ...root([mk("button", { label: "Done" }, saves("update", [{ column: "note", how: "value", value: "done" }, { column: "email", how: "field", value: "email" }]))]), props: { rowTable: "leads" } } };

// A blog as "Add a blog" makes it, with every kind of text and a picture, and the other looks of a list.
const blog = { id: "blog", name: "Blog", slug: "blog", ...newBlog("2026-12-23") };
const [cover, text] = ["Cover picture", "Article"].map((n) => blog.fields.find((f) => f.name === n)!.id);
Object.assign(blog.items[0].data, { [cover]: "asset:photo", [text]: `${blog.items[0].data[text]}\n\n![A "photo"](asset:photo "Caption")\n\n---\n\n**Bold** _italic_ [link](/blog)` });
project.collections.push(blog);
const frame = siteFrame(home);
const blogPages: Page[] = [
  { ...home, id: "blog", name: "Blog", route: "/blog", root: blogPage(blog, "blogpost", "en", frame) },
  { ...home, id: "blogpost", name: "Blog post", route: "/blog/:slug", root: postPage(blog, "blogpost", "en", frame) },
  { ...home, id: "latest", name: "Latest", route: "/latest", root: root([latestPosts(blog, "blogpost", "/blog", "sr"), mk("collection", { collectionId: "blog", look: "rows", colsDesktop: 1, filterField: blog.fields[5].id, limit: 2, titleField: blog.fields[0].id }), mk("collection", { collectionId: "blog", dateField: blog.fields[3].id, sortField: blog.fields[3].id, titleField: blog.fields[0].id })]) },
];

const { files, warnings } = compileSite({ pages: [home, nested, effects, members, post, lists, lead, ...blogPages], project, assetPath: (ref) => (ref === "asset:photo" ? "/assets/photo.jpg" : null), pictureSize: () => ({ width: 4000, height: 3000 }) });

const out = join(process.cwd(), ".export-check");
rmSync(out, { recursive: true, force: true });
for (const [path, text] of Object.entries(files)) {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), text);
}
writeFileSync(join(out, "next-env.d.ts"), `/// <reference types="next" />\n/// <reference types="next/image-types/global" />\n`);
if (warnings.length) console.log(`Export warnings:\n- ${warnings.join("\n- ")}`);
console.log(`Wrote ${Object.keys(files).length} files to .export-check/. Typechecking…`);
execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "--noEmit", "-p", join(out, "tsconfig.json")], { stdio: "inherit" });
console.log("Exported site typechecks.");
