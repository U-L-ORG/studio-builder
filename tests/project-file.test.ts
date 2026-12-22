import { deflateRawSync } from "node:zlib";
import { afterEach, describe, expect, it } from "vitest";
import { setAssetBackend, type AssetMeta } from "@/lib/assets";
import { buildSite, exportFiles } from "@/lib/export/download";
import { unzip } from "@/lib/export/unzip";
import { zip } from "@/lib/export/zip";
import { PROJECT_FOLDER, copyName, readProjectZip, withNewIds } from "@/lib/project-file";
import { DEFAULT_CONSENT } from "@/lib/consent";
import { allTemplates } from "@/lib/templates";
import type { Page } from "@/lib/schema";
import type { Project } from "@/lib/project";
import { blk, page, project } from "./helpers";

const TEMPLATES = await allTemplates();

const FILES: Record<string, { type: string; bytes: number[] }> = {
  a_used: { type: "image/png", bytes: [1, 2, 3] },
  a_spare: { type: "video/mp4", bytes: [9, 8, 7, 6] },
  a_saved: { type: "image/webp", bytes: [5] },
};

function useFiles(files = FILES) {
  const meta = (id: string): AssetMeta => ({ id, name: `${id} ü.x`, type: files[id].type, size: files[id].bytes.length, createdAt: 5, width: 10, height: 10 });
  setAssetBackend({
    upload: async () => {},
    remove: async () => {},
    url: async () => null,
    list: async () => Object.keys(files).map(meta),
    get: async (id) => (files[id] ? { ...meta(id), blob: new Blob([new Uint8Array(files[id].bytes)], { type: files[id].type }) } : null),
  });
}
afterEach(() => setAssetBackend(null));

/** One of everything a project can hold. */
function sample(): { pages: Page[]; project: Project } {
  const hero = blk("hero", "section", {
    place: { desktop: { col: 1, row: 1, w: 18, h: 6 }, mobile: { col: 1, row: 1, w: 6, h: 4 }, z: 2 },
    name: "Hero ♥",
    locked: true,
    visibility: { hiddenOn: ["mobile"], when: "plan" },
    props: { style: { bgImage: "asset:a_used", bgDim: 40 }, styleRef: "sty_1", anchor: "top" },
    children: [
      blk("img", "image", { props: { src: "asset:a_used", alt: "Čaj" }, hidden: true }),
      blk("btn", "button", { props: { label: "home" }, actions: [{ trigger: "click", steps: [{ type: "toast", args: { text: "Hi" } }, { type: "navigate", args: { page: "pg_item" } }] }] }),
      blk("back", "button", { actions: [{ trigger: "click", steps: [{ type: "navigate", args: { page: "home" } }] }] }),
      blk("cards", "collection", { props: { collectionId: "col_1", itemPage: "pg_item" }, component: "cmp_1", variant: "var_1", componentRev: 3 }),
      blk("tbl", "table", { props: { table: "clients", rowLink: "pg_item" }, bindings: [{ prop: "text", source: "cms", path: "row.f1" }] }),
    ],
  });
  const home: Page = { ...page("/", [hero], "Home"), id: "home" };
  home.root.props = { access: "password", seo: { title: "T" }, transition: "fade" };
  const item: Page = { ...page("/blog/:slug", [blk("t", "text", { props: { text: "x" } })], "Item"), id: "pg_item" };
  item.root.props = { rowCollection: "col_1" };
  const saved = { id: "cmp_1", name: "Card", block: blk("c", "image", { props: { src: "asset:a_saved" } }), createdAt: 1, rev: 3, variants: [{ id: "var_1", name: "Dark", block: blk("d", "button", { actions: [{ trigger: "click", steps: [{ type: "navigate", args: { page: "pg_item" } }] }] }) }] };
  const p = project({
    collections: [{ id: "col_1", name: "Blog", slug: "blog", fields: [{ id: "f1", name: "Title", type: "text" }], items: [{ id: "it", status: "draft", data: { f1: "Secret draft" }, updatedAt: 3, slug: "one" }] }],
    presets: [{ ...saved, id: "pre_1", variants: [] }],
    components: [saved],
    motions: [{ id: "mot_1", name: "Pop", motion: { tracks: [{ prop: "scale", keys: [{ t: 0, v: 0 }] }], trigger: "hover", durationMs: 1, delayMs: 2, staggerMs: 3, easing: [0, 0, 1, 1], once: false, respectReducedMotion: true } }],
    styles: [{ id: "sty_1", name: "Big", type: "section", style: { radius: 9 } }],
    data: { env: "prod", dev: { url: "https://x.example", key: "sb_publishable_1" }, prod: null, tables: [{ name: "clients", columns: [{ name: "id", type: "text", required: true }] }] },
    variables: [{ name: "plan", value: "pro" }],
    consent: { ...DEFAULT_CONSENT, enabled: true },
  });
  p.settings = { ...p.settings, name: "Café Šta", favicon: "asset:a_used", noindex: true, templatePages: ["home", "pg_item"] };
  p.theme = { ...p.theme, logo: "asset:a_used", swatches: [{ id: "s", name: "Sky", value: "#0af" }] };
  return { pages: [home, item], project: p };
}

/** A zip like Windows makes of a folder: compressed, one folder deeper, sometimes with backslashes. */
function rezip(folder: string, files: { path: string; data: Uint8Array | string }[]): Blob {
  const parts: Buffer[] = [];
  const dir: Buffer[] = [];
  let at = 0;
  for (const f of files) {
    const name = Buffer.from(folder + f.path.replace(/\//g, "\\"));
    const data = Buffer.from(f.data as string);
    const packed = deflateRawSync(data);
    // From "version needed" to "extra length", the same in both headers.
    const info = Buffer.alloc(26);
    info.writeUInt16LE(20, 0);
    info.writeUInt16LE(8, 4);
    info.writeUInt32LE(packed.length, 14);
    info.writeUInt32LE(data.length, 18);
    info.writeUInt16LE(name.length, 22);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    parts.push(Buffer.from("PK\x03\x04"), info, name, packed);
    dir.push(Buffer.from("PK\x01\x02\x14\x00"), info, tail, name);
    at += 30 + name.length + packed.length;
  }
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", "latin1");
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(Buffer.concat(dir).length, 12);
  end.writeUInt32LE(at, 16);
  return new Blob([Buffer.concat([...parts, ...dir, end])]);
}

describe("exporting and importing a project", () => {
  it("brings everything back unchanged", async () => {
    useFiles();
    const { pages, project: p } = sample();
    const { files, warnings } = await exportFiles(pages, p);
    const back = await readProjectZip(zip(files));
    expect(back.project).toEqual(p);
    expect(back.pages).toEqual(pages);
    expect(back.missing).toEqual([]);
    expect(back.assets.map((a) => a.id).sort()).toEqual(["a_saved", "a_spare", "a_used"]);
    for (const a of back.assets) {
      expect([...(await a.read())]).toEqual(FILES[a.id].bytes);
      expect(a).toMatchObject({ name: `${a.id} ü.x`, type: FILES[a.id].type, width: 10, createdAt: 5 });
    }
    expect(warnings.join()).not.toMatch(/couldn't be read/);
    // No file is in the zip twice.
    expect(new Set(files.map((f) => f.path)).size).toBe(files.length);
  });

  // One test each: together they take longer than one test may.
  it.each(TEMPLATES.map((t) => [t.id, t] as const))("brings the %s template back unchanged", async (_, t) => {
    useFiles({});
    const pages = t.pages.map((tp, i): Page => ({ id: i ? `pg_${i}` : "home", name: tp.name, route: tp.route, access: "public", roles: [], root: tp.build() }));
    const p = project({ theme: structuredClone(t.theme) });
    const back = await readProjectZip(zip((await exportFiles(pages, p)).files));
    // Through JSON: a key set to undefined and a missing key are the same once saved.
    expect(back.pages).toEqual(JSON.parse(JSON.stringify(pages)));
    expect(back.project).toEqual(p);
  });

  it("keeps the editable copy out of what gets published", async () => {
    useFiles();
    const { pages, project: p } = sample();
    const site = await buildSite(pages, p);
    expect([...site.files, ...site.assets].filter((f) => f.path.includes(PROJECT_FOLDER))).toEqual([]);
    expect(JSON.stringify(site.files)).not.toContain("Secret draft");
    const { files } = await exportFiles(pages, p);
    const extra = files.filter((f) => !site.files.some((s) => s.path === f.path) && !site.assets.some((s) => s.path === f.path));
    expect(extra.every((f) => f.path === ".vercelignore" || f.path.startsWith(`${PROJECT_FOLDER}/`))).toBe(true);
    expect(files.find((f) => f.path === ".vercelignore")!.data).toContain(`${PROJECT_FOLDER}\n`);
  });

  it("warns when an upload couldn't be read", async () => {
    useFiles({ a_used: FILES.a_used });
    const { pages, project: p } = sample();
    const { files, warnings } = await exportFiles(pages, p);
    expect(warnings.join()).toMatch(/uploaded file couldn't be read/);
    expect((await readProjectZip(zip(files))).assets.map((a) => a.id)).toEqual(["a_used"]);
  });

  it("points links and uploads at their new ids, and leaves text alone", () => {
    const { pages, project: p } = sample();
    const at = new Map([["home", "uuid-1"], ["pg_item", "uuid-2"]]);
    const files = new Map([["a_used", "a_new"], ["a_saved", "a_new2"]]);
    const text = JSON.stringify(withNewIds([pages.map((x) => x.root), p], at, files));
    expect(text).not.toMatch(/pg_item|a_used|a_saved/);
    const [[home], done] = withNewIds([pages.map((x) => x.root), p] as const, at, files) as unknown as [Page["root"][], Project];
    const [img, btn, back, cards, tbl] = home.children[0].children;
    expect(img.props.src).toBe("asset:a_new");
    expect(btn.props.label).toBe("home");
    expect(btn.actions[0].steps[1].args.page).toBe("uuid-2");
    expect(back.actions[0].steps[0].args.page).toBe("uuid-1");
    expect(cards.props.itemPage).toBe("uuid-2");
    expect(tbl.props.rowLink).toBe("uuid-2");
    expect(done.settings.templatePages).toEqual(["uuid-1", "uuid-2"]);
    expect(done.components[0].variants[0].block.actions[0].steps[0].args.page).toBe("uuid-2");
  });

  it("reads a zip made again from the unzipped folder", async () => {
    useFiles();
    const { pages, project: p } = sample();
    const { files } = await exportFiles(pages, p);
    const back = await readProjectZip(rezip("my site\\", files));
    expect(back.pages).toEqual(pages);
    expect([...(await back.assets.find((a) => a.id === "a_spare")!.read())]).toEqual(FILES.a_spare.bytes);
  });

  it("explains files it can't use", async () => {
    await expect(readProjectZip(new Blob(["not a zip"]))).rejects.toThrow("isn't a zip");
    await expect(readProjectZip(zip([{ path: "app/page.tsx", data: "" }]))).rejects.toThrow("no editable project");
    await expect(readProjectZip(zip([{ path: `${PROJECT_FOLDER}/project.json`, data: "{" }]))).rejects.toThrow("damaged");
    await expect(readProjectZip(zip([{ path: `${PROJECT_FOLDER}/project.json`, data: '{"app":"studio-builder","format":99}' }]))).rejects.toThrow("newer version");
    expect(await unzip(zip([{ path: "a", data: "hi" }]))).toHaveLength(1);
  });
});

describe("copyName", () => {
  it("keeps the name unless the workspace already has it", () => {
    expect(copyName("Café", ["Shop"])).toBe("Café");
    expect(copyName("Café", ["Café"])).toBe("Café (copy)");
    expect(copyName("Café", ["Café", "Café (copy)"])).toBe("Café (copy 2)");
  });
});
