import type { SavedBlock } from "./project";
import type { Block } from "./schema";

/**
 * Linked copies of reusable blocks. The project holds the definition with a revision number; each copy
 * remembers the revision it was made from. Copies that are behind are refreshed when their page opens
 * and when it is exported, so one update reaches every page without rewriting them all.
 */

export const definitionOf = (saved: SavedBlock, variant?: string): Block => saved.variants.find((v) => v.id === variant)?.block ?? saved.block;

/**
 * The definition's content in place of a copy, which keeps its id, position, name, name in links and category.
 * Child ids are derived, so everyone who refreshes the same copy at once gets the same blocks.
 */
export function fillCopy(copy: Block, saved: SavedBlock, variant = copy.variant): Block {
  const derive = (b: Block): Block => ({ ...b, id: `${copy.id}.${b.id}`, children: b.children.map(derive) });
  const def = definitionOf(saved, variant);
  const { anchor: _a, category: _c, ...props } = def.props;
  return {
    ...def,
    id: copy.id,
    props: { ...props, ...(copy.props.anchor === undefined ? {} : { anchor: copy.props.anchor }), ...(copy.props.category === undefined ? {} : { category: copy.props.category }) },
    children: def.children.map(derive),
    place: copy.place,
    span: copy.span,
    name: copy.name,
    locked: copy.locked,
    hidden: copy.hidden,
    component: saved.id,
    variant: saved.variants.some((v) => v.id === variant) ? variant : undefined,
    componentRev: saved.rev,
  };
}

/** Bring copies that are behind up to date. Returns the same tree when nothing changed. */
export function refreshCopies(root: Block, components: SavedBlock[]): Block {
  if (!components.length) return root;
  const byId = new Map(components.map((c) => [c.id, c]));
  // `inside` stops a block that contains a copy of itself from growing on every refresh.
  const walk = (b: Block, inside: ReadonlySet<string>): Block => {
    const saved = b.component && !inside.has(b.component) ? byId.get(b.component) : undefined;
    if (saved && (b.componentRev ?? 1) < saved.rev) return fillCopy(b, saved);
    if (!b.children.length) return b;
    const within = b.component ? new Set([...inside, b.component]) : inside;
    const children = b.children.map((c) => walk(c, within));
    return children.every((c, i) => c === b.children[i]) ? b : { ...b, children };
  };
  return walk(root, new Set());
}
