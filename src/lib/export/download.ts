"use client";

import type { Page } from "../schema";
import type { Project } from "../project";
import { slugify } from "../project";
import { getAsset } from "../assets";
import { compileSite } from "./compile";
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

/** Every uploaded file the site uses that is in this browser, with the public path the export gives it. */
async function findAssets(pages: Page[], project: Project): Promise<Map<string, { path: string; id: string; blob: Blob }>> {
  const refs = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string" && v.startsWith("asset:")) refs.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(pages.map((p) => p.root));
  walk(project.settings);
  walk(project.theme);
  walk(project.collections);

  const found = new Map<string, { path: string; id: string; blob: Blob }>();
  for (const ref of refs) {
    const a = await getAsset(ref.slice(6));
    if (!a) continue;
    const ext = EXT[a.type] ?? (a.name.includes(".") ? a.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "bin");
    found.set(ref, { path: `/assets/${a.id}.${ext}`, id: a.id, blob: a.blob });
  }
  return found;
}

/** The export's warnings (missing uploads, unknown variables...), without building the zip. For the Site check. */
export async function exportWarnings(pages: Page[], project: Project): Promise<string[]> {
  const found = await findAssets(pages, project);
  return compileSite({ pages, project, assetPath: (ref) => found.get(ref)?.path ?? null }).warnings;
}

/** Build the Next.js project for the site and download it as a .zip. Returns any warnings. */
export async function exportSite(pages: Page[], project: Project): Promise<{ fileName: string; warnings: string[] }> {
  // Look up every uploaded file the page might use, so the compiler can give each a public path.
  const found = await findAssets(pages, project);

  const out = compileSite({ pages, project, assetPath: (ref) => found.get(ref)?.path ?? null });
  const files: { path: string; data: Uint8Array | string }[] = Object.entries(out.files).map(([path, data]) => ({ path, data }));
  for (const ref of out.usedAssets) {
    const f = found.get(ref)!;
    files.push({ path: `public${f.path}`, data: new Uint8Array(await f.blob.arrayBuffer()) });
  }

  const fileName = `${slugify(project.settings.name) || "site"}-nextjs.zip`;
  const url = URL.createObjectURL(zip(files));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return { fileName, warnings: out.warnings };
}

export type BuiltSite = { files: { path: string; data: string }[]; assets: { path: string; id: string; blob: Blob }[]; warnings: string[] };
export async function buildSite(pages: Page[], project: Project): Promise<BuiltSite> {
  const found = await findAssets(pages, project);
  const out = compileSite({ pages, project, assetPath: (ref) => found.get(ref)?.path ?? null });
  return {
    files: Object.entries(out.files).map(([path, data]) => ({ path, data })),
    assets: [...out.usedAssets].map((ref) => { const f = found.get(ref)!; return { path: `public${f.path}`, id: f.id, blob: f.blob }; }),
    warnings: out.warnings,
  };
}
