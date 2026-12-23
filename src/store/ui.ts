"use client";

import { create } from "zustand";

/** What the editor window shows: Site, App or Motion workspace, the open side panel, the command palette. */

export type Mode = "site" | "app" | "motion";
export type Panel = "add" | "pages" | "layers" | "assets" | "theme" | "data" | "motion" | "history" | "comments" | "cms" | "settings" | "announcement" | "chat" | "check";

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
  /** The canvas shows the site's other look (dark for a light site), while visitors can switch. Not saved. */
  otherLook: boolean;
  setOtherLook: (on: boolean) => void;
  /** Whether the panel beside the rail is folded away. Opening any panel brings it back. */
  drawerClosed: boolean;
  closeDrawer: () => void;
  /** Detail pages: the address part to show in the canvas, per page id (set by following a link in Preview). Unset shows the first row. */
  rowParam: Record<string, string>;
  /** Sections whose squares the person hid with the squares button (editor only, not saved). Shown by default. */
  hiddenSquares: Record<string, true>;
  toggleSquares: (sectionId: string) => void;
  setRowParam: (pageId: string, value: string | null) => void;
  /** Panels opened and closed with their button: all settings (closed until asked for) and the keyframe editor. Remembered in this browser. */
  hiddenPanels: { inspector: boolean; timeline: boolean };
  hidePanel: (panel: "inspector" | "timeline", hidden: boolean) => void;
};

/** "all-settings", not the old "inspector": that one was stored as open for everybody. */
export const PANEL_KEYS = { inspector: "sb:all-settings", timeline: "sb:timeline" };

export const useUi = create<UiState>((set) => ({
  mode: "site",
  panel: "add",
  palette: false,
  sectionBrowser: false,
  zoom: null,
  otherLook: false,
  setOtherLook: (otherLook) => set({ otherLook }),
  drawerClosed: false,
  // Motion and Data bring their workspace (the keyframe editor, the database switch). Layers and Comments
  // are useful beside either, so they keep it; the others go back to designing.
  setPanel: (panel) =>
    set((s) => ({ panel, drawerClosed: false, mode: panel === "data" ? "app" : panel === "motion" ? "motion" : panel === "layers" || panel === "comments" ? s.mode : "site" })),
  setMode: (mode) => set({ mode, drawerClosed: false, panel: mode === "app" ? "data" : mode === "motion" ? "motion" : "add" }),
  closeDrawer: () => set({ drawerClosed: true }),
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
  hiddenPanels: { inspector: true, timeline: false },
  hidePanel: (panel, hidden) => {
    localStorage.setItem(PANEL_KEYS[panel], hidden ? "hidden" : "shown");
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
