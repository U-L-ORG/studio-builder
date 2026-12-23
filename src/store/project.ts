"use client";

import type { Announcement } from "@/lib/announcement";
import type { Chat } from "@/lib/chat";
import type { ConsentSettings } from "@/lib/consent";
import { createContext, useContext } from "react";
import { create } from "zustand";
import { DEFAULT_PROJECT, parseProject, slugify, type CmsCollection, type CmsField, type CmsItem, type Project, type ProjectSettings, type SavedBlock, type SavedStyle } from "@/lib/project";
import type { Block } from "@/lib/schema";
import type { Connection, DataEnv, TableDef } from "@/lib/data/types";
import type { SiteTheme, Swatch, ThemeColorKey } from "@/lib/theme";
import type { Motion } from "@/lib/motion/model";
import { cloneWithNewIds, newId } from "@/lib/tree";
import type { Variable } from "@/lib/data/app";

const KEY = "sb:project";

type ProjectState = {
  project: Project;
  loaded: boolean;
  saveError: boolean;
  /** Shown once when the saved project settings couldn't be read. */
  loadError: string | null;
  dismissLoadError: () => void;
  load: () => void;
  updateSettings: (patch: Partial<ProjectSettings>) => void;
  updateTheme: (patch: Partial<Omit<SiteTheme, "colors" | "swatches">>) => void;
  /** Swap in a whole theme (a starter template's), keeping the saved swatches. */
  replaceTheme: (theme: SiteTheme) => void;
  /** Named colours a template's pages use, next to the project's own. */
  addSwatches: (list: Swatch[]) => void;
  /** Undo and redo: put back an earlier (or later) theme. */
  restoreTheme: (theme: SiteTheme) => void;
  setThemeColor: (key: ThemeColorKey, value: string) => void;
  /** Every theme colour at once (a brand kit palette). */
  setThemeColors: (colors: Record<ThemeColorKey, string>) => void;
  addSwatch: (value: string) => void;
  updateSwatch: (id: string, patch: Partial<Swatch>) => void;
  removeSwatch: (id: string) => void;
  /** `make`: its fields and first items, instead of the usual starting fields. */
  addCollection: (name: string, make?: Pick<CmsCollection, "fields" | "items">) => string;
  updateCollection: (id: string, patch: Partial<Pick<CmsCollection, "name" | "slug">>) => void;
  removeCollection: (id: string) => void;
  addField: (collectionId: string, field: Omit<CmsField, "id">) => void;
  updateField: (collectionId: string, fieldId: string, patch: Partial<Omit<CmsField, "id">>) => void;
  removeField: (collectionId: string, fieldId: string) => void;
  addItem: (collectionId: string, data?: Record<string, unknown>) => string;
  updateItem: (collectionId: string, itemId: string, patch: Partial<Pick<CmsItem, "status" | "slug">> & { data?: Record<string, unknown> }) => void;
  removeItem: (collectionId: string, itemId: string) => void;
  /** Saved blocks: "presets" are starting points; "components" are reusable blocks whose copies stay linked. */
  saveBlock: (kind: "presets" | "components", name: string, block: Block) => string;
  renameSaved: (kind: "presets" | "components", id: string, name: string) => void;
  /** Make this copy's content the definition of its variant. Returns the new definition. */
  updateComponent: (id: string, copy: Block) => SavedBlock | null;
  /** Add a variant with this copy's content. Returns the definition and the variant's id. */
  addVariant: (id: string, name: string, copy: Block) => { saved: SavedBlock; variant: string } | null;
  removeVariant: (id: string, variant: string) => void;
  saveMotion: (name: string, motion: Motion) => void;
  removeMotion: (id: string) => void;
  /** Save a look as a named style for blocks of this type. Returns its id. */
  addStyle: (name: string, type: string, style: Record<string, unknown>) => string;
  updateStyle: (id: string, patch: Partial<Pick<SavedStyle, "name" | "style">>) => void;
  removeStyle: (id: string) => void;
  setConnection: (env: DataEnv, c: Connection | null) => void;
  setEnv: (env: DataEnv) => void;
  putTables: (tables: TableDef[]) => void;
  removeTable: (name: string) => void;
  removeSaved: (kind: "presets" | "components", id: string) => void;
  /** Site variables and their starting values. */
  setVariables: (variables: Variable[]) => void;
  /** Cookie banner settings. */
  setConsent: (patch: Partial<ConsentSettings>) => void;
  /** The bar above every page. */
  setAnnouncement: (patch: Partial<Announcement>) => void;
  /** The chat bubble on every page. */
  setChat: (patch: Partial<Chat>) => void;
  reset: () => void;
  /** Open a project loaded from the database. */
  hydrate: (project: Project, opts: { readOnly: boolean }) => void;
  /**
   * Take the name from where the project is saved: it can be renamed on the projects page while it's open here.
   * A name typed here meanwhile stays.
   */
  syncName: (read: () => Promise<string | null>) => Promise<void>;
  /** A collaborator changed the project; applied without saving again. */
  applyRemote: (project: Project) => void;
  readOnly: boolean;
};

/**
 * Where the project is saved. Default: this browser. `name` is only given when it was changed here, so an editor
 * left open never puts an old name back. Resolves to the saved name.
 */
type ProjectSaver = { save: (project: Project, name?: string) => Promise<string | void>; delay: number };
let saver: ProjectSaver | null = null;
export function setProjectSaver(s: ProjectSaver | null) {
  saver = s;
  newName = undefined;
}

/** A name typed here that isn't saved yet. */
let newName: string | undefined;
/** Counts renames made here, to ignore a saved name read before one. */
let renames = 0;

/**
 * Told about theme changes, so the editor's undo history has them. `edited`: changed here, a step to undo.
 * `merged`: from a collaborator, or colours that pages need; undo must never take these away.
 */
type ThemeWatcher = { edited: (before: SiteTheme, after: SiteTheme) => void; merged: (before: SiteTheme, after: SiteTheme) => void };
let watcher: ThemeWatcher | null = null;
export function watchTheme(w: ThemeWatcher) {
  watcher = w;
}

let timer: ReturnType<typeof setTimeout> | undefined;
let runSave: (() => Promise<void>) | null = null;
let running = 0;

/** Save a waiting change now instead of after the autosave delay. */
export function flushProject() {
  if (timer === undefined) return;
  clearTimeout(timer);
  void runSave?.();
}
/** True while a change is waiting to be saved or on its way. */
export const projectSaving = () => timer !== undefined || running > 0;

/** The project's own colours stay (pages may use them); a template's take the place of ones with the same id. */
const joinSwatches = (own: Swatch[], added: Swatch[]) => [...own.filter((s) => !added.some((a) => a.id === s.id)), ...added];

export const useProject = create<ProjectState>((set, get) => {
  const save = () => {
    clearTimeout(timer);
    timer = setTimeout(() => void runSave?.(), saver?.delay ?? 300);
  };
  runSave = async () => {
    timer = undefined;
    const to = saver;
    const name = newName;
    running++;
    try {
      if (to) {
        await get().syncName(async () => (await to.save(get().project, name)) ?? null);
        if (saver === to && newName === name) newName = undefined;
      } else localStorage.setItem(KEY, JSON.stringify(get().project));
      if (saver === to) set({ saveError: false });
    } catch {
      if (saver === to) set({ saveError: true });
    } finally {
      running--;
    }
  };
  const put = (fn: (p: Project) => Project, theme: keyof ThemeWatcher | "restored" = "edited") => {
    if (get().readOnly) return;
    const before = get().project.theme;
    set({ project: fn(get().project) });
    const after = get().project.theme;
    if (after !== before && theme !== "restored") watcher?.[theme](before, after);
    save();
  };
  const putComponent = (next: SavedBlock) => put((p) => ({ ...p, components: p.components.map((s) => (s.id === next.id ? next : s)) }));
  /** A copy's content without what belongs to the copy. Fresh, short ids, as copies derive theirs from them. */
  const asDefinition = (copy: Block): Block => ({ ...cloneWithNewIds(structuredClone(copy)), place: undefined, name: undefined, variant: undefined, componentRev: undefined });
  const mapCol = (id: string, fn: (c: CmsCollection) => CmsCollection) =>
    put((p) => ({ ...p, collections: p.collections.map((c) => (c.id === id ? fn(c) : c)) }));

  return {
    project: DEFAULT_PROJECT,
    loaded: false,
    saveError: false,
    loadError: null,
    readOnly: false,

    hydrate: (project, { readOnly }) => set({ project, readOnly, loaded: true, saveError: false }),
    applyRemote: (project) => {
      const before = get().project.theme;
      set({ project });
      if (project.theme !== before) watcher?.merged(before, project.theme);
    },
    syncName: async (read) => {
      const [at, from] = [renames, saver];
      const name = await read();
      const { project } = get();
      if (!name || at !== renames || from !== saver || name === project.settings.name) return;
      set({ project: { ...project, settings: { ...project.settings, name } } });
    },

    load: () => {
      if (get().loaded) return;
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(KEY);
      } catch {
        // The editor store already says local storage is blocked.
        return set({ loaded: true });
      }
      try {
        set({ project: raw ? parseProject(JSON.parse(raw)) : DEFAULT_PROJECT, loaded: true });
      } catch {
        // Keep the unreadable copy before the next save writes defaults over it.
        try {
          localStorage.setItem(`${KEY}:unreadable:${Date.now()}`, raw!);
        } catch {}
        set({
          loaded: true,
          loadError: "The project's theme, CMS and settings couldn't be read, so defaults were used. The old copy is kept in local storage.",
        });
      }
    },

    dismissLoadError: () => set({ loadError: null }),

    updateSettings: (patch) => {
      const renamed = patch.name !== undefined && patch.name !== get().project.settings.name && !get().readOnly;
      if (renamed) {
        newName = patch.name;
        renames++;
      }
      put((p) => ({ ...p, settings: { ...p.settings, ...patch } }));
      // Other tabs and the projects page read the saved name, so it doesn't wait for autosave.
      if (renamed) flushProject();
    },
    updateTheme: (patch) => put((p) => ({ ...p, theme: { ...p.theme, ...patch } })),
    addSwatches: (list) => put((p) => ({ ...p, theme: { ...p.theme, swatches: joinSwatches(p.theme.swatches, list) } }), "merged"),
    restoreTheme: (theme) => put((p) => ({ ...p, theme }), "restored"),
    replaceTheme: (theme) => {
      // The template's pages need these, also after its look is undone.
      get().addSwatches(theme.swatches);
      put((p) => ({
        ...p,
        // A logo and brand name already set stay: they belong to the client, not the template.
        theme: { ...p.theme, ...theme, autoText: theme.autoText, otherColors: theme.otherColors, colors: { ...theme.colors }, swatches: p.theme.swatches, brandName: p.theme.brandName || theme.brandName, logo: p.theme.logo || theme.logo, logoDark: p.theme.logoDark || theme.logoDark },
      }));
    },
    // A new background keeps the text readable by itself; picking the text colour by hand turns that off.
    setThemeColor: (key, value) =>
      put((p) => ({
        ...p,
        theme: { ...p.theme, colors: { ...p.theme.colors, [key]: value }, ...(key === "background" ? { autoText: true } : key === "text" ? { autoText: undefined } : {}) },
      })),
    setThemeColors: (colors) => put((p) => ({ ...p, theme: { ...p.theme, autoText: undefined, otherColors: undefined, colors: { ...colors } } })),
    addSwatch: (value) =>
      put((p) => ({
        ...p,
        theme: { ...p.theme, swatches: [...p.theme.swatches, { id: newId("sw").slice(3, 13), name: `Colour ${p.theme.swatches.length + 1}`, value }] },
      })),
    updateSwatch: (id, patch) =>
      put((p) => ({ ...p, theme: { ...p.theme, swatches: p.theme.swatches.map((s) => (s.id === id ? { ...s, ...patch } : s)) } })),
    removeSwatch: (id) => put((p) => ({ ...p, theme: { ...p.theme, swatches: p.theme.swatches.filter((s) => s.id !== id) } })),

    addCollection: (name, make) => {
      const id = newId("col");
      const taken = new Set(get().project.collections.map((c) => c.slug));
      let slug = slugify(name);
      for (let i = 2; taken.has(slug); i++) slug = `${slugify(name)}-${i}`;
      const fields: CmsField[] = [
        { id: newId("f"), name: "Title", type: "text" },
        { id: newId("f"), name: "Summary", type: "textarea" },
        { id: newId("f"), name: "Image", type: "image" },
      ];
      put((p) => ({ ...p, collections: [...p.collections, { id, name, slug, fields, items: [], ...make }] }));
      return id;
    },
    updateCollection: (id, patch) => mapCol(id, (c) => ({ ...c, ...patch })),
    removeCollection: (id) => put((p) => ({ ...p, collections: p.collections.filter((c) => c.id !== id) })),
    addField: (cid, field) => mapCol(cid, (c) => ({ ...c, fields: [...c.fields, { ...field, id: newId("f") }] })),
    updateField: (cid, fid, patch) => mapCol(cid, (c) => ({ ...c, fields: c.fields.map((f) => (f.id === fid ? { ...f, ...patch } : f)) })),
    removeField: (cid, fid) =>
      mapCol(cid, (c) => ({
        ...c,
        fields: c.fields.filter((f) => f.id !== fid),
        items: c.items.map((it) => {
          const data = { ...it.data };
          delete data[fid];
          return { ...it, data };
        }),
      })),
    addItem: (cid, data = {}) => {
      const id = newId("it");
      mapCol(cid, (c) => ({ ...c, items: [...c.items, { id, status: "draft", data, updatedAt: Date.now() }] }));
      return id;
    },
    updateItem: (cid, iid, patch) =>
      mapCol(cid, (c) => ({
        ...c,
        items: c.items.map((it) =>
          it.id === iid
            ? { ...it, status: patch.status ?? it.status, slug: patch.slug === undefined ? it.slug : patch.slug || undefined, data: patch.data ? { ...it.data, ...patch.data } : it.data, updatedAt: Date.now() }
            : it,
        ),
      })),
    removeItem: (cid, iid) => mapCol(cid, (c) => ({ ...c, items: c.items.filter((it) => it.id !== iid) })),

    saveBlock: (kind, name, block) => {
      const id = newId(kind === "presets" ? "pre" : "cmp");
      // Stored without its position: each copy is placed where it is dropped.
      const clean: Block = { ...structuredClone(block), place: undefined, component: kind === "components" ? id : undefined };
      put((p) => ({ ...p, [kind]: [...p[kind], { id, name, block: clean, createdAt: Date.now(), rev: 1, variants: [] }] }));
      return id;
    },
    renameSaved: (kind, id, name) => put((p) => ({ ...p, [kind]: p[kind].map((s) => (s.id === id ? { ...s, name } : s)) })),
    updateComponent: (id, copy) => {
      const cur = get().project.components.find((s) => s.id === id);
      if (!cur || get().readOnly) return null;
      const block = asDefinition(copy);
      const isVariant = cur.variants.some((v) => v.id === copy.variant);
      const next: SavedBlock = {
        ...cur,
        rev: cur.rev + 1,
        ...(isVariant ? { variants: cur.variants.map((v) => (v.id === copy.variant ? { ...v, block } : v)) } : { block }),
      };
      putComponent(next);
      return next;
    },
    addVariant: (id, name, copy) => {
      const cur = get().project.components.find((s) => s.id === id);
      if (!cur || get().readOnly) return null;
      const variant = newId("var");
      const next: SavedBlock = { ...cur, variants: [...cur.variants, { id: variant, name, block: asDefinition(copy) }] };
      putComponent(next);
      return { saved: next, variant };
    },
    removeVariant: (id, variant) => {
      const cur = get().project.components.find((s) => s.id === id);
      // A new revision, so copies showing it fall back to the default.
      if (cur) putComponent({ ...cur, rev: cur.rev + 1, variants: cur.variants.filter((v) => v.id !== variant) });
    },

    saveMotion: (name, motion) => {
      const id = newId("mot");
      put((p) => ({ ...p, motions: [...p.motions, { id, name, motion: { ...motion, preset: id } }] }));
    },
    removeMotion: (id) => put((p) => ({ ...p, motions: p.motions.filter((m) => m.id !== id) })),

    addStyle: (name, type, style) => {
      const id = newId("sty");
      put((p) => ({ ...p, styles: [...p.styles, { id, name: name.trim() || "Style", type, style: structuredClone(style) }] }));
      return id;
    },
    updateStyle: (id, patch) => put((p) => ({ ...p, styles: p.styles.map((s) => (s.id === id ? { ...s, ...patch } : s)) })),
    removeStyle: (id) => put((p) => ({ ...p, styles: p.styles.filter((s) => s.id !== id) })),

    setConnection: (env, c) => put((p) => ({ ...p, data: { ...p.data, [env]: c } })),
    setEnv: (env) => put((p) => ({ ...p, data: { ...p.data, env } })),
    putTables: (tables) =>
      put((p) => {
        const names = new Set(tables.map((t) => t.name));
        const all = [...p.data.tables.filter((t) => !names.has(t.name)), ...tables].sort((a, b) => a.name.localeCompare(b.name));
        return { ...p, data: { ...p.data, tables: all } };
      }),
    removeTable: (name) => put((p) => ({ ...p, data: { ...p.data, tables: p.data.tables.filter((t) => t.name !== name) } })),
    removeSaved: (kind, id) => put((p) => ({ ...p, [kind]: p[kind].filter((s) => s.id !== id) })),
    setVariables: (variables) => put((p) => ({ ...p, variables })),
    setConsent: (patch) => put((p) => ({ ...p, consent: { ...p.consent, ...patch } })),
    setAnnouncement: (patch) => put((p) => ({ ...p, announcement: { ...p.announcement, ...patch } })),
    setChat: (patch) => put((p) => ({ ...p, chat: { ...p.chat, ...patch } })),

    reset: () => {
      if (get().readOnly) return;
      // The name says which project this is, so it stays.
      set({ project: { ...DEFAULT_PROJECT, settings: { ...DEFAULT_PROJECT.settings, name: get().project.settings.name } } });
      save();
    },
  };
});

/** Draw blocks of another project than the open one, e.g. thumbnails on the projects page. */
export const SiteScope = createContext<Project | null>(null);

/** The project the blocks being drawn belong to: the nearest SiteScope, else the open project. */
export function useSite<T>(pick: (p: Project) => T): T {
  const scope = useContext(SiteScope);
  const open = useProject((s) => pick(scope ?? s.project));
  return open;
}
