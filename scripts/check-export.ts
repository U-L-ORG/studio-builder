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
import { MOTION_PRESETS } from "../src/lib/motion/model";
import { DEFAULT_PROJECT, type Project } from "../src/lib/project";
import type { Block, Page } from "../src/lib/schema";

const root = (children: Block[]): Block => ({ id: "root", type: "page", span: { desktop: 12 }, props: {}, bindings: [], actions: [], children });
/** makeBlock with the type's default props merged under `props`. */
const mk = (type: string, props: Record<string, unknown> = {}, extra: Partial<Block> = {}) =>
  makeBlock(type, { ...extra, props: { ...structuredClone(BLOCKS[type].defaultProps), ...props } });
const motion = (id: string) => MOTION_PRESETS.find((m) => m.id === id)!.motion;

const project: Project = {
  ...structuredClone(DEFAULT_PROJECT),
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
    tables: [{ name: "leads", columns: [{ name: "id", type: "number" }, { name: "email", type: "text", required: true }, { name: "note", type: "text" }] }],
  },
};

const home: Page = {
  id: "home",
  name: "",
  route: "/",
  access: "public",
  roles: [],
  root: root([
    ...PRESETS.map((p) => p.build()),
    mk("stack", {}, { motion: motion("stagger"), children: [mk("heading"), mk("text"), mk("button", {}, { motion: motion("hover-lift") })] }),
    mk("grid", {}, { children: [mk("card"), mk("image", { src: "https://example.com/b.jpg" })] }),
    mk("video", { src: "https://youtu.be/dQw4w9WgXcQ", autoplay: true }),
    mk("video", { src: "/clip.mp4", controls: true }),
    mk("collection", { collectionId: "c1", titleField: "f1", textField: "f2", imageField: "f3", limit: 3 }),
    mk("table", { table: "leads", search: true }),
    mk("form", { table: "leads", fields: [{ column: "email", label: "Email", input: "email", required: true }] }),
    mk("spacer"),
    mk("divider"),
  ]),
};
const nested: Page = { ...home, id: "nested", name: "Case", route: "/work/case", root: root([mk("video", { src: "/clip.mp4" })]) };

const { files, warnings } = compileSite({ pages: [home, nested], project, assetPath: () => null });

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
