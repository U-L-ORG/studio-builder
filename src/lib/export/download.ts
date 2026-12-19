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

/** Build the Next.js project for the site and download it as a .zip. Returns any warnings. */
export async function exportSite(pages: Page[], project: Project): Promise<{ fileName: string; warnings: string[] }> {
  // Look up every uploaded file the page might use, so the compiler can give each a public path.
  const refs = new Set<string>();
  const walk = (v: unknown) => {
    if (typeof v === "string" && v.startsWith("asset:")) refs.add(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  walk(pages.map((p) => p.root));
  walk(project.settings);
  walk(project.collections);

  const found = new Map<string, { path: string; blob: Blob }>();
  for (const ref of refs) {
    const a = await getAsset(ref.slice(6));
    if (!a) continue;
    const ext = EXT[a.type] ?? (a.name.includes(".") ? a.name.split(".").pop()!.toLowerCase().replace(/[^a-z0-9]/g, "") : "bin");
    found.set(ref, { path: `/assets/${a.id}.${ext}`, blob: a.blob });
  }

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
