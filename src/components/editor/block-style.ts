"use client";

import type { Block } from "@/lib/schema";
import { linkedStyle } from "@/lib/shared-styles";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { styleOf } from "./Renderer";

/**
 * A block's look and how to change it, for the Style tab and the quick bar.
 * A linked block edits its saved style, so the change reaches every block that uses it.
 */
export function useBlockStyle(b: Block) {
  const updateProps = useEditor((s) => s.updateProps);
  const savedStyles = useProject((p) => p.project.styles);
  const linked = linkedStyle(b, savedStyles);
  const style = (linked ? linked.style : styleOf(b)) as ReturnType<typeof styleOf>;
  const set = (patch: Record<string, unknown>) => {
    const next: Record<string, unknown> = { ...style, ...patch };
    for (const k of Object.keys(next)) if (next[k] === undefined || next[k] === "" || next[k] === false) delete next[k];
    if (linked) useProject.getState().updateStyle(linked.id, { style: next });
    else updateProps(b.id, { style: next, ...(b.props.surface ? { surface: undefined } : {}) });
  };
  return { style, set, linked };
}
