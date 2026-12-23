"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import type { Slot } from "@/lib/effects/model";
import { useEditor } from "./editor";

/** Showing effects while building. Not part of the page. */

const KEY = "sb:play-motion";

type FxState = {
  /** The effect being shown once on the canvas; `n` restarts it. */
  demo: { ids: string[]; slot: Slot; n: number } | null;
  play: (ids: string[], slot: Slot) => void;
  stop: () => void;
  /** A line for the person in the Motion panel, about what was selected when it was said. */
  note: { text: string; about: string } | null;
  say: (text: string) => void;
  /** On a computer with animations turned off: play them in Preview all the same. Remembered in this browser. */
  anyway: boolean;
  setAnyway: (on: boolean) => void;
};

export const useFx = create<FxState>((set) => ({
  demo: null,
  play: (ids, slot) => set((s) => ({ demo: { ids, slot, n: (s.demo?.n ?? 0) + 1 } })),
  stop: () => set({ demo: null }),
  note: null,
  say: (text) => set({ note: text ? { text, about: useEditor.getState().selection.join() } : null }),
  anyway: typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1",
  setAnyway: (anyway) => {
    if (anyway) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
    set({ anyway });
  },
}));

/** The Play button of the Text effect settings: which block replays on the canvas, and a count to restart it. */
export const useFxReplay = create<{ id: string | null; n: number; play: (id: string) => void; stop: () => void }>((set) => ({
  id: null,
  n: 0,
  play: (id) => set((s) => ({ id, n: s.n + 1 })),
  stop: () => set({ id: null }),
}));

/** This computer asks for reduced motion (Windows: Animation effects off; Mac: Reduce motion on). */
export function useReducedMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** Where to turn animations back on. */
export const TURN_ON = "Windows: Settings › Accessibility › Visual effects › Animation effects. Mac: System Settings › Accessibility › Motion.";
