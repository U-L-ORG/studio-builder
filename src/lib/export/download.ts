"use client";

import type { Page } from "../schema";
import type { Project } from "../project";
import { slugify } from "../project";
import { allAssets, getAsset, imageSize } from "../assets";
import { PROJECT_FOLDER, assetIds, projectFile } from "../project-file";
import { compileSite } from "./compile";
import { isRaster, type PictureSize } from "./pictures";
import { zip } from "./zip";

const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/svg+xml": "svg",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

const extOf = (a: { type: string; name: string }) => EXT[a.type] ?? (a.name.includes(".") ? a.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "bin");

type Found = Map<string, { path: string; id: string; blob: Blob; picture: PictureSize | null }>;

/** Every uploaded file the site uses that is in this browser, with the public path the export gives it. */
async function findAssets(pages: Page[], project: Project): Promise<Found> {
  const refs = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string") for (const [ref] of v.matchAll(/asset:[A-Za-z0-9_-]+/g)) refs.add(ref); // also the pictures inside an article
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(pages.map((p) => p.root));
  walk(project.settings);
  walk(project.theme);
  walk(project.collections);

  const found: Found = new Map();
  for (const ref of refs) {
    const a = await getAsset(ref.slice(6));
    if (!a) continue;
    // Files uploaded before sizes were kept are measured now.
    const { width, height } = !isRaster(a.type) || (a.width && a.height) ? a : await imageSize(a.blob);
    const picture = isRaster(a.type) && width && height ? { width, height } : null;
    found.set(ref, { path: `/assets/${a.id}.${extOf(a)}`, id: a.id, blob: a.blob, picture });
  }
  return found;
}

const compileWith = (found: Found, pages: Page[], project: Project) =>
  compileSite({ pages, project, assetPath: (ref) => found.get(ref)?.path ?? null, pictureSize: (ref) => found.get(ref)?.picture ?? null });

/** The export's warnings (missing uploads, unknown variables...), without building the zip. For the Site check. */
export async function exportWarnings(pages: Page[], project: Project): Promise<string[]> {
  const found = await findAssets(pages, project);
  return compileWith(found, pages, project).warnings;
}

export type BuiltSite = { files: { path: string; data: string }[]; assets: { path: string; id: string; blob: Blob }[]; warnings: string[] };
/** The site's files, for publishing and Export. Everything here goes online. */
export async function buildSite(pages: Page[], project: Project): Promise<BuiltSite> {
  const found = await findAssets(pages, project);
  const out = compileWith(found, pages, project);
  return {
    files: Object.entries(out.files).map(([path, data]) => ({ path, data })),
    assets: [...out.usedAssets].map((ref) => { const f = found.get(ref)!; return { path: `public${f.path}`, id: f.id, blob: f.blob }; }),
    warnings: out.warnings,
  };
}

type ZipFile = { path: string; data: Uint8Array | string };
const LEFT_OUT = `# The editable copy of the project (for Import project) stays off the published site.\n${PROJECT_FOLDER}\nnode_modules\n.next\nout\n.env*.local\n`;
const NOTE = `- \`${PROJECT_FOLDER}/\`: the editable copy for Studio Builder (Projects › Import project), drafts included. It isn't part of the site: delete it before giving the code to someone else\n`;

/** What Export downloads: the site, plus an editable copy of the project that Import project reads. */
export async function exportFiles(pages: Page[], project: Project): Promise<{ files: ZipFile[]; warnings: string[] }> {
  const site = await buildSite(pages, project);
  const files: ZipFile[] = site.files.map((f) => (f.path === "README.md" ? { ...f, data: f.data + NOTE } : f));
  const inSite = new Map(site.assets.map((a) => [a.id, a.path]));

  // Every upload in the Assets panel, and any a page or saved block still mentions.
  const ids = new Set([...(await allAssets()).map((a) => a.id), ...assetIds(pages, project)]);
  const saved: Parameters<typeof projectFile>[2] = [];
  let lost = 0;
  for (const id of ids) {
    const a = await getAsset(id);
    if (!a) {
      lost++;
      continue;
    }
    const file = inSite.get(id) ?? `${PROJECT_FOLDER}/files/${id}.${extOf(a)}`;
    files.push({ path: file, data: new Uint8Array(await a.blob.arrayBuffer()) });
    saved.push({ ...a, file });
  }
  files.push({ path: `${PROJECT_FOLDER}/project.json`, data: projectFile(pages, project, saved) }, { path: ".vercelignore", data: LEFT_OUT });
  const warnings = lost ? [...site.warnings, `${lost === 1 ? "An uploaded file" : `${lost} uploaded files`} couldn't be read, so importing this zip will bring the project back without ${lost === 1 ? "it" : "them"}. Check your connection and export again.`] : site.warnings;
  return { files, warnings };
}

/** Build the site and its editable copy, and download them as a .zip. Returns any warnings. */
export async function exportSite(pages: Page[], project: Project): Promise<{ fileName: string; warnings: string[] }> {
  const { files, warnings } = await exportFiles(pages, project);
  const fileName = `${slugify(project.settings.name) || "site"}-nextjs.zip`;
  const url = URL.createObjectURL(zip(files));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return { fileName, warnings };
}
