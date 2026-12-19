"use client";

import { create } from "zustand";
import { listMembers, type Member } from "./data";

/** People in the open project (for sharing, comment authors and @mentions). */
type MembersState = { projectId: string | null; list: Member[]; error: string | null; load: (projectId: string) => Promise<void> };

export const useMembers = create<MembersState>((set, get) => ({
  projectId: null,
  list: [],
  error: null,
  load: async (projectId) => {
    if (get().projectId !== projectId) set({ projectId, list: [] });
    try {
      set({ list: await listMembers(projectId), error: null });
    } catch (e) {
      set({ error: `People couldn't be loaded: ${(e as Error).message}` });
    }
  },
}));
