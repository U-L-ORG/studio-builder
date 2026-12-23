"use client";

import { create } from "zustand";
import { useProject } from "@/store/project";
import { usePages } from "@/store/pages";

type ExportState = {
  exporting: boolean;
  /** What the last export said, shown until dismissed. */
  note: { text: string; warnings: string[]; error?: boolean } | null;
  runExport: () => Promise<void>;
  dismiss: () => void;
};

/** Downloads the site as a Next.js project. Started from the More menu or the commands, its message shows under the top bar. */
export const useExport = create<ExportState>((set, get) => ({
  exporting: false,
  note: null,
  dismiss: () => set({ note: null }),
  runExport: async () => {
    if (get().exporting) return;
    set({ exporting: true, note: null });
    try {
      // Loaded on demand: the compiler isn't needed until someone exports.
      const { exportSite } = await import("@/lib/export/download");
      const { pages, warnings: unread } = await usePages.getState().loadAll();
      const { fileName, warnings: left } = await exportSite(pages, useProject.getState().project);
      set({
        note: {
          text: `Downloaded ${fileName}. Keep it: Import project on the projects page brings this project back for editing. To run the site yourself, unzip it, then run npm install and npm run dev.`,
          warnings: [...unread, ...left],
        },
      });
    } catch (e) {
      set({ note: { text: `Export failed: ${(e as Error).message}`, warnings: [], error: true } });
    } finally {
      set({ exporting: false });
    }
  },
}));
