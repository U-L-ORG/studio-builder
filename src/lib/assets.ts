"use client";

import { useEffect, useState } from "react";

/**
 * Uploaded files live in IndexedDB (local storage is too small for images and video).
 * Blocks reference them as "asset:<id>"; plain URLs work too.
 * Signed in, the cloud editor swaps in a backend that keeps them in Supabase Storage for the whole team.
 */

export type AssetMeta = { id: string; name: string; type: string; size: number; createdAt: number; width?: number; height?: number };

const DB = "studio-builder";
const STORE = "assets";
const MAX_BYTES = 50 * 1024 * 1024;

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id" });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const req = fn(db.transaction(STORE, mode).objectStore(STORE));
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

type Row = AssetMeta & { blob: Blob };

/** Files kept somewhere shared (Supabase Storage). Same shape as the local functions below. */
export type AssetBackend = {
  upload: (id: string, file: File, meta: AssetMeta) => Promise<void>;
  list: () => Promise<AssetMeta[]>;
  remove: (id: string) => Promise<void>;
  get: (id: string) => Promise<(AssetMeta & { blob: Blob }) | null>;
  url: (id: string) => Promise<string | null>;
};
let backend: AssetBackend | null = null;
export function setAssetBackend(b: AssetBackend | null) {
  backend = b;
  for (const u of urlCache.values()) if (u.startsWith("blob:")) URL.revokeObjectURL(u);
  urlCache.clear();
  notify();
}

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
/** Reload asset lists (a collaborator uploaded or deleted a file). */
export const refreshAssets = notify;
export function onAssetsChange(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

export async function imageSize(file: Blob): Promise<{ width?: number; height?: number }> {
  if (!file.type.startsWith("image/")) return {};
  try {
    const bmp = await createImageBitmap(file);
    const s = { width: bmp.width, height: bmp.height };
    bmp.close();
    return s;
  } catch {
    return {};
  }
}

/** Store a file and return its reference ("asset:<id>"). Throws a readable message on failure. */
export async function uploadAsset(file: File): Promise<string> {
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
    throw new Error(`“${file.name}” isn't an image or video.`);
  }
  if (file.size > MAX_BYTES) throw new Error(`“${file.name}” is over 50 MB.`);
  const id = `a_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
  const row: Row = { id, name: file.name, type: file.type, size: file.size, createdAt: Date.now(), ...(await imageSize(file)), blob: file };
  if (backend) {
    const { blob: _b, ...meta } = row;
    try {
      await backend.upload(id, file, meta);
    } catch (e) {
      throw new Error(`“${file.name}” couldn't be uploaded: ${(e as Error).message}`);
    }
    notify();
    return `asset:${id}`;
  }
  try {
    await tx("readwrite", (s) => s.put(row));
  } catch {
    throw new Error("The browser refused to store the file (storage may be full).");
  }
  notify();
  return `asset:${id}`;
}

/** Every uploaded file, newest first. Throws when the list can't be read. */
export async function allAssets(): Promise<AssetMeta[]> {
  if (backend) return backend.list();
  const rows = await tx<Row[]>("readonly", (s) => s.getAll());
  return rows.map(({ blob: _b, ...m }) => m).sort((a, b) => b.createdAt - a.createdAt);
}

export const listAssets = (): Promise<AssetMeta[]> => allAssets().catch(() => []);

export async function deleteAsset(id: string) {
  if (backend) {
    await backend.remove(id);
    urlCache.delete(id);
    notify();
    return;
  }
  await tx("readwrite", (s) => s.delete(id));
  const url = urlCache.get(id);
  if (url) URL.revokeObjectURL(url);
  urlCache.delete(id);
  notify();
}

/** The stored file and its details, for export. Null if it is not in this browser. */
export async function getAsset(id: string): Promise<(AssetMeta & { blob: Blob }) | null> {
  if (backend) return backend.get(id).catch(() => null);
  try {
    return (await tx<Row | undefined>("readonly", (s) => s.get(id))) ?? null;
  } catch {
    return null;
  }
}

const urlCache = new Map<string, string>();
async function assetUrl(id: string): Promise<string | null> {
  const hit = urlCache.get(id);
  if (hit) return hit;
  if (backend) {
    // The backend caches its own links (they expire).
    return backend.url(id).catch(() => null);
  }
  try {
    const row = await tx<Row | undefined>("readonly", (s) => s.get(id));
    if (!row) return null;
    const url = URL.createObjectURL(row.blob);
    urlCache.set(id, url);
    return url;
  } catch {
    return null;
  }
}

/** What an upload reference or web address loads from, or null when the file is missing. */
export const mediaUrl = async (src: string): Promise<string | null> => (isAssetRef(src) ? assetUrl(src.slice(6)) : src || null);

export const isAssetRef = (src: unknown): src is string => typeof src === "string" && src.startsWith("asset:");

/** Resolve a block's src (URL or asset ref) to something an <img>/<video> can load. */
export function useMediaSrc(src: unknown): { url: string | null; missing: boolean } {
  const [state, setState] = useState<{ url: string | null; missing: boolean }>(() =>
    typeof src === "string" && src && !isAssetRef(src) ? { url: src, missing: false } : { url: null, missing: false },
  );
  useEffect(() => {
    let live = true;
    if (!isAssetRef(src)) {
      setState({ url: typeof src === "string" && src ? src : null, missing: false });
      return;
    }
    const id = src.slice(6);
    const find = () => void assetUrl(id).then((url) => live && setState((was) => (was.url === url && was.missing === !url ? was : { url, missing: !url })));
    find();
    // Again when files change or a project's storage connects after this drew: it was "not found" until then.
    const stop = onAssetsChange(find);
    return () => {
      live = false;
      stop();
    };
  }, [src]);
  return state;
}

/** The same for a list, keyed by reference. Ones that can't be found are left out. */
export function useMediaSrcs(srcs: string[]): Map<string, string> {
  const [found, setFound] = useState<Map<string, string>>(() => new Map());
  const key = [...new Set(srcs)].join("\n");
  useEffect(() => {
    let live = true;
    const find = () =>
      void Promise.all(key.split("\n").map(async (s): Promise<[string, string | null]> => [s, isAssetRef(s) ? await assetUrl(s.slice(6)) : s || null])).then(
        (all) => live && setFound(new Map(all.filter((x): x is [string, string] => !!x[1]))),
      );
    find();
    const stop = onAssetsChange(find);
    return () => {
      live = false;
      stop();
    };
  }, [key]);
  return found;
}

export function useAssets(): AssetMeta[] | null {
  const [list, setList] = useState<AssetMeta[] | null>(null);
  useEffect(() => {
    const load = () => listAssets().then(setList);
    load();
    return onAssetsChange(load);
  }, []);
  return list;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
