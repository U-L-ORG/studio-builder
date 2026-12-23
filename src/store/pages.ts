"use client";

import { create } from "zustand";
import { emptyRoot } from "@/lib/blocks";
import { refreshCopies } from "@/lib/components";
import { sectionAnchors, type Anchor } from "@/lib/anchors";
import { cleanRoute, copyRoot, freeRoute, pageName, routeProblem, sortPages, type PageBackend, type PageMeta } from "@/lib/pages";
import { PageSchema, type Block, type Page } from "@/lib/schema";
import { newId } from "@/lib/tree";
import { blankPage, flushPage, pageKey, useEditor } from "./editor";
import { useProject } from "./project";
import { setVersionBackend } from "./versions";

/** The project's pages and which one is open. The open page's blocks live in the editor store. */

const LIST_KEY = "sb:pages";

const local: PageBackend = {
  list: async () => {
    try {
      const raw = JSON.parse(localStorage.getItem(LIST_KEY) ?? "[]");
      const rest = Array.isArray(raw) ? raw.filter((p) => p && typeof p.id === "string" && typeof p.route === "string" && p.id !== "home") : [];
      return [{ id: "home", name: "Home", route: "/" }, ...rest.map((p) => ({ id: p.id, name: String(p.name ?? ""), route: p.route }))];
    } catch {
      return [{ id: "home", name: "Home", route: "/" }];
    }
  },
  load: async (id) => {
    const meta = (await local.list()).find((p) => p.id === id);
    if (!meta) throw new Error("That page no longer exists.");
    const raw = localStorage.getItem(pageKey(id));
    if (!raw) return { page: { ...blankPage(), ...meta }, warning: null };
    try {
      return { page: { ...PageSchema.parse(JSON.parse(raw)), ...meta }, warning: null };
    } catch {
      localStorage.setItem(`${pageKey(id)}:unreadable:${Date.now()}`, raw);
      return { page: { ...blankPage(), ...meta }, warning: "This page couldn't be read, so it opened blank. The old copy is kept in local storage." };
    }
  },
  create: async (p) => {
    const page: Page = { ...p, id: newId("pg") };
    localStorage.setItem(pageKey(page.id), JSON.stringify(page));
    const list = await local.list();
    localStorage.setItem(LIST_KEY, JSON.stringify([...list, { id: page.id, name: page.name, route: page.route }]));
    return page;
  },
  update: async (id, patch) => {
    const list = await local.list();
    localStorage.setItem(LIST_KEY, JSON.stringify(list.map((p) => (p.id === id ? { ...p, ...patch } : p))));
  },
  remove: async (id) => {
    const list = await local.list();
    localStorage.setItem(LIST_KEY, JSON.stringify(list.filter((p) => p.id !== id)));
    localStorage.removeItem(pageKey(id));
    localStorage.removeItem(`sb:versions:${id}`);
  },
};

type Hooks = {
  /** The page just opened in the editor: point history, comments and live editing at it. */
  opened: (page: Page) => void;
  /** The list changed here. */
  changed: () => void;
};
const localHooks: Hooks = { opened: (p) => setVersionBackend(null, p.id), changed: () => {} };
let backend = local;
let hooks = localHooks;

/** When the other pages' sections were last read, so opening several link fields reads them once. */
let sectionsReadAt = 0;
const SECTIONS_FRESH_MS = 15_000;

export function setPageBackend(b: PageBackend | null, h?: Hooks) {
  backend = b ?? local;
  hooks = h ?? localHooks;
  sectionsReadAt = 0;
  usePages.setState({ list: [], sections: {}, error: null, busy: false });
}

type PagesState = {
  list: PageMeta[];
  error: string | null;
  busy: boolean;
  /** Sections of the pages that aren't open, by page id, for link fields. The open page's come from the editor. */
  sections: Record<string, Anchor[]>;
  loadSections: () => Promise<void>;
  /** Read the list again (first load, or a collaborator changed it). */
  refresh: () => Promise<void>;
  open: (id: string) => Promise<boolean>;
  /** `route`: the address to use instead of one made from the name (taken a number is added). */
  add: (name: string, root?: Block, route?: string) => Promise<boolean>;
  duplicate: (id: string) => Promise<boolean>;
  update: (id: string, name: string, route: string) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  /** Every page with its blocks, saved and with reusable blocks up to date (for export). */
  loadAll: () => Promise<{ pages: Page[]; warnings: string[] }>;
  clearError: () => void;
};

const currentId = () => useEditor.getState().page.id;

/** Save the open page, or stop if it can't be saved: leaving it would lose the change. */
async function settle() {
  await flushPage();
  if (useEditor.getState().saveState === "error") throw new Error("This page has a change that couldn't be saved, so it stayed open. Check your connection and try again");
}

export const usePages = create<PagesState>((set, get) => {
  const run = async (fn: () => Promise<void>): Promise<boolean> => {
    if (get().busy) return false;
    set({ busy: true, error: null });
    try {
      await fn();
      return true;
    } catch (e) {
      const m = (e as Error).message;
      set({ error: /duplicate key|23505/.test(m) ? "Another page already uses that address." : m });
      return false;
    } finally {
      set({ busy: false });
    }
  };
  const list = async () => set({ list: sortPages(await backend.list()) });
  const show = async (id: string) => {
    await settle();
    const { page, warning } = await backend.load(id);
    sectionsReadAt = 0;
    // Anything typed while it loaded.
    await settle();
    const ed = useEditor.getState();
    ed.hydrate({ ...page, root: refreshCopies(page.root, useProject.getState().project.components) }, { readOnly: ed.readOnly, sameSite: true });
    if (warning) useEditor.setState({ loadError: warning });
    hooks.opened(page);
  };
  const addPage = async (name: string, route: string, root: Block) => {
    const made = await backend.create({ name, route, access: "public", roles: [], root });
    await list();
    hooks.changed();
    await show(made.id);
  };

  return {
    list: [],
    error: null,
    busy: false,
    sections: {},
    clearError: () => set({ error: null }),

    loadSections: async () => {
      if (Date.now() - sectionsReadAt < SECTIONS_FRESH_MS) return;
      const at = (sectionsReadAt = Date.now());
      const from = backend;
      const { components } = useProject.getState().project;
      const others = get().list.filter((p) => p.id !== currentId());
      const read = await Promise.all(
        others.map(async (p) => {
          try {
            const { page } = await from.load(p.id);
            return [[p.id, [...sectionAnchors(refreshCopies(page.root, components)).values()]] as [string, Anchor[]]];
          } catch {
            // The link field then offers the page without its sections.
            return [];
          }
        }),
      );
      // Another project or page was opened meanwhile: the next link field reads again.
      if (at === sectionsReadAt && from === backend) set({ sections: Object.fromEntries(read.flat()) });
    },

    refresh: async () => {
      try {
        await list();
      } catch {
        return set({ error: "The page list couldn't be loaded. Check your connection." });
      }
      const open = get().list.find((p) => p.id === currentId());
      const home = get().list[0];
      if (open) useEditor.getState().setMeta(open);
      else if (home) {
        // Deleted by someone else while it was open here.
        const name = pageName(useEditor.getState().page);
        useEditor.setState({ saveState: "saved" });
        if (await get().open(home.id)) set({ error: `“${name}” was deleted, so Home was opened.` });
      }
    },

    open: async (id) => (id === currentId() ? true : run(() => show(id))),
    add: (name, root, route) =>
      run(() => {
        const n = name.trim() || "New page";
        return addPage(n, freeRoute(cleanRoute(route ?? n), get().list), root ?? emptyRoot());
      }),
    duplicate: (id) =>
      run(async () => {
        await settle();
        const { page } = await backend.load(id);
        const n = `${pageName(page)} copy`;
        await addPage(n, freeRoute(cleanRoute(n), get().list), copyRoot(page.root));
      }),
    update: (id, name, route) =>
      run(async () => {
        const meta = get().list.find((p) => p.id === id);
        if (!meta) return;
        const r = meta.route === "/" ? "/" : cleanRoute(route);
        const problem = meta.route === "/" ? null : routeProblem(r, get().list, id);
        if (problem) throw new Error(problem);
        const patch = { name: name.trim() || pageName(meta), route: r };
        if (id === currentId()) await settle();
        await backend.update(id, patch);
        if (id === currentId()) useEditor.getState().setMeta(patch);
        await list();
        hooks.changed();
      }),
    remove: (id) =>
      run(async () => {
        const meta = get().list.find((p) => p.id === id);
        if (!meta || meta.route === "/") return;
        if (id === currentId()) await show(get().list[0].id);
        await backend.remove(id);
        await list();
        hooks.changed();
      }),

    loadAll: async () => {
      await settle();
      const metas = sortPages(await backend.list());
      const loaded = await Promise.all(metas.map((m) => backend.load(m.id)));
      const { components } = useProject.getState().project;
      return {
        pages: loaded.map(({ page }) => ({ ...page, root: refreshCopies(page.root, components) })),
        warnings: loaded.filter((l) => l.warning).map((l) => `“${pageName(l.page)}” couldn't be read, so it was exported blank.`),
      };
    },
  };
});
