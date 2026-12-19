import { create } from "zustand";
import { applyOp, type Effect, type Variable } from "@/lib/data/app";
import { useEditor } from "./editor";

/**
 * Site variables while previewing: what buttons have changed so far. Starting values come from the project;
 * this only holds changes, and is cleared each time Preview opens or closes, like a fresh visit.
 */
type VarsState = { changed: Record<string, string>; set: (name: string, value: string) => void; reset: () => void };

export const useVars = create<VarsState>((set) => ({
  changed: {},
  set: (name, value) => set((s) => ({ changed: { ...s.changed, [name]: value } })),
  reset: () => set({ changed: {} }),
}));

let wasPreview = false;
useEditor.subscribe((s) => {
  if (s.preview !== wasPreview) {
    wasPreview = s.preview;
    useVars.getState().reset();
  }
});

export const startValues = (vars: Variable[]) => Object.fromEntries(vars.map((v) => [v.name, v.value]));

/** Runs a button's effects in Preview: messages and variable changes. */
export function runEffects(effects: Effect[] | undefined, vars: Variable[], toast: (text: string) => void) {
  for (const e of effects ?? []) {
    if (e.type === "toast") {
      if (e.text.trim()) toast(e.text);
      continue;
    }
    const st = useVars.getState();
    const current = e.name in st.changed ? st.changed[e.name] : (vars.find((v) => v.name === e.name)?.value ?? "");
    st.set(e.name, applyOp(current, e.op, e.value));
  }
}
