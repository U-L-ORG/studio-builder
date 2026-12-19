"use client";

import { create } from "zustand";
import { BlockSchema, type Block } from "@/lib/schema";
import { newId } from "@/lib/tree";

/**
 * Version history for the page. Named versions are kept until deleted;
 * autosaved ones are taken at most every few minutes while you work, and the oldest are dropped.
 * Stored in this browser, or in the database when signed in.
 */

export type Version = { id: string; at: number; label: string; auto: boolean; root: Block };

/** Versions kept in the database instead of this browser (set by the cloud editor). */
export type VersionBackend = {
  list: () => Promise<Version[]>;
  insert: (v: Omit<Version, "id">) => Promise<Version>;
  remove: (id: string) => Promise<void>;
  rename: (id: string, label: string) => Promise<void>;
};
let backend: VersionBackend | null = null;
/** Resolves once the database list has arrived; false if it couldn't be read. */
let listing: Promise<boolean> | null = null;
export function setVersionBackend(b: VersionBackend | null, pageId = "home") {
  backend = b;
  key = `sb:versions:${pageId}`;
  listing = null;
  useVersions.setState({ versions: [], loaded: false, error: null });
}

/** Each page has its own history. */
let key = "sb:versions:home";
const AUTO_EVERY_MS = 5 * 60 * 1000;
const MAX_AUTO = 20;
const MAX_NAMED = 50;

type VersionState = {
  versions: Version[];
  loaded: boolean;
  error: string | null;
  load: () => void;
  /** Save a named version of this page. */
  save: (label: string, root: Block) => void;
  /** Called after each autosave: snapshots if enough time has passed and the page changed. */
  maybeAuto: (root: Block) => Promise<void>;
  remove: (id: string) => void;
  rename: (id: string, label: string) => void;
};

export const useVersions = create<VersionState>((set, get) => {
  const persist = (versions: Version[]) => {
    let list = versions;
    // If storage is full, drop the oldest autosaves first, then give up with a visible error.
    for (;;) {
      try {
        localStorage.setItem(key, JSON.stringify(list));
        set({ versions: list, error: null });
        return;
      } catch {
        const oldestAuto = [...list].reverse().find((v) => v.auto);
        if (!oldestAuto) {
          set({ versions: list, error: "Browser storage is full, so this version couldn't be kept after a reload." });
          return;
        }
        list = list.filter((v) => v !== oldestAuto);
      }
    }
  };

  const add = async (v: Version) => {
    if (backend) {
      try {
        const saved = await backend.insert({ at: v.at, label: v.label, auto: v.auto, root: v.root });
        const list = [saved, ...get().versions];
        const extra = list.filter((x) => x.auto).slice(MAX_AUTO);
        set({ versions: list.filter((x) => !extra.includes(x)), error: null });
        await Promise.all(extra.map((x) => backend!.remove(x.id).catch(() => {})));
      } catch {
        set({ error: "The version couldn't be saved. Check your connection." });
      }
      return;
    }
    const list = [v, ...get().versions];
    const autos = list.filter((x) => x.auto).slice(0, MAX_AUTO);
    const named = list.filter((x) => !x.auto).slice(0, MAX_NAMED);
    persist(list.filter((x) => autos.includes(x) || named.includes(x)));
  };

  return {
    versions: [],
    loaded: false,
    error: null,

    load: () => {
      if (get().loaded) return;
      if (backend) {
        set({ loaded: true });
        const b = backend;
        listing = b.list().then(
          (versions) => {
            if (backend === b) set({ versions, error: null });
            return true;
          },
          () => {
            if (backend === b) set({ error: "Versions couldn't be loaded." });
            return false;
          },
        );
        return;
      }
      try {
        const raw = localStorage.getItem(key);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        const versions = Array.isArray(parsed)
          ? parsed.flatMap((v) => {
              try {
                return [{ id: String(v.id), at: Number(v.at), label: String(v.label ?? ""), auto: !!v.auto, root: BlockSchema.parse(v.root) }];
              } catch {
                return [];
              }
            })
          : [];
        set({ versions, loaded: true });
      } catch {
        set({ loaded: true, error: "Saved versions couldn't be read." });
      }
    },

    save: (label, root) => void add({ id: newId("v"), at: Date.now(), label: label.trim() || "Saved version", auto: false, root }),

    maybeAuto: async (root) => {
      if (!get().loaded) get().load();
      // Know the latest version before deciding, or every reload would add another autosave.
      const b = backend;
      if (b && (!(await listing) || backend !== b)) return;
      const latest = get().versions[0];
      if (!root.children.length) return;
      if (latest && Date.now() - latest.at < AUTO_EVERY_MS) return;
      if (latest && JSON.stringify(latest.root) === JSON.stringify(root)) return;
      void add({ id: newId("v"), at: Date.now(), label: "", auto: true, root });
    },

    remove: (id) => {
      const versions = get().versions.filter((v) => v.id !== id);
      if (!backend) return persist(versions);
      set({ versions });
      backend.remove(id).catch(() => set({ error: "The version couldn't be deleted." }));
    },
    rename: (id, label) => {
      const versions = get().versions.map((v) => (v.id === id ? { ...v, label, auto: false } : v));
      if (!backend) return persist(versions);
      set({ versions });
      backend.rename(id, label).catch(() => set({ error: "The version couldn't be renamed." }));
    },
  };
});
