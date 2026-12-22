"use client";

import { uploadAsset } from "@/lib/assets";
import { MAX_PHOTOS } from "@/lib/gallery";
import { findBlock } from "@/lib/tree";
import { useEditor } from "@/store/editor";

export type Progress = { done: number; total: number };

/** Adds photos at the end of a gallery, as one undo step. Reads the gallery as it is now: uploads take a while. */
export function appendPhotos(id: string, photos: { src: string; alt?: string }[]): string | null {
  const { page, updateProps } = useEditor.getState();
  const b = findBlock(page.root, id);
  if (!b) return "The gallery isn't on this page any more. The photos are in the library.";
  if (b.locked) return "The gallery is locked. The photos are in the library.";
  const now = Array.isArray(b.props.photos) ? b.props.photos : [];
  const room = Math.max(0, MAX_PHOTOS - now.length);
  if (photos.length && room) updateProps(id, { photos: [...now, ...photos.slice(0, room).map((p) => ({ src: p.src, alt: p.alt ?? "", caption: "" }))] });
  return photos.length > room ? `A gallery holds ${MAX_PHOTOS} photos; ${photos.length - room} were left out.` : null;
}

/** Uploads files a few at a time and adds them in the order they were picked. Returns what went wrong, if anything. */
export async function uploadPhotos(id: string, files: File[], onProgress: (p: Progress | null) => void): Promise<string | null> {
  const pictures = files.filter((f) => f.type.startsWith("image/"));
  if (!pictures.length) return files.length ? "Only pictures can go in a gallery." : null;
  const refs: (string | null)[] = pictures.map(() => null);
  const problems: string[] = files.length > pictures.length ? [`${files.length - pictures.length} ${files.length - pictures.length === 1 ? "file isn't a picture and was" : "files aren't pictures and were"} skipped.`] : [];
  let done = 0;
  let next = 0;
  onProgress({ done, total: pictures.length });
  const worker = async () => {
    while (next < pictures.length) {
      const i = next++;
      try {
        refs[i] = await uploadAsset(pictures[i]);
      } catch (e) {
        problems.push((e as Error).message);
      }
      onProgress({ done: ++done, total: pictures.length });
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  const left = appendPhotos(id, refs.filter((r): r is string => !!r).map((src) => ({ src })));
  if (left) problems.push(left);
  onProgress(null);
  return problems.length ? problems.join(" ") : null;
}
