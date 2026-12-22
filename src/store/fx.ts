"use client";

import { useEffect, useState } from "react";
import { create } from "zustand";
import type { Slot } from "@/lib/effects/model";

/** Showing effects while building. Not part of the page. */

const KEY = "sb:play-motion";

type FxState = {
  /** The effect being shown once on the canvas; `n` restarts it. */
  demo: { ids: string[]; slot: Slot; n: number } | null;
  play: (ids: string[], slot: Slot) => void;
  stop: () => void;
  /** On a computer with animations turned off: play them in Preview all the same. Remembered in this browser. */
  anyway: boolean;
  setAnyway: (on: boolean) => void;
};

export const useFx = create<FxState>((set) => ({
  demo: null,
  play: (ids, slot) => set((s) => ({ demo: { ids, slot, n: (s.demo?.n ?? 0) + 1 } })),
  stop: () => set({ demo: null }),
  anyway: typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1",
  setAnyway: (anyway) => {
    if (anyway) localStorage.setItem(KEY, "1");
    else localStorage.removeItem(KEY);
    set({ anyway });
  },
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
