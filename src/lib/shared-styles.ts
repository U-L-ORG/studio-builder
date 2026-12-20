import type { SavedStyle } from "./project";
import type { Block } from "./schema";

/**
 * Blocks linked to a saved style (props.styleRef) take its look in place of their own.
 * Applied to the tree before it is drawn or exported, so changing the style restyles every linked block on every page.
 * Unchanged branches keep their identity. A link to a style that was deleted falls back to the block's own look.
 */
export function resolveStyles(root: Block, styles: readonly SavedStyle[]): Block {
  if (!styles.length) return root;
  const byId = new Map(styles.map((s) => [s.id, s]));
  const walk = (b: Block): Block => {
    const kids = b.children.map(walk);
    const ref = typeof b.props.styleRef === "string" ? byId.get(b.props.styleRef) : undefined;
    const kidsChanged = kids.some((k, i) => k !== b.children[i]);
    if (!ref && !kidsChanged) return b;
    return { ...b, children: kidsChanged ? kids : b.children, props: ref ? { ...b.props, style: structuredClone(ref.style) } : b.props };
  };
  return walk(root);
}

/** The saved style a block is linked to, if it still exists. */
export function linkedStyle(b: Block, styles: readonly SavedStyle[]): SavedStyle | undefined {
  return typeof b.props.styleRef === "string" ? styles.find((s) => s.id === b.props.styleRef) : undefined;
}
