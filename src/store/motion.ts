"use client";

import { create } from "zustand";
import type { MotionProp } from "@/lib/motion/model";

/** The timeline's playhead and what is picked on it. Not part of the page. */

type MotionState = {
  /** Milliseconds. At 0 and stopped, the canvas shows blocks as designed. */
  time: number;
  playing: boolean;
  loop: boolean;
  speed: number;
  key: { block: string; prop: MotionProp; index: number } | null;
  set: (p: Partial<Pick<MotionState, "time" | "playing" | "loop" | "speed" | "key">>) => void;
};

export const useMotion = create<MotionState>((set) => ({ time: 0, playing: false, loop: false, speed: 1, key: null, set: (p) => set(p) }));
