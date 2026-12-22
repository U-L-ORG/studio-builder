import { z } from "zod";
import type { AssetMeta } from "./assets";
import { unzip, type ZipEntry } from "./export/unzip";
import { parseProject, type Project } from "./project";
import { PageSchema, type Page } from "./schema";

/**
 * The editable copy of a project that Export puts in its zip, so the zip can be imported again
 * (Projects → Import project). It sits in its own folder beside the site's code: Next.js only serves `public`
 * and `app`, and .vercelignore keeps the folder from being uploaded, so nothing in it reaches a published site.
 *
 * The pages and project are stored as they are in the editor. Uploads the site uses are already in
 * `public/assets`, so the copy only points at them; the others are kept in its own `files` folder.
 */

export const PROJECT_FOLDER = "studio-project";
const FILE = `${PROJECT_FOLDER}/project.json`;
/** Goes up when an older builder could no longer read the file correctly. */
const FORMAT = 1;

const AssetSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  size: z.number(),
  createdAt: z.number(),
  width: z.number().optional(),
  height: z.number().optional(),
  /** Where the file is in the zip. */
  file: z.string(),
});
type SavedAsset = z.infer<typeof AssetSchema>;

const REF = /asset:([A-Za-z0-9_-]+)/g;

/** Ids of the uploads mentioned anywhere: pages, saved blocks and styles, CMS items, settings, brand kit. */
export function assetIds(...parts: unknown[]): string[] {
  return [...new Set([...JSON.stringify(parts).matchAll(REF)].map((m) => m[1]))];
}

export function projectFile(pages: Page[], project: Project, assets: (AssetMeta & { file: string })[]): string {
  const saved: SavedAsset[] = assets.map(({ id, name, type, size, createdAt, width, height, file }) => ({ id, name, type, size, createdAt, width, height, file }));
  return JSON.stringify({ app: "studio-builder", format: FORMAT, savedAt: new Date().toISOString(), project, pages, assets: saved });
}

export type ProjectBundle = {
  project: Project;
  pages: Page[];
  assets: (AssetMeta & { read: () => Promise<Uint8Array> })[];
  /** Names of uploads that are listed but no longer in the zip. */
  missing: string[];
};

/** Read an exported zip. Throws a message for the person importing when it can't be used. */
export async function readProjectZip(zip: Blob): Promise<ProjectBundle> {
  const entries = await unzip(zip);
  // Zipped again from the unzipped folder, everything is one folder deeper.
  const found = entries.filter((e) => e.path === FILE || e.path.endsWith(`/${FILE}`)).sort((a, b) => a.path.length - b.path.length)[0];
  if (!found) throw new Error("There's no editable project in this zip. Only zips from the Export button can be imported, and only those exported after importing was added.");
  const base = found.path.slice(0, -FILE.length);
  const at = new Map<string, ZipEntry>(entries.map((e) => [e.path, e]));

  const text = new TextDecoder().decode(await found.read());
  let raw: { app?: unknown; format?: unknown; project?: unknown; pages?: unknown; assets?: unknown };
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error("The project in this zip is damaged.");
  }
  if (raw?.app !== "studio-builder" || typeof raw.format !== "number") throw new Error("The project in this zip is damaged.");
  if (raw.format > FORMAT) throw new Error("This zip was made by a newer version of Studio Builder. Update this one and try again.");

  let project: Project;
  let pages: Page[];
  let saved: SavedAsset[];
  try {
    project = parseProject(raw.project);
    pages = z.array(PageSchema).parse(raw.pages);
    saved = z.array(AssetSchema).parse(raw.assets);
  } catch {
    throw new Error("The project in this zip couldn't be read.");
  }
  if (!pages.some((p) => p.route === "/")) throw new Error("The project in this zip has no home page.");

  const assets: ProjectBundle["assets"] = [];
  const missing: string[] = [];
  for (const { file, ...meta } of saved) {
    const entry = at.get(base + file);
    if (entry) assets.push({ ...meta, read: entry.read });
    else missing.push(meta.name);
  }
  return { project, pages, assets, missing };
}

/** "Café" → "Café (copy)" when the place it goes to already has that name. */
export function copyName(name: string, taken: string[]): string {
  let free = name;
  for (let i = 1; taken.includes(free); i++) free = `${name} (copy${i > 1 ? ` ${i}` : ""})`;
  return free;
}

/** Keys that hold a page's id: button and form actions, collection cards, table rows. */
const PAGE_KEYS = new Set(["page", "itemPage", "rowLink"]);

/**
 * Point everything at the new ids an import gives to pages and uploads, wherever they are mentioned.
 * Page ids are otherwise unique enough to be replaced under any key, but the browser's own Home page is
 * called "home", which could also be somebody's text, so that one is only replaced where a page id belongs.
 */
export function withNewIds<T>(value: T, pageIds: Map<string, string>, assetIds: Map<string, string>): T {
  const walk = (v: unknown, key: string): unknown => {
    if (typeof v === "string") {
      const page = PAGE_KEYS.has(key) || v !== "home" ? pageIds.get(v) : undefined;
      return page ?? v.replace(REF, (ref, id: string) => (assetIds.has(id) ? `asset:${assetIds.get(id)}` : ref));
    }
    if (Array.isArray(v)) return v.map((x) => (key === "templatePages" ? (pageIds.get(x) ?? x) : walk(x, "")));
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, k)]));
    return v;
  };
  return walk(value, "") as T;
}
