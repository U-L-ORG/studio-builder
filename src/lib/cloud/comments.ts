"use client";

import { create } from "zustand";
import { addComment, deleteComment, listComments, setResolved, type Comment } from "./data";
import { pingPeers } from "./live";

/** Comments on the open page, pinned to blocks. Collaborators are told to reload when something changes. */
type CommentsState = {
  pageId: string | null;
  projectId: string | null;
  list: Comment[];
  error: string | null;
  /** A block whose comments should be shown (set by clicking a pin on the canvas). */
  focus: { blockId: string; at: number } | null;
  load: (projectId: string, pageId: string) => Promise<void>;
  add: (c: { blockId: string | null; parentId: string | null; body: string }) => Promise<boolean>;
  resolve: (id: string, resolved: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
  focusBlock: (blockId: string) => void;
};

export const useComments = create<CommentsState>((set, get) => {
  const run = async (fn: () => Promise<void>, failure: string) => {
    try {
      await fn();
      pingPeers("comments");
      await get().load(get().projectId!, get().pageId!);
      return true;
    } catch (e) {
      set({ error: `${failure}: ${(e as Error).message}` });
      return false;
    }
  };
  return {
    pageId: null,
    projectId: null,
    list: [],
    error: null,
    focus: null,
    load: async (projectId, pageId) => {
      if (get().pageId !== pageId) set({ list: [], pageId, projectId });
      try {
        const list = await listComments(pageId);
        if (get().pageId === pageId) set({ list, error: null });
      } catch (e) {
        set({ error: `Comments couldn't be loaded: ${(e as Error).message}` });
      }
    },
    add: (c) => run(() => addComment(get().projectId!, get().pageId!, c), "The comment couldn't be posted"),
    resolve: async (id, resolved) => {
      await run(() => setResolved(id, resolved), "The comment couldn't be updated");
    },
    remove: async (id) => {
      await run(() => deleteComment(id), "The comment couldn't be deleted");
    },
    focusBlock: (blockId) => set({ focus: { blockId, at: Date.now() } }),
  };
});
