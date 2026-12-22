import type { Block, Breakpoint } from "./schema";

/** Pure helpers over the block tree. They never mutate: each returns a new tree. */

let counter = 0;
export function newId(prefix = "b"): string {
  counter = (counter + 1) % 1e6;
  return `${prefix}_${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function findBlock(root: Block, id: string): Block | null {
  if (root.id === id) return root;
  for (const c of root.children) {
    const hit = findBlock(c, id);
    if (hit) return hit;
  }
  return null;
}

/** Parent of `id` and the index of `id` among its children. */
export function findParent(root: Block, id: string): { parent: Block; index: number } | null {
  const index = root.children.findIndex((c) => c.id === id);
  if (index >= 0) return { parent: root, index };
  for (const c of root.children) {
    const hit = findParent(c, id);
    if (hit) return hit;
  }
  return null;
}

/** Ids from root down to `id`, inclusive. */
export function pathTo(root: Block, id: string): string[] {
  if (root.id === id) return [root.id];
  for (const c of root.children) {
    const p = pathTo(c, id);
    if (p.length) return [root.id, ...p];
  }
  return [];
}

export function isAncestor(root: Block, ancestorId: string, id: string): boolean {
  return pathTo(root, id).slice(0, -1).includes(ancestorId);
}

export function mapBlock(root: Block, id: string, fn: (b: Block) => Block): Block {
  if (root.id === id) return fn(root);
  let changed = false;
  const children = root.children.map((c) => {
    const next = mapBlock(c, id, fn);
    if (next !== c) changed = true;
    return next;
  });
  return changed ? { ...root, children } : root;
}

export function removeBlock(root: Block, id: string): Block {
  if (!root.children.some((c) => c.id === id) && !findBlock(root, id)) return root;
  return {
    ...root,
    children: root.children.filter((c) => c.id !== id).map((c) => removeBlock(c, id)),
  };
}

export function insertBlock(root: Block, parentId: string, index: number, block: Block): Block {
  return mapBlock(root, parentId, (p) => {
    const children = p.children.slice();
    children.splice(Math.max(0, Math.min(index, children.length)), 0, block);
    return { ...p, children };
  });
}

/** Move `id` into `parentId` at `index` (index counted before the move). */
export function moveBlock(root: Block, id: string, parentId: string, index: number): Block {
  if (id === parentId || isAncestor(root, id, parentId)) return root;
  const block = findBlock(root, id);
  const from = findParent(root, id);
  if (!block || !from) return root;
  let target = index;
  if (from.parent.id === parentId && from.index < index) target -= 1;
  return insertBlock(removeBlock(root, id), parentId, target, block);
}

/** Deep copy with fresh ids, for duplicate and paste. */
export function cloneWithNewIds(block: Block): Block {
  return { ...block, id: newId(block.type.slice(0, 3)), children: block.children.map(cloneWithNewIds) };
}

/** Depth-first list of every block, root first. */
export function flatten(root: Block): Block[] {
  return [root, ...root.children.flatMap(flatten)];
}

/**
 * Column span the block gets at a breakpoint. Tablet falls back to desktop,
 * mobile falls back to full width, so a fresh block stacks on phones.
 */
export function spanAt(block: Block, bp: Breakpoint): number {
  if (bp === "desktop") return block.span.desktop;
  if (bp === "tablet") return block.span.tablet ?? block.span.desktop;
  return block.span.mobile ?? 12;
}

/** True when the block isn't shown on this device ("Show on" in the Layout tab). */
export const hiddenAt = (block: Block, bp: Breakpoint): boolean => !!block.visibility?.hiddenOn?.includes(bp);

/**
 * Display names for every block: its own name if set, else "<Type> <n>",
 * numbered per type in page order (Section 1, Section 2, Heading 1, …).
 */
export function autoLabels(root: Block, labelOf: (type: string) => string): Map<string, string> {
  const counts = new Map<string, number>();
  const out = new Map<string, string>();
  const walk = (b: Block) => {
    for (const c of b.children) {
      const n = (counts.get(c.type) ?? 0) + 1;
      counts.set(c.type, n);
      out.set(c.id, c.name || `${labelOf(c.type)} ${n}`);
      walk(c);
    }
  };
  walk(root);
  return out;
}
