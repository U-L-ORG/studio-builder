import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { zip } from "@/lib/export/zip";
import { MOTION_PRESETS } from "@/lib/motion/model";
import { blk, page, project } from "./helpers";

const noAssets = () => null;
const compile = (pages: ReturnType<typeof page>[], proj = project(), assetPath: (r: string) => string | null = noAssets) =>
  compileSite({ pages, project: proj, assetPath });

const hero = () =>
  blk("hero", "section", {
    props: { padding: 48, rows: 4 },
    children: [
      blk("h", "heading", { props: { text: "Hello **world**", level: "h1" }, place: { desktop: { col: 1, row: 1, w: 12, h: 2 } } }),
      blk("btn", "button", { props: { label: "Go", href: "/about" }, place: { desktop: { col: 1, row: 3, w: 5, h: 1 } } }),
    ],
  });

describe("compileSite: project files", () => {
  const out = compile([page("/", [hero()]), page("/about", [blk("t", "text", { props: { text: "About" } })], "About")]);

  it("writes a runnable Next.js project", () => {
    for (const f of ["package.json", "tsconfig.json", "next.config.mjs", ".gitignore", "README.md", "app/layout.tsx", "app/globals.css", "app/page.tsx", "app/about/page.tsx"]) {
      expect(out.files, f).toHaveProperty([f]);
    }
    const pkg = JSON.parse(out.files["package.json"]);
    expect(Object.keys(pkg.dependencies).sort()).toEqual(["next", "react", "react-dom"]);
    expect(pkg.name).toBe("untitled-project");
    expect(out.files[".gitignore"]).toContain(".env*.local");
  });

  it("gives sub pages \"Page · Site\" titles and the home page the site's", () => {
    expect(out.files["app/about/page.tsx"]).toContain(`"title": "About · Untitled project"`);
    expect(out.files["app/page.tsx"]).toContain(`"title": "Untitled project"`);
  });

  it("renders blocks with one class each and formatted text", () => {
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`<section className="b-hero">`);
    expect(home).toContain(`<h1 className="b-h__e">{"Hello "}<strong>{"world"}</strong></h1>`);
    expect(home).toContain(`<a className="b-btn__e" href={"/about"}>{"Go"}</a>`);
  });

  it("writes theme variables and media queries only for what changes", () => {
    const css = out.files["app/globals.css"];
    expect(css).toContain("--site-accent: #2a52d6;");
    expect(css).toContain("@media (max-width: 1100px)");
    expect(css).toContain("@media (max-width: 640px)");
    expect(css).toContain("prefers-reduced-motion: reduce");
    // Heading shrinks on mobile: the mobile block repeats only font-size, not the whole rule.
    const mobile = css.slice(css.lastIndexOf("@media (max-width: 640px)"));
    expect(mobile).toMatch(/\.b-h__e \{\n\s+font-size: 34px;\n\s+\}/);
  });

  it("has no warnings for a clean site", () => {
    expect(out.warnings).toEqual([]);
    expect(out.usedAssets).toEqual([]);
  });
});

describe("compileSite: safety", () => {
  it("drops script links", () => {
    const out = compile([page("/", [blk("b", "button", { props: { href: "javascript:alert(1)" } }), blk("t", "text", { props: { text: "[x](JaVaScRiPt:void0) [y](java\tscript:void0)" } })])]);
    const home = out.files["app/page.tsx"];
    expect(home).not.toMatch(/href=\{"\s*java/i);
    expect(home).toContain(`href={"#"}`);
  });

  it("keeps user text inside JS string literals", () => {
    const evil = `"}</h2><script>alert(1)</script>{"`;
    const home = compile([page("/", [blk("h", "heading", { props: { text: evil } })])]).files["app/page.tsx"];
    // The text sits whole inside one JS string, so it can't close the tag or open JSX.
    expect(home).toContain(`<h2 className="b-h__e">{${JSON.stringify(evil)}}</h2>`);
  });

  it("strips characters that could break out of a CSS rule", () => {
    const css = compile([page("/", [blk("s", "stack", { props: { style: { bg: "red; } body { display:none" } } })])]).files["app/globals.css"];
    const rule = css.slice(css.indexOf(".b-s {"));
    expect(rule).toContain("background: red  body  display:none;");
    expect(css).not.toMatch(/body \{\s*display:\s*none/);
  });

  it("cleans block ids used as class names", () => {
    const home = compile([page("/", [blk(`x"><img`, "spacer")])]).files["app/page.tsx"];
    expect(home).toContain(`className="b-x---img"`);
  });

  it("does not put the database key in .env.example", () => {
    const proj = project();
    proj.data = { env: "prod", dev: null, prod: { url: "https://abc.supabase.co", key: "sb_secret_key" }, tables: [{ name: "leads", columns: [{ name: "id", type: "number" }, { name: "email", type: "text" }] }] };
    const out = compile([page("/", [blk("f", "form", { props: { table: "leads", fields: [{ column: "email", label: "Email", input: "email", required: true }] } })])], proj);
    expect(out.files[".env.example"]).toContain("https://abc.supabase.co");
    expect(Object.values(out.files).join("\n")).not.toContain("sb_secret_key");
  });
});

describe("compileSite: warnings", () => {
  it("warns about links to missing pages", () => {
    const out = compile([page("/", [blk("b", "button", { props: { href: "/nowhere?x=1" } })])]);
    expect(out.warnings.join()).toContain("/nowhere");
  });

  it("warns about unsupported blocks and leaves them out", () => {
    const out = compile([page("/", [blk("c", "hologram")])]);
    expect(out.warnings.join()).toContain("hologram");
    expect(out.files["app/page.tsx"]).not.toContain("b-c");
  });

  it("skips hidden blocks", () => {
    const out = compile([page("/", [blk("t", "text", { hidden: true, props: { text: "secret" } })])]);
    expect(out.files["app/page.tsx"]).not.toContain("secret");
  });

  it("deduplicates warnings", () => {
    const out = compile([page("/", [blk("a", "hologram"), blk("b", "hologram")])]);
    expect(out.warnings.filter((w) => w.includes("hologram"))).toHaveLength(1);
  });
});

describe("compileSite: assets, media and data", () => {
  it("maps uploaded files and reports missing ones", () => {
    const paths: Record<string, string> = { "asset:img1": "/assets/img1.png" };
    const out = compile(
      [page("/", [blk("i", "image", { props: { src: "asset:img1", alt: "Cat" } }), blk("j", "image", { props: { src: "asset:gone" } })])],
      project(),
      (r) => paths[r] ?? null,
    );
    expect(out.usedAssets).toEqual(["asset:img1"]);
    expect(out.files["app/page.tsx"]).toContain(`src={"/assets/img1.png"} alt={"Cat"}`);
    expect(out.files["app/page.tsx"]).toContain(`role="img"`); // placeholder for the missing one
    expect(out.warnings.join()).toContain("gone");
  });

  it("adds the Video component only when a page uses it", () => {
    const withVideo = compile([page("/", [blk("v", "video", { props: { src: "https://youtu.be/dQw4w9WgXcQ" } })])]);
    expect(withVideo.files).toHaveProperty(["components/Video.tsx"]);
    expect(withVideo.files["app/page.tsx"]).toContain(`import Video from "../components/Video";`);
    expect(compile([page("/", [])]).files).not.toHaveProperty(["components/Video.tsx"]);
  });

  it("uses the right relative import depth for nested pages", () => {
    const out = compile([page("/work/case", [blk("v", "video", { props: { src: "/clip.mp4" } })])]);
    expect(out.files["app/work/case/page.tsx"]).toContain(`import Video from "../../../components/Video";`);
  });

  it("exports only published CMS items", () => {
    const proj = project();
    proj.collections = [
      {
        id: "c1",
        name: "Posts",
        slug: "posts",
        fields: [{ id: "f1", name: "Title", type: "text" }],
        items: [
          { id: "i1", status: "published", data: { f1: "Live" }, updatedAt: 0 },
          { id: "i2", status: "draft", data: { f1: "Draft" }, updatedAt: 0 },
        ],
      },
    ];
    const out = compile([page("/", [blk("l", "collection", { props: { collectionId: "c1", titleField: "f1", limit: 3 } })])], proj);
    expect(JSON.parse(out.files["content/posts.json"])).toEqual([{ id: "i1", title: "Live" }]);
    expect(out.files["app/page.tsx"]).toContain(`items_posts.slice(0, 3)`);
  });

  it("warns when a table has no database table chosen", () => {
    const out = compile([page("/", [blk("t", "table")])]);
    expect(out.warnings.join()).toMatch(/no database table/);
    expect(out.files).not.toHaveProperty(["components/DataTable.tsx"]);
  });
});

describe("compileSite: motion", () => {
  const preset = (id: string) => MOTION_PRESETS.find((p) => p.id === id)!.motion;

  it("on-load motion is plain CSS behind prefers-reduced-motion", () => {
    const out = compile([page("/", [blk("t", "text", { props: { text: "Hi" }, motion: preset("fade-up") })])]);
    const css = out.files["app/globals.css"];
    expect(css).toContain("@keyframes m-b-t-opacity");
    expect(css).toContain("@media (prefers-reduced-motion: no-preference)");
    expect(out.files).not.toHaveProperty(["components/Motion.tsx"]);
  });

  it("other triggers use the Motion player", () => {
    const out = compile([page("/", [blk("t", "text", { props: { text: "Hi" }, motion: preset("hover-lift") })])]);
    expect(out.files).toHaveProperty(["components/Motion.tsx"]);
    expect(out.files["app/page.tsx"]).toContain("<Motion items={motion} />");
  });
});

describe("zip", () => {
  it("writes a stored ZIP with a central directory", async () => {
    const blob = zip([{ path: "a.txt", data: "hello" }, { path: "b/c.txt", data: new Uint8Array([1, 2, 3]) }]);
    const buf = new Uint8Array(await blob.arrayBuffer());
    const view = new DataView(buf.buffer);
    expect(view.getUint32(0, true)).toBe(0x04034b50); // local file header
    const end = buf.length - 22;
    expect(view.getUint32(end, true)).toBe(0x06054b50); // end of central directory
    expect(view.getUint16(end + 10, true)).toBe(2); // two entries
    expect(new TextDecoder().decode(buf.slice(30, 35))).toBe("a.txt");
  });
});
