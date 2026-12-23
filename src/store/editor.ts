"use client";

import { create } from "zustand";
import { BlockSchema, PageSchema, type Block, type Breakpoint, type Cell, type Page } from "@/lib/schema";
import { emptyRoot, makeBlock } from "@/lib/blocks";
import { fillCopy, refreshCopies } from "@/lib/components";
import { findSwitch, placeSwitch, type Corner } from "@/lib/looks";
import { moveLinksToMenu } from "@/lib/mobile-menu";
import { renameAnchor } from "@/lib/anchors";
import { forNewPicture } from "@/lib/crop";
import type { SavedBlock } from "@/lib/project";
import { clampCell, colsOf, fitCols, frameFor, freeCell, isCellParent, overlaps, stackOrder, isNarrow, layoutCells, migrateSection, scaleCols, sectionFrame, shiftSection, placeKey, settleSection, type Apart, type Frame } from "@/lib/cells";
import type { Motion } from "@/lib/motion/model";
import type { SiteTheme } from "@/lib/theme";
import { rebaseTheme, themeChanges } from "@/lib/theme-changes";
import { useProject, watchTheme } from "./project";
import { useVersions } from "./versions";
import {
  cloneWithNewIds,
  findBlock,
  findParent,
  flatten,
  insertBlock,
  isAncestor,
  mapBlock,
  moveBlock,
  removeBlock,
} from "@/lib/tree";

/** Where a page is kept in this browser. */
export const pageKey = (id: string) => `sb:page:${id}`;
const STORAGE_KEY = pageKey("home");
const CLIPBOARD_KEY = "sb:clipboard";
const HISTORY_LIMIT = 100;
/** Changes to one Brand kit value closer together than this are one undo step (a colour picker sends many while dragged). */
const SAME_EDIT_MS = 1000;

/** A point in the undo history: the open page, and the site's theme (Brand kit) at that time. */
export type Step = { root: Block; theme: SiteTheme };

/**
 * Live state of a resize handle being dragged; committed once on release.
 * `rows` and `cells`: a section's height and its blocks' rescaled positions.
 * `blocked`: this size isn't allowed (the blocks inside can't fit); shown red and not applied.
 */
export type Resizing = { id: string; span?: number; cell?: Cell; rows?: number; cells?: Map<string, Cell>; frame?: Frame; blocked?: boolean };

export type SaveState = "idle" | "saving" | "saved" | "error";

type EditorState = {
  page: Page;
  selection: string[];
  breakpoint: Breakpoint;
  past: Step[];
  future: Step[];
  saveState: SaveState;
  savedAt: number | null;
  /** Set when stored data could not be read. Shown as a banner, never silently dropped. */
  loadError: string | null;
  loaded: boolean;
  /** Live size while a resize handle is dragged; committed once on release. */
  resizing: Resizing | null;
  preview: boolean;
  /** Viewers and commenters can look but not change the page. */
  readOnly: boolean;

  /**
   * Open a page loaded from elsewhere (the database), with fresh history. `sameSite`: another page of the open
   * project, so Brand kit changes, which reach every page, can still be undone there.
   */
  hydrate: (page: Page, opts: { readOnly: boolean; sameSite?: boolean }) => void;
  /**
   * A collaborator changed the page. Applied without an undo step; `rebase` replays their change on
   * each step of local history, so undo never brings back what they changed.
   */
  applyRemote: (root: Block, rebase: (b: Block) => Block) => void;
  /** The open page's name or address changed (already saved elsewhere). */
  setMeta: (meta: { name: string; route: string }) => void;
  setResizing: (r: Resizing | null) => void;
  /**
   * Set a section's height in rows (and, with `frame`, the page columns its box covers), with its
   * blocks at the given (rescaled) positions. Undoable.
   */
  resizeSection: (id: string, rows: number, cells: Map<string, Cell>, frame?: Frame) => void;
  setPreview: (on: boolean) => void;
  load: () => void;
  setBreakpoint: (bp: Breakpoint) => void;
  select: (id: string | null, additive?: boolean) => void;
  /** Select these blocks (a box drawn on the canvas); `additive` keeps the current selection too. */
  selectMany: (ids: string[], additive?: boolean) => void;
  selectAll: () => void;

  /** `cell` places the block on a section's squares at the current breakpoint. */
  insert: (block: Block, parentId: string, index: number, cell?: Cell, offset?: number) => void;
  /** `layer`: in a section, the block's spot in the Layers list (0 = top, counted without the block). */
  move: (id: string, parentId: string, index: number, cell?: Cell, offset?: number, layer?: number) => void;
  /** Move the selected block up or down its section's layers (which one shows on top where blocks overlap). */
  layerSelected: (to: "up" | "down" | "top" | "bottom") => void;
  setCell: (id: string, bp: Breakpoint, cell: Cell) => void;
  /**
   * Put a block (new, or moved by id) in a section of its own beside other sections, at `cell` in page
   * columns. With `apart.shrink`, that section first gives up the columns (its blocks rescale); if they
   * can't, nothing changes.
   */
  placeApart: (src: Block | string, apart: Apart, cell: Cell) => void;
  /** Forget a block's own tablet or mobile position, so it follows desktop (tablet) or restacks (mobile) again. */
  resetCell: (id: string, bp: "tablet" | "mobile") => void;
  updateProps: (id: string, props: Record<string, unknown>) => void;
  /** Name a section for links (#name); links to it on this page follow. "" = automatic. One undo step. */
  setAnchor: (id: string, name: string) => void;
  /**
   * Move a header's links into a full-screen menu on phones (and tablets): `menu`, one of its blocks, or a new one.
   * Shows the result on a phone. One undo step.
   */
  menuFromHeader: (sectionId: string, opts: { menu?: string; tablet: boolean; routeOf: (pageId: string) => string | undefined }) => void;
  /** Put the page's light/dark switch in a corner, adding one if there is none. */
  placeLookSwitch: (corner: Corner) => void;
  setSpan: (id: string, bp: Breakpoint, span: number) => void;
  replaceSpan: (id: string, span: Block["span"]) => void;
  patch: (id: string, patch: Partial<Pick<Block, "name" | "hidden" | "locked" | "component" | "componentRev" | "variant" | "motion" | "bindings" | "actions" | "visibility">>) => void;
  /** Set or clear the animation of these blocks (locked ones are skipped). One undo step. */
  setMotion: (ids: string[], motion: Motion | undefined) => void;
  /** The definition was just updated from this copy: mark it current and refresh the other copies on the page. */
  syncComponent: (sourceId: string, saved: SavedBlock) => void;
  /** Show another variant in this copy. */
  setVariant: (id: string, saved: SavedBlock, variant: string | undefined) => void;
  /** Definitions changed elsewhere (a collaborator): refresh linked copies, without an undo step. */
  refreshComponents: (components: SavedBlock[]) => void;
  /** Replace the page (restoring a version). Undoable. `withTheme`: as one step with the Brand kit change just before it. */
  restoreRoot: (root: Block, opts?: { withTheme: boolean }) => void;
  removeSelected: () => void;
  /** Remove every block from the current page, as one undoable step. */
  clearCanvas: () => void;
  duplicateSelected: () => void;
  nudgeSelected: (dir: -1 | 1) => void;
  /** Move the selected blocks on squares by (dx, dy) squares together; refused where one would leave its section or hit a block. */
  nudgeBy: (dx: number, dy: number) => void;
  /** Line the selected blocks on squares up with each other (per section), on the edge or centre given. */
  alignSelected: (to: "left" | "center" | "right" | "top" | "middle" | "bottom") => void;
  copySelected: () => void;
  paste: () => void;
  undo: () => void;
  redo: () => void;
  /** Step back (negative) or forward (positive) through the undo history, as one jump. */
  jump: (steps: number) => void;
  dismissLoadError: () => void;
  /** Blank page with fresh history (used by Settings → Reset project). */
  resetPage: () => void;
};

export function blankPage(): Page {
  return { id: "home", name: "Home", route: "/", access: "public", roles: [], root: emptyRoot() };
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let runSave: (() => Promise<void>) | null = null;

/** Save a waiting change now instead of after the autosave delay (leaving the project, closing the tab). */
export async function flushPage(): Promise<void> {
  if (saveTimer !== undefined) {
    clearTimeout(saveTimer);
    void runSave?.();
  }
  await inflight;
}
let inflight: Promise<void> | null = null;

/** Where the page is saved. Default: this browser. The cloud editor swaps in a database saver. */
type PageSaver = { save: (page: Page) => Promise<void>; delay: number };
let saver: PageSaver | null = null;
export function setPageSaver(s: PageSaver | null) {
  saver = s;
}

/** Re-settle the cell layout of these parents (positions written, reading order sorted). */
function settle(root: Block, parentIds: (string | undefined)[]): Block {
  let next = root;
  for (const id of new Set(parentIds)) {
    if (!id) continue;
    const parent = findBlock(next, id);
    if (isCellParent(parent)) next = mapBlock(next, id, settleSection);
  }
  return next;
}

/** Set a block's position at a breakpoint (tablet keeps its own copy; mobile edits are not stored). */
function withCell(b: Block, bp: Breakpoint, cell: Cell): Block {
  const c = clampCell(cell, { col: 1, w: colsOf(bp) });
  const key = placeKey(bp);
  // Mobile positions are on 6 squares, so they never stand in for a missing desktop position.
  if (key === "mobile") return { ...b, place: { ...b.place, mobile: c } };
  return { ...b, place: { ...b.place, [key]: c, ...(key === "desktop" ? {} : { desktop: b.place?.desktop ?? c }) } };
}

/**
 * Put block `id` at spot `pos` of section `sectionId`'s layers, top first (0 = drawn over all the
 * others), and renumber the section's layers.
 */
function withLayer(root: Block, sectionId: string, id: string, pos: number): Block {
  const sec = findBlock(root, sectionId);
  const me = sec?.children.find((c) => c.id === id);
  if (!sec || !me || !isCellParent(sec)) return root;
  const top = stackOrder(sec).reverse().filter((c) => c.id !== id);
  top.splice(Math.max(0, Math.min(top.length, pos)), 0, me);
  const z = new Map(top.map((c, i) => [c.id, top.length - i]));
  return mapBlock(root, sectionId, (s) => ({ ...s, children: s.children.map((c) => (c.place?.z === z.get(c.id) ? c : { ...c, place: { ...c.place, z: z.get(c.id) } })) }));
}

/** Bring a section saved on an older grid onto the 18-square grid before writing a position into it. */
function migrated(root: Block, id: string | undefined): Block {
  const s = id ? findBlock(root, id) : null;
  return s && isCellParent(s) ? mapBlock(root, s.id, migrateSection) : root;
}

/**
 * Pages hold sections. A loose block dropped on the page gets a section of its own;
 * with `cell` (dropped on the squares below the last section) it sits at that spot.
 */
function wrapForPage(b: Block, cell?: Cell): Block {
  if (b.type === "section") return b;
  if (!cell) return makeBlock("section", { children: [{ ...b, place: undefined }] });
  const c = clampCell(cell);
  const section = makeBlock("section");
  return { ...section, props: { ...section.props, rows: Math.max(6, c.row + c.h - 1) }, children: [{ ...b, place: { desktop: c } }] };
}

export const useEditor = create<EditorState>((set, get) => {
  const theme = () => useProject.getState().project.theme;

  /** Apply a tree change as one undoable step, then autosave. */
  const commit = (next: Block, selection?: string[], withTheme = false) => {
    const { page, past, readOnly } = get();
    if (next === page.root || readOnly) return;
    // The step before is the Brand kit's: leaving out the point in between makes the two one step.
    const joined = withTheme && past.at(-1)?.root === page.root && past.at(-1)?.theme !== theme();
    set({
      page: { ...page, root: next },
      past: joined ? past : [...past, { root: page.root, theme: theme() }].slice(-HISTORY_LIMIT),
      future: [],
      ...(selection ? { selection } : {}),
    });
    scheduleSave();
  };

  /** The last Brand kit step, while more changes to the same value still belong to it. */
  let lastEdit: { path: string; at: number; past: Step[] } | null = null;
  watchTheme({
    edited: (before, after) => {
      const { page, past, readOnly } = get();
      const paths = themeChanges(before, after);
      if (readOnly || !paths.length) return;
      const path = paths.length === 1 ? paths[0] : "";
      const at = Date.now();
      // Any other step in between made a new `past`.
      const goesOn = !!path && lastEdit?.path === path && lastEdit.past === past && at - lastEdit.at < SAME_EDIT_MS;
      const next = goesOn ? past : [...past, { root: page.root, theme: before }].slice(-HISTORY_LIMIT);
      lastEdit = { path, at, past: next };
      set({ past: next, future: [] });
    },
    merged: (before, after) => {
      const rebase = (s: Step): Step => ({ ...s, theme: rebaseTheme(s.theme, before, after) });
      set({ past: get().past.map(rebase), future: get().future.map(rebase) });
    },
  });

  /** Go to a point in the history: undo, redo and jumps. */
  const goTo = (to: Step, past: Step[], future: Step[]) => {
    const { page, selection } = get();
    const ids = new Set(flatten(to.root).map((b) => b.id));
    const pageChanged = to.root !== page.root;
    set({ page: pageChanged ? { ...page, root: to.root } : page, past, future, selection: selection.filter((id) => ids.has(id)) });
    if (pageChanged) scheduleSave();
    if (themeChanges(theme(), to.theme).length) useProject.getState().restoreTheme(to.theme);
  };

  const scheduleSave = () => {
    set({ saveState: "saving" });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void runSave?.(), saver?.delay ?? 400);
  };

  runSave = () => (inflight = saveNow());
  const saveNow = async () => {
    saveTimer = undefined;
    const to = saver;
    const page = get().page;
    try {
      if (to) await to.save(page);
      else localStorage.setItem(pageKey(page.id), JSON.stringify(page));
      // Another project was opened meanwhile, or there's a newer change still waiting to be saved.
      if (saver !== to || saveTimer !== undefined || get().page.id !== page.id) return;
      set({ saveState: "saved", savedAt: Date.now() });
      void useVersions.getState().maybeAuto(page.root);
    } catch {
      if (saver === to) set({ saveState: "error" });
    }
  };

  /** Selected blocks that can be edited structurally (not root, not locked, no selected ancestor). */
  const editableSelection = (): string[] => {
    const { page, selection } = get();
    return selection.filter((id) => {
      const b = findBlock(page.root, id);
      if (!b || id === page.root.id || b.locked) return false;
      return !selection.some((other) => other !== id && isAncestor(page.root, other, id));
    });
  };

  return {
    page: blankPage(),
    selection: [],
    breakpoint: "desktop",
    past: [],
    future: [],
    saveState: "idle",
    savedAt: null,
    loadError: null,
    loaded: false,
    resizing: null,
    preview: false,
    readOnly: false,

    hydrate: (page, { readOnly, sameSite }) => {
      const { past, future } = get();
      const here = theme();
      // Only the Brand kit's steps go along, on this page.
      const all = sameSite ? [...past.map((s) => s.theme), here, ...future.map((s) => s.theme)] : [here];
      const kept = all.map((t, i) => ({ t, now: i === (sameSite ? past.length : 0) })).filter(({ t, now }, i) => now || themeChanges(t, all[i < past.length ? i + 1 : i - 1]).length);
      const now = kept.findIndex((k) => k.now);
      const steps = kept.map((k): Step => ({ root: page.root, theme: k.t }));
      set({ page, readOnly, loaded: true, loadError: null, past: steps.slice(0, now), future: steps.slice(now + 1), selection: [], saveState: "saved", savedAt: null });
    },

    applyRemote: (root, rebase) => {
      const { page, past, future, selection } = get();
      const ids = new Set(flatten(root).map((b) => b.id));
      set({
        page: { ...page, root },
        past: past.map((s) => ({ ...s, root: rebase(s.root) })),
        future: future.map((s) => ({ ...s, root: rebase(s.root) })),
        selection: selection.filter((id) => ids.has(id)),
      });
      // Save it here too, in case its author closes their tab before their own save runs.
      if (!get().readOnly) scheduleSave();
    },

    setMeta: ({ name, route }) => {
      const { page } = get();
      if (page.name !== name || page.route !== route) set({ page: { ...page, name, route } });
    },

    setResizing: (resizing) => set({ resizing }),
    setPreview: (preview) => set({ preview, selection: preview ? [] : get().selection }),

    load: () => {
      if (get().loaded) return;
      let raw: string | null = null;
      try {
        raw = localStorage.getItem(STORAGE_KEY);
      } catch {
        set({ loaded: true, loadError: "This browser blocked local storage, so changes won't be kept after a reload." });
        return;
      }
      if (!raw) return set({ loaded: true });
      try {
        const page = PageSchema.parse(JSON.parse(raw));
        set({ page, loaded: true, saveState: "saved" });
      } catch {
        // Keep the unreadable copy so nothing is lost, then start blank.
        try {
          localStorage.setItem(`${STORAGE_KEY}:unreadable:${Date.now()}`, raw);
        } catch {}
        set({
          loaded: true,
          loadError: "The saved page couldn't be read, so a blank page was opened. The old copy is kept in local storage.",
        });
      }
    },

    setBreakpoint: (breakpoint) => set({ breakpoint }),

    select: (id, additive = false) => {
      if (!id) return set({ selection: [] });
      const { selection } = get();
      if (!additive) return set({ selection: [id] });
      set({ selection: selection.includes(id) ? selection.filter((s) => s !== id) : [...selection, id] });
    },

    selectMany: (ids, additive = false) => {
      const base = additive ? get().selection : [];
      set({ selection: [...base, ...ids.filter((id) => !base.includes(id))] });
    },

    selectAll: () => {
      const { page } = get();
      set({ selection: page.root.children.map((c) => c.id) });
    },

    insert: (block, parentId, index, cell, offset) => {
      const { page, breakpoint } = get();
      const toPage = parentId === page.root.id;
      let b = toPage ? wrapForPage(block, breakpoint === "mobile" ? undefined : cell) : block;
      if (toPage && offset && b.type === "section") b = shiftSection(b, offset);
      const start = migrated(page.root, parentId);
      const parent = findBlock(start, parentId);
      if (!isCellParent(parent)) b = toPage ? b : { ...b, place: undefined };
      else if (cell) b = withCell(b, breakpoint, cell);
      const root = settle(insertBlock(start, parentId, index, b), [parentId]);
      commit(root, [toPage && b !== block ? block.id : b.id]);
    },

    move: (id, parentId, index, cell, offset, layer) => {
      const { page, breakpoint } = get();
      const b = findBlock(page.root, id);
      const from = findParent(page.root, id)?.parent.id;
      if (!b || b.locked) return;
      let root = migrated(migrated(page.root, from), parentId);
      const target = findBlock(root, parentId);
      if (parentId === root.id && b.type !== "section") {
        // A loose block moved onto the page: give it its own section there.
        root = insertBlock(removeBlock(root, id), parentId, Math.min(index, root.children.length), wrapForPage(findBlock(root, id) ?? b, breakpoint === "mobile" ? undefined : cell));
      } else {
        root = moveBlock(root, id, parentId, index);
        if (offset && parentId === root.id && b.type === "section") root = mapBlock(root, id, (s) => shiftSection(s, offset));
        if (isCellParent(target)) {
          // A new section starts the block over (packed below); a drop point places it exactly.
          root = mapBlock(root, id, (blk) =>
            cell ? withCell(from === parentId ? blk : { ...blk, place: undefined }, breakpoint, cell) : from === parentId ? blk : { ...blk, place: undefined },
          );
        } else if (b.place) root = mapBlock(root, id, (blk) => ({ ...blk, place: undefined }));
        if (layer !== undefined && isCellParent(target)) root = withLayer(root, parentId, id, layer);
      }
      commit(settle(root, [from, parentId]), [id]);
    },

    resetCell: (id, bp) => {
      const b = findBlock(get().page.root, id);
      if (!b || b.locked || !b.place?.[bp]) return;
      const place = { ...b.place };
      delete place[bp];
      commit(mapBlock(get().page.root, id, (blk) => ({ ...blk, place })), [id]);
    },

    placeApart: (src, apart, cell) => {
      const { page, breakpoint } = get();
      if (breakpoint === "mobile") return;
      let root = page.root;
      let block: Block;
      let from: string | undefined;
      if (typeof src === "string") {
        const b = findBlock(root, src);
        const at = findParent(root, src);
        if (!b || b.locked || !at || b.type === "section") return;
        from = at.parent.id;
        root = removeBlock(migrated(root, from), src);
        block = b;
      } else {
        if (src.type === "section") return;
        block = src;
      }
      const shrink = apart.shrink;
      if (shrink) {
        root = migrated(root, shrink.id);
        const sec = findBlock(root, shrink.id);
        if (!sec || sec.locked || !isCellParent(sec)) return;
        const old = sectionFrame(sec);
        const desk = fitCols(layoutCells(sec, "desktop"), old, shrink.frame, shrink.side);
        if (!desk) return;
        const tab = fitCols(layoutCells(sec, "tablet"), old, shrink.frame, shrink.side);
        root = mapBlock(root, sec.id, (s) => ({
          ...s,
          props: { ...s.props, frame: shrink.frame },
          children: s.children.map((c) => {
            const d = desk.get(c.id);
            const t = c.place?.tablet ? tab?.get(c.id) : undefined;
            return d ? { ...c, place: { ...c.place, desktop: d, ...(t ? { tablet: t } : {}) } } : c;
          }),
        }));
      }
      const c = clampCell(cell, apart.frame);
      const base = makeBlock("section");
      const section: Block = {
        ...base,
        props: { ...base.props, rows: Math.max(apart.rows, c.row + c.h - 1), ...(isNarrow(apart.frame) ? { frame: apart.frame } : {}) },
        children: [{ ...block, place: { desktop: c } }],
      };
      root = insertBlock(root, root.id, Math.min(apart.index, root.children.length), section);
      commit(settle(root, [from, shrink?.id, section.id]), [block.id]);
    },

    setCell: (id, bp, cell) => {
      const first = findParent(get().page.root, id);
      if (!first || !isCellParent(first.parent)) return;
      const root = migrated(get().page.root, first.parent.id);
      const b = findBlock(root, id);
      const at = findParent(root, id);
      if (!b || b.locked || !at) return;
      // Blocks may overlap: the layer order decides which one shows on top.
      commit(settle(mapBlock(root, id, (blk) => withCell(blk, bp, clampCell(cell, frameFor(at.parent, bp)))), [at.parent.id]));
    },

    layerSelected: (to) => {
      const ids = editableSelection();
      if (ids.length !== 1) return;
      const root = get().page.root;
      const at = findParent(root, ids[0]);
      if (!at || !isCellParent(at.parent)) return;
      const top = stackOrder(at.parent).reverse().map((c) => c.id);
      const i = top.indexOf(ids[0]);
      const pos = to === "top" ? 0 : to === "bottom" ? top.length - 1 : to === "up" ? i - 1 : i + 1;
      if (pos < 0 || pos >= top.length || pos === i) return;
      commit(settle(withLayer(root, at.parent.id, ids[0], pos), [at.parent.id]), ids);
    },

    setAnchor: (id, name) => commit(renameAnchor(get().page.root, get().page.route, id, name)),

    menuFromHeader: (sectionId, { menu: menuId, tablet, routeOf }) => {
      const section = findBlock(get().page.root, sectionId);
      if (!section || section.locked) return;
      const menu = section.children.find((c) => c.id === menuId) ?? makeBlock("mobileMenu");
      const next = menu.locked ? null : moveLinksToMenu(section, menu, tablet, routeOf);
      if (!next) return;
      commit(mapBlock(get().page.root, sectionId, () => next), [menu.id]);
      set({ breakpoint: "mobile" });
    },

    placeLookSwitch: (corner) => {
      const { root } = get().page;
      const old = findSwitch(root);
      if (old?.locked) return;
      const block = old ?? makeBlock("lookSwitch");
      const next = placeSwitch(root, block, corner);
      if (next) commit(next, [block.id]);
      else get().insert(block, root.id, corner.startsWith("top") ? 0 : root.children.length);
    },

    updateProps: (id, props) =>
      commit(mapBlock(get().page.root, id, (b) => ({ ...b, props: { ...b.props, ...forNewPicture(b, props) } }))),

    setSpan: (id, bp, span) => {
      const n = Math.max(1, Math.min(12, Math.round(span)));
      const b = findBlock(get().page.root, id);
      if (!b || b.locked) return;
      commit(mapBlock(get().page.root, id, (blk) => ({ ...blk, span: { ...blk.span, [bp]: n } })));
    },

    replaceSpan: (id, span) => commit(mapBlock(get().page.root, id, (b) => ({ ...b, span }))),

    patch: (id, patch) => commit(mapBlock(get().page.root, id, (b) => ({ ...b, ...patch }))),

    setMotion: (ids, motion) => {
      const { page } = get();
      const root = ids.reduce((r, id) => (id === r.id ? r : mapBlock(r, id, (b) => (b.locked ? b : { ...b, motion }))), page.root);
      if (root !== page.root) commit(root);
    },

    syncComponent: (sourceId, saved) => {
      const root = mapBlock(get().page.root, sourceId, (b) => ({ ...b, componentRev: saved.rev }));
      commit(refreshCopies(root, [saved]));
    },

    setVariant: (id, saved, variant) => commit(mapBlock(get().page.root, id, (b) => fillCopy(b, saved, variant))),

    refreshComponents: (components) => {
      const { page, readOnly } = get();
      const root = refreshCopies(page.root, components);
      if (root === page.root) return;
      set({ page: { ...page, root } });
      if (!readOnly) scheduleSave();
    },

    restoreRoot: (next, opts) => commit(next, [], opts?.withTheme),

    resizeSection: (id, rows, cells, frame) => {
      const root = migrated(get().page.root, id);
      const sec = findBlock(root, id);
      if (!sec || sec.locked || !isCellParent(sec) || get().breakpoint === "mobile") return;
      const bp = get().breakpoint;
      // A new width applies on desktop and tablet alike, so the other breakpoint's own positions
      // are rescaled into the new columns too (when they can be; otherwise they are fitted on read).
      const other = bp === "tablet" ? "desktop" : "tablet";
      const otherCells = frame ? scaleCols(layoutCells(sec, other), sectionFrame(sec), frame) : null;
      const next = mapBlock(root, id, (s) => ({
        ...s,
        props: frame ? { ...s.props, rows, frame: isNarrow(frame) ? frame : undefined } : { ...s.props, rows },
        children: s.children.map((c) => {
          const cell = cells.get(c.id);
          let out = cell && !c.locked ? withCell(c, bp, cell) : c;
          const moved = otherCells?.get(c.id);
          if (moved && !c.locked && (other === "desktop" || c.place?.tablet)) out = { ...out, place: { ...out.place, [other]: moved } };
          return out;
        }),
      }));
      commit(settle(next, [id]), [id]);
    },

    removeSelected: () => {
      const ids = editableSelection();
      if (!ids.length) return;
      commit(
        ids.reduce((root, id) => removeBlock(root, id), get().page.root),
        [],
      );
    },

    clearCanvas: () => {
      const root = get().page.root;
      if (!root.children.length) return;
      commit({ ...root, children: [] }, []);
    },

    duplicateSelected: () => {
      const ids = editableSelection();
      if (!ids.length) return;
      let root = get().page.root;
      const fresh: string[] = [];
      for (const id of ids) {
        root = migrated(root, findParent(root, id)?.parent.id);
        const b = findBlock(root, id);
        const at = findParent(root, id);
        if (!b || !at) continue;
        let copy = cloneWithNewIds(b);
        if (isCellParent(at.parent)) {
          // The copy goes right beside the original if there is room, else on the first free spot below.
          const cells = layoutCells(at.parent, "desktop");
          const c = cells.get(id);
          const frame = sectionFrame(at.parent);
          const taken = [...cells.values()];
          const beside = c && c.col + c.w * 2 <= frame.col + frame.w ? { ...c, col: c.col + c.w } : null;
          const spot = beside && !taken.some((t) => overlaps(t, beside)) ? beside : c ? freeCell({ ...c, row: c.row + c.h }, taken, frame) : null;
          copy = spot ? { ...copy, place: { desktop: spot } } : { ...copy, place: undefined };
        }
        fresh.push(copy.id);
        root = settle(insertBlock(root, at.parent.id, at.index + 1, copy), [at.parent.id]);
      }
      commit(root, fresh);
    },

    nudgeBy: (dx, dy) => {
      const { breakpoint: bp } = get();
      const ids = editableSelection();
      let root = get().page.root;
      const moves: { id: string; parent: string; cell: Cell }[] = [];
      for (const id of ids) {
        const at = findParent(root, id);
        if (!at || !isCellParent(at.parent)) continue;
        const cells = layoutCells(at.parent, bp);
        const c = cells.get(id);
        if (!c) continue;
        const f = frameFor(at.parent, bp);
        const next = { ...c, col: c.col + dx, row: c.row + dy };
        if (next.col < f.col || next.col + next.w > f.col + f.w || next.row < 1) return;
        // Moving over another block is fine: the layer order decides which one shows on top.
        moves.push({ id, parent: at.parent.id, cell: next });
      }
      if (!moves.length) return;
      for (const m of moves) root = mapBlock(migrated(root, m.parent), m.id, (blk) => withCell(blk, bp, m.cell));
      commit(settle(root, moves.map((m) => m.parent)), get().selection);
    },

    alignSelected: (to) => {
      const { breakpoint: bp } = get();
      const ids = editableSelection();
      let root = get().page.root;
      const bySection = new Map<string, string[]>();
      for (const id of ids) {
        const at = findParent(root, id);
        if (at && isCellParent(at.parent)) bySection.set(at.parent.id, [...(bySection.get(at.parent.id) ?? []), id]);
      }
      const touched: string[] = [];
      for (const [sid, group] of bySection) {
        if (group.length < 2) continue;
        root = migrated(root, sid);
        const sec = findBlock(root, sid)!;
        const cells = layoutCells(sec, bp);
        const mine = group.map((id) => ({ id, c: cells.get(id)! })).filter((x) => x.c);
        const left = Math.min(...mine.map((x) => x.c.col));
        const right = Math.max(...mine.map((x) => x.c.col + x.c.w));
        const top = Math.min(...mine.map((x) => x.c.row));
        const bottom = Math.max(...mine.map((x) => x.c.row + x.c.h));
        const frame = frameFor(sec, bp);
        // Blocks line up exactly, even over each other (the layer order decides which shows on top).
        for (const { id, c } of mine.sort((a, b) => a.c.row - b.c.row || a.c.col - b.c.col)) {
          const want =
            to === "left" ? { ...c, col: left }
            : to === "right" ? { ...c, col: right - c.w }
            : to === "center" ? { ...c, col: Math.round((left + right - c.w) / 2) }
            : to === "top" ? { ...c, row: top }
            : to === "bottom" ? { ...c, row: bottom - c.h }
            : { ...c, row: Math.round((top + bottom - c.h) / 2) };
          const cell = clampCell(want, frame);
          root = mapBlock(root, id, (blk) => withCell(blk, bp, cell));
        }
        touched.push(sid);
      }
      if (touched.length) commit(settle(root, touched), get().selection);
    },

    nudgeSelected: (dir) => {
      const ids = editableSelection();
      if (ids.length !== 1) return;
      const root = get().page.root;
      const at = findParent(root, ids[0]);
      if (!at) return;
      if (isCellParent(at.parent)) {
        // On squares, up and down move the block one row.
        const bp = get().breakpoint;
        const c = layoutCells(at.parent, bp).get(ids[0]);
        if (!c || (dir === -1 && c.row === 1)) return;
        return get().setCell(ids[0], bp, { ...c, row: c.row + dir });
      }
      const to = at.index + dir;
      if (to < 0 || to >= at.parent.children.length) return;
      // moveBlock counts the index before removal, so moving down needs +2.
      commit(moveBlock(root, ids[0], at.parent.id, dir === 1 ? at.index + 2 : to), ids);
    },

    copySelected: () => {
      const { page } = get();
      const blocks = editableSelection()
        .map((id) => findBlock(page.root, id))
        .filter(Boolean);
      if (!blocks.length) return;
      // localStorage, so blocks can be pasted into another page or tab.
      try {
        localStorage.setItem(CLIPBOARD_KEY, JSON.stringify(blocks));
      } catch {}
    },

    paste: () => {
      let blocks: Block[] = [];
      try {
        const raw = localStorage.getItem(CLIPBOARD_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        blocks = Array.isArray(parsed) ? parsed.map((b) => BlockSchema.parse(b)) : [];
      } catch {
        return;
      }
      if (!blocks.length) return;
      const { page, selection } = get();
      // Paste after the selected block, or at the end of the page.
      const anchor = selection.length ? findParent(page.root, selection[selection.length - 1]) : null;
      let parentId = anchor ? anchor.parent.id : page.root.id;
      let index = anchor ? anchor.index + 1 : page.root.children.length;
      let root = page.root;
      const fresh: string[] = [];
      const pageLevel = parentId === root.id;
      for (const b of blocks) {
        // Pasted blocks are packed below what is already there.
        const copy = { ...cloneWithNewIds(pageLevel ? wrapForPage(b) : b), place: undefined };
        fresh.push(copy.id);
        root = insertBlock(root, parentId, index++, copy);
      }
      commit(settle(root, [parentId]), fresh);
    },

    undo: () => get().jump(-1),
    redo: () => get().jump(1),

    jump: (steps) => {
      const { past, future, page, readOnly } = get();
      if (readOnly || !steps) return;
      // All states in order, with the current one at index past.length.
      const all = [...past, { root: page.root, theme: theme() }, ...future];
      const to = Math.max(0, Math.min(all.length - 1, past.length + steps));
      if (to === past.length) return;
      goTo(all[to], all.slice(0, to), all.slice(to + 1));
    },

    dismissLoadError: () => set({ loadError: null }),

    resetPage: () => {
      if (get().readOnly) return;
      set({ page: { ...get().page, root: emptyRoot() }, selection: [], past: [], future: [] });
      scheduleSave();
    },
  };
});
