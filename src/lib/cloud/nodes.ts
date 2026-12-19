import type { Block } from "@/lib/schema";

/**
 * The page tree as a flat map: block id → JSON of the block with its children as ids.
 * Live editing shares this map (one key per block), so two people editing different blocks never clash;
 * the same block edited at once keeps one person's version.
 */
export type Nodes = Map<string, string>;
export type Delta = Map<string, string | null>;

type FlatBlock = Omit<Block, "children"> & { children: string[] };

export function toNodes(root: Block): Nodes {
  const out: Nodes = new Map();
  const walk = (b: Block) => {
    const { children, ...rest } = b;
    const flat: FlatBlock = { ...rest, children: children.map((c) => c.id) };
    out.set(b.id, JSON.stringify(flat));
    children.forEach(walk);
  };
  walk(root);
  return out;
}

/** Rebuild the tree. Missing children are skipped; a block reached twice is kept only at its first place. */
export function fromNodes(get: (id: string) => string | undefined, rootId: string, reuse?: Map<string, Block>): Block | null {
  const seen = new Set<string>();
  const build = (id: string): Block | null => {
    if (seen.has(id)) return null;
    const raw = get(id);
    if (!raw) return null;
    seen.add(id);
    let flat: FlatBlock;
    try {
      flat = JSON.parse(raw);
    } catch {
      return null;
    }
    const children = (Array.isArray(flat.children) ? flat.children : []).map(build).filter((c): c is Block => !!c);
    const block = { ...flat, children } as Block;
    // Keep unchanged blocks as the same objects, so React and memoised styles skip them.
    const prev = reuse?.get(id);
    if (prev && sameBlock(prev, block)) return prev;
    return block;
  };
  return build(rootId);
}

function sameBlock(a: Block, b: Block): boolean {
  if (a.children.length !== b.children.length || a.children.some((c, i) => c !== b.children[i])) return false;
  const { children: _a, ...ra } = a;
  const { children: _b, ...rb } = b;
  return JSON.stringify(ra) === JSON.stringify(rb);
}

/** What changed from `before` to `after`: new or changed blocks, and removed ones (null). */
export function diffNodes(before: Nodes, after: Nodes): Delta {
  const d: Delta = new Map();
  for (const [id, v] of after) if (before.get(id) !== v) d.set(id, v);
  for (const id of before.keys()) if (!after.has(id)) d.set(id, null);
  return d;
}

export function indexBlocks(root: Block): Map<string, Block> {
  const m = new Map<string, Block>();
  const walk = (b: Block) => {
    m.set(b.id, b);
    b.children.forEach(walk);
  };
  walk(root);
  return m;
}

/** Replay a collaborator's change on an older copy of the page (used to keep undo history consistent). */
export function applyDelta(root: Block, delta: Delta): Block {
  if (!delta.size) return root;
  const nodes = toNodes(root);
  for (const [id, v] of delta) {
    if (v === null) nodes.delete(id);
    else nodes.set(id, v);
  }
  return fromNodes((id) => nodes.get(id), root.id, indexBlocks(root)) ?? root;
}
