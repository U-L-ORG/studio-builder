import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, symlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { PICTURES_LIB, Pictures, isRaster } from "@/lib/export/pictures";
import { blk, page, project } from "./helpers";

const SIZES: Record<string, { width: number; height: number }> = { "asset:big": { width: 6000, height: 4000 }, "asset:logo": { width: 600, height: 200 } };
const compile = (blocks: ReturnType<typeof blk>[], proj = project(), more: ReturnType<typeof page>[] = []) =>
  compileSite({ pages: [page("/", blocks), ...more], project: proj, assetPath: (r) => `/assets/${r.slice(6)}.${r.includes("gif") ? "gif" : "jpg"}`, pictureSize: (r) => SIZES[r] ?? null });
const section = (id: string, props: Record<string, unknown>, children: ReturnType<typeof blk>[] = []) => blk(id, "section", { props: { cellGrid: 18, layered: true, ...props }, children });
const image = (id: string, src: string, w = 9, h = 6, props = {}) => blk(id, "image", { props: { src, alt: "A", ...props }, place: { desktop: { col: 1, row: 1, w, h } } });
const listed = (out: ReturnType<typeof compile>) => (JSON.parse(out.files["pictures.json"] ?? "[]") as { from: string; to: string; width: number }[]).map((c) => c.to);

describe("pictures in the exported site", () => {
  it("offers a photo in several widths, sized to its place", () => {
    const out = compile([section("s", {}, [image("i", "asset:big")])]);
    const src = out.files["app/page.tsx"];
    expect(src).toContain('src={"/assets/img/big-2880.webp"} srcSet="/assets/img/big-240.webp 240w');
    // Half of the page's 18 squares; all of a phone's.
    expect(src).toContain('sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, (max-width: 1440px) 50vw, 720px"');
    expect(src).toContain("width={6000} height={4000}");
    const names = listed(out);
    for (const m of src.matchAll(/\/assets\/img\/[\w-]+\.\w+/g)) expect(names).toContain(m[0]);
    // The original still ships, so the zip can be imported.
    expect(out.usedAssets).toEqual(["asset:big"]);
    expect(JSON.parse(out.files["package.json"]).scripts.build).toBe("node scripts/pictures.mjs && next build");
  });

  it("asks for more pixels when a photo is cropped to a tall box", () => {
    const src = compile([section("s", {}, [image("i", "asset:big", 6, 12, { fit: false })])]).files["app/page.tsx"];
    expect(src).toContain("(max-width: 1440px) 100vw, 1440px");
  });

  it("offers gallery photos in the width of a column, wider where the sides are cut off", () => {
    const gallery = (shape: string) => blk("g", "photoGallery", { props: { photos: [{ src: "asset:big", alt: "A" }], columns: 3, shape }, place: { desktop: { col: 1, row: 1, w: 9, h: 6 } } });
    const out = compile([section("s", {}, [gallery("3 / 2")])]);
    const src = out.files["app/page.tsx"];
    expect(src).toContain('"srcSet":"/assets/img/big-240.webp 240w');
    // Half the page, in three columns.
    expect(src).toContain("(max-width: 1440px) 17vw, 240px");
    const names = listed(out);
    for (const m of src.matchAll(/\/assets\/img\/[\w-]+\.\w+/g)) expect(names).toContain(m[0]);
    expect(compile([section("s", {}, [gallery("3 / 4")])]).files["app/page.tsx"]).toContain("(max-width: 1440px) 34vw, 480px");
  });

  it("gives section backgrounds a size per screen, up to 4K", () => {
    const out = compile([section("s", { rows: 6, style: { bgImage: "asset:big", bgDim: 40 } })]);
    const css = out.files["app/globals.css"];
    expect(css).toContain('image-set(url("/assets/img/big-2200.webp") 1x, url("/assets/img/big-3840.webp") 2x) center / cover no-repeat');
    expect(css).toContain("rgb(0 0 0 / 0.4)");
    const names = listed(out);
    for (const m of css.matchAll(/\/assets\/img\/[\w-]+\.\w+/g)) expect(names).toContain(m[0]);
    expect(css).not.toContain('/assets/big.jpg"');
  });

  it("loads pictures below the first screen when they are scrolled to", () => {
    const src = compile(["a", "b", "c"].map((id) => section(id, {}, [image(`i${id}`, "asset:big")]))).files["app/page.tsx"];
    expect(src.match(/loading="lazy"/g)).toHaveLength(1);
  });

  it("uses a JPEG for link previews and a small PNG for the tab", () => {
    const base = project();
    const p = page("/", [image("i", "asset:big")]);
    p.root.props = { shareImage: "asset:big" };
    const out = compileSite({ pages: [p], project: { ...base, settings: { ...base.settings, siteUrl: "https://a.example", favicon: "asset:logo" } }, assetPath: (r) => `/assets/${r.slice(6)}.png`, pictureSize: (r) => SIZES[r] ?? null });
    expect(listed(out)).toEqual(expect.arrayContaining(["/assets/img/logo-icon.png"]));
    expect(out.files["app/layout.tsx"]).toContain("/assets/img/logo-icon.png");
    expect(out.files["app/page.tsx"]).toContain("/assets/img/big-share.jpg");
  });

  it("serves CMS pictures in several widths", () => {
    const col = { id: "c1", name: "Blog", slug: "blog", fields: [{ id: "f1", name: "Title", type: "text" as const }, { id: "f2", name: "Photo", type: "image" as const }], items: [{ id: "a", status: "published" as const, updatedAt: 1, data: { f1: "One", f2: "asset:big" } }] };
    const item = page("/blog/:slug", [blk("i", "image", { bindings: [{ prop: "src", source: "cms", path: "row.f2" }] })], "Post");
    item.root.props = { rowCollection: "c1" };
    const out = compile([blk("l", "collection", { props: { collectionId: "c1", imageField: "f2", titleField: "f1" } })], project({ collections: [col] }), [item]);
    expect(out.files["content/blog.json"]).toContain("/assets/img/big-2880.webp");
    expect(out.files["app/page.tsx"]).toContain("srcSet={srcSet(item[");
    expect(out.files["app/blog/[slug]/page.tsx"]).toContain("shareImage(text(");
    // `"" || "Image"` doesn't typecheck, which stopped the site from building.
    expect(out.files["app/blog/[slug]/page.tsx"]).toContain('aria-label={"Image"}');
    expect(listed(out)).toEqual(expect.arrayContaining(["/assets/img/big-480.webp", "/assets/img/big-share.jpg"]));
  });

  it("works out the same widths in the site as in the export", () => {
    const js = PICTURES_LIB.replace(/export /g, "").replace("(src: unknown): string | undefined", "(src)").replace("(src: string)", "(src)");
    const { srcSet, shareImage } = new Function(`${js}; return { srcSet, shareImage };`)() as { srcSet: (s: unknown) => string | undefined; shareImage: (s: string) => string };
    for (const width of [100, 250, 800, 1650, 6000]) {
      const set = new Pictures().set("/assets/a_1-x.jpg", { width, height: 100 });
      expect(srcSet(set.src)).toBe(set.srcSet);
      expect(shareImage(set.src)).toBe("/assets/img/a_1-x-share.jpg");
    }
    expect(srcSet("https://x.example/a-200.webp")).toBeUndefined();
  });

  it("leaves GIFs, SVGs and sites without photos as they were", () => {
    expect(["image/gif", "image/svg+xml", "video/mp4"].some(isRaster)).toBe(false);
    const out = compile([image("i", "asset:gif")]);
    expect(out.files["app/page.tsx"]).toContain('src={"/assets/gif.gif"} alt');
    expect(out.files["pictures.json"]).toBeUndefined();
    expect(JSON.parse(out.files["package.json"]).scripts.build).toBe("next build");
  });
});

describe("the script that makes the copies", () => {
  it("shrinks photos, keeps transparency and exact logo colours, and never fails the build", async () => {
    const dir = mkdtempSync(join(tmpdir(), "pictures-"));
    mkdirSync(join(dir, "public/assets"), { recursive: true });
    symlinkSync(resolve("node_modules"), join(dir, "node_modules"));
    const noise = await sharp({ create: { width: 1500, height: 1000, channels: 3, background: "#888", noise: { type: "gaussian", mean: 128, sigma: 30 } } }).jpeg({ quality: 95 }).withMetadata({ orientation: 6 }).toBuffer();
    const logo = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="200"><rect x="100" y="50" width="300" height="100" fill="#e4002b"/></svg>')).png().toBuffer();
    writeFileSync(join(dir, "public/assets/photo.jpg"), noise);
    writeFileSync(join(dir, "public/assets/logo.png"), logo);
    writeFileSync(join(dir, "public/assets/broken.jpg"), "not a picture");
    const pics = new Pictures();
    pics.set("/assets/photo.jpg", { width: 1000, height: 1500 });
    pics.share("/assets/logo.png");
    pics.icon("/assets/logo.png");
    pics.one("/assets/logo.png", { width: 600, height: 200 });
    pics.one("/assets/broken.jpg", { width: 600, height: 200 });
    pics.one("/assets/gone.jpg", { width: 600, height: 200 });
    const files = compile([image("i", "asset:big")]).files;
    writeFileSync(join(dir, "pictures.mjs"), files["scripts/pictures.mjs"]);
    writeFileSync(join(dir, "pictures.json"), JSON.stringify(pics.list()));
    const run = () => execFileSync(process.execPath, ["pictures.mjs"], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    expect(run()).toContain("9 ready, 7 converted");

    const out = (f: string) => join(dir, "public/assets/img", f);
    // A phone photo stored on its side comes out upright.
    expect(await sharp(out("photo-480.webp")).metadata()).toMatchObject({ format: "webp", width: 480, height: 720 });
    expect(readFileSync(out("photo-1000.webp")).length).toBeLessThan(noise.length);
    const { data } = await sharp(out("logo-600.webp")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    expect([...data.subarray(0, 4)][3]).toBe(0);
    expect([...data.subarray((100 * 600 + 200) * 4, (100 * 600 + 200) * 4 + 4)]).toEqual([0xe4, 0, 0x2b, 255]);
    expect(await sharp(out("logo-share.jpg")).metadata()).toMatchObject({ format: "jpeg", width: 600 });
    expect(await sharp(out("logo-icon.png")).metadata()).toMatchObject({ format: "png", width: 192, height: 192 });
    expect(readFileSync(out("broken-600.webp"), "utf8")).toBe("not a picture");

    // The next build converts nothing again, and clears what is no longer used.
    writeFileSync(join(dir, "pictures.json"), JSON.stringify(pics.list().slice(0, 2)));
    expect(run()).toContain("2 ready, 0 converted");
    expect(readdirSync(join(dir, "public/assets/img"))).toHaveLength(2);
  });
});
