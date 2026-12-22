"use client";

import { create } from "zustand";

/** What the editor window shows: Site, App or Motion workspace, the open side panel, the command palette. */

export type Mode = "site" | "app" | "motion";
export type Panel = "add" | "pages" | "layers" | "assets" | "theme" | "data" | "motion" | "history" | "comments" | "cms" | "settings" | "check";

type UiState = {
  mode: Mode;
  panel: Panel;
  palette: boolean;
  /** The dialog with ready-made sections. */
  sectionBrowser: boolean;
  /** Canvas zoom the person chose; null fits the page to the window. */
  zoom: number | null;
  setPanel: (p: Panel) => void;
  setMode: (m: Mode) => void;
  setPalette: (open: boolean) => void;
  setSectionBrowser: (open: boolean) => void;
  setZoom: (zoom: number | null) => void;
  /** Detail pages: the address part to show in the canvas, per page id (set by following a link in Preview). Unset shows the first row. */
  rowParam: Record<string, string>;
  /** Sections whose squares the person hid with the squares button (editor only, not saved). Shown by default. */
  hiddenSquares: Record<string, true>;
  toggleSquares: (sectionId: string) => void;
  setRowParam: (pageId: string, value: string | null) => void;
  /** Panels the person hid with their button: the right panel and the keyframe editor. Remembered in this browser. */
  hiddenPanels: { inspector: boolean; timeline: boolean };
  hidePanel: (panel: "inspector" | "timeline", hidden: boolean) => void;
};

export const useUi = create<UiState>((set) => ({
  mode: "site",
  panel: "add",
  palette: false,
  sectionBrowser: false,
  zoom: null,
  setPanel: (panel) => set(panel === "data" ? { panel, mode: "app" } : panel === "motion" ? { panel, mode: "motion" } : { panel }),
  setMode: (mode) => set({ mode, panel: mode === "app" ? "data" : mode === "motion" ? "motion" : "add" }),
  setPalette: (palette) => set({ palette }),
  setSectionBrowser: (sectionBrowser) => set({ sectionBrowser }),
  setZoom: (zoom) => set({ zoom }),
  hiddenSquares: {},
  toggleSquares: (id) =>
    set((s) => {
      const hiddenSquares = { ...s.hiddenSquares };
      if (hiddenSquares[id]) delete hiddenSquares[id];
      else hiddenSquares[id] = true;
      return { hiddenSquares };
    }),
  hiddenPanels: { inspector: false, timeline: false },
  hidePanel: (panel, hidden) => {
    localStorage.setItem(`sb:${panel}`, hidden ? "hidden" : "shown");
    set((s) => ({ hiddenPanels: { ...s.hiddenPanels, [panel]: hidden } }));
  },
  rowParam: {},
  setRowParam: (pageId, value) =>
    set((s) => {
      const rowParam = { ...s.rowParam };
      if (value === null) delete rowParam[pageId];
      else rowParam[pageId] = value;
      return { rowParam };
    }),
}));
