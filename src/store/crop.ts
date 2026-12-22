"use client";

import { create } from "zustand";
import type { Block } from "@/lib/schema";
import { cropPatch, placeOf, tidyCrop, type Crop } from "@/lib/crop";
import { boundColumn } from "@/lib/data/app";
import { findBlock } from "@/lib/tree";
import { useEditor } from "./editor";

/** Moving a picture inside its block on the canvas (see lib/crop). */
type CropState = {
  /** The block whose picture is being moved. */
  id: string | null;
  /** Its place while it is dragged or zoomed; saved as one step when let go. */
  live: Crop | null;
  /** What the canvas knows about it: whether there is somewhere to drag it, and whether it is drawn larger than its file. */
  room: boolean;
  soft: boolean;
  start: (id: string) => void;
  show: (live: Crop) => void;
  save: (crop?: Crop) => void;
  /** Back to where it was before it was moved; on tablet and mobile, back to following desktop. */
  reset: () => void;
  stop: () => void;
};

/** This block has a picture that can be moved. */
export function canCrop(b: Block): boolean {
  if (b.locked || useEditor.getState().readOnly) return false;
  if (b.type === "section") return !!(b.props.style as { bgImage?: unknown } | undefined)?.bgImage;
  return b.type === "image" && (!!b.props.src || !!boundColumn(b, "src"));
}

const current = (id: string | null) => (id ? findBlock(useEditor.getState().page.root, id) : null);

export const useCrop = create<CropState>((set, get) => ({
  id: null,
  live: null,
  room: true,
  soft: false,
  start: (id) => {
    useEditor.getState().select(id);
    set({ id, live: null, room: true, soft: false });
  },
  show: (live) => set({ live }),
  save: (crop = get().live ?? undefined) => {
    const b = current(get().id);
    const { breakpoint, updateProps } = useEditor.getState();
    if (b && crop && JSON.stringify(tidyCrop(crop)) !== JSON.stringify(placeOf(b, breakpoint))) updateProps(b.id, cropPatch(b, breakpoint, crop));
    set({ live: null });
  },
  reset: () => {
    const b = current(get().id);
    set({ live: null });
    if (b) useEditor.getState().updateProps(b.id, cropPatch(b, useEditor.getState().breakpoint, null));
  },
  stop: () => {
    if (get().live) get().save();
    set({ id: null });
  },
}));

// Selecting something else, Preview or another page ends it.
useEditor.subscribe((s) => {
  const { id } = useCrop.getState();
  if (id && (s.preview || s.selection.length !== 1 || s.selection[0] !== id || !findBlock(s.page.root, id))) useCrop.setState({ id: null, live: null });
});
