import type { Block } from "../schema";
import { flatten } from "../tree";
import { clipOf } from "./model";
import type { Stage } from "./player";

/** Find every animated block in a drawn page (editor canvas or Preview). Hidden blocks aren't drawn, so they drop out. */
export function stagesIn(scope: ParentNode, root: Block): Stage[] {
  return flatten(root).flatMap((b) => {
    const clip = clipOf(b);
    const el = clip && scope.querySelector(`[data-block-id="${CSS.escape(b.id)}"]`);
    if (!clip || !el) return [];
    const group = el.matches("[data-group]") ? el : el.querySelector("[data-group]");
    const kids = clip.stagger && group ? [...group.children].filter((c) => c.matches("[data-block-id], article")) : [];
    return [{ el, clip, targets: kids.length ? kids : [el] }];
  });
}
