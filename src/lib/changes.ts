import { blockDef, labelsFor } from "./blocks";
import type { Block } from "./schema";
import { flatten } from "./tree";

/**
 * A short line describing what changed between two versions of a page, for the undo history list.
 * Worked out from the trees themselves, so every edit gets a description without each action naming itself.
 */
const cache = new WeakMap<Block, { before: Block; text: string }>();

/** Give a change its own line in the list (when the trees alone can't say what it was, e.g. a template). */
export function nameChange(before: Block, after: Block, text: string) {
  cache.set(after, { before, text });
}

export function describeChange(before: Block, after: Block): string {
  const hit = cache.get(after);
  if (hit?.before === before) return hit.text;
  const text = describe(before, after);
  cache.set(after, { before, text });
  return text;
}

function describe(before: Block, after: Block): string {
  if (before.children.length && !after.children.length) return "Cleared the canvas";
  const a = new Map(flatten(before).map((b) => [b.id, b]));
  const b = new Map(flatten(after).map((x) => [x.id, x]));
  const labels = labelsFor(after);
  const oldLabels = labelsFor(before);
  const name = (id: string, inBefore = false) => (inBefore ? oldLabels : labels).get(id) ?? blockDef((inBefore ? a : b).get(id)?.type ?? "")?.label ?? "block";
  const several = (verb: string, ids: string[], inBefore = false) => (ids.length === 1 ? `${verb} ${name(ids[0], inBefore)}` : `${verb} ${ids.length} blocks`);

  // Only the outermost added or removed blocks count (a pasted section is one thing, not ten).
  const added = [...b.keys()].filter((id) => !a.has(id));
  const removed = [...a.keys()].filter((id) => !b.has(id));
  const top = (ids: string[], tree: Map<string, Block>) => {
    const set = new Set(ids);
    return ids.filter((id) => ![...tree.values()].some((p) => set.has(p.id) && p.id !== id && p.children.some((c) => c.id === id)));
  };
  const addedTop = top(added, b);
  const removedTop = top(removed, a);
  if (addedTop.length && removedTop.length) return addedTop.length === removedTop.length ? several("Replaced", removedTop, true) : "Rearranged blocks";
  if (addedTop.length) return several("Added", addedTop);
  if (removedTop.length) return several("Deleted", removedTop, true);

  // Blocks whose own fields changed (not just something inside them).
  const kinds = new Map<string, string[]>();
  const note = (kind: string, id: string) => kinds.set(kind, [...(kinds.get(kind) ?? []), id]);
  for (const [id, now] of b) {
    const was = a.get(id);
    if (!was || was === now) continue;
    const order = (x: Block) => x.children.map((c) => c.id).join(",");
    if (order(was) !== order(now)) note("Reordered blocks in", id);
    const same = (k: keyof Block) => JSON.stringify(was[k]) === JSON.stringify(now[k]);
    if (!same("place") || !same("span")) {
      const p = was.place?.desktop, q = now.place?.desktop;
      note(p && q && p.w === q.w && p.h === q.h ? "Moved" : "Resized", id);
    }
    const { style: s1, text: t1, label: l1, rows: r1, frame: f1, motion: m1, crop: c1, bgCrop: g1, ...rest1 } = was.props as Record<string, unknown>;
    const { style: s2, text: t2, label: l2, rows: r2, frame: f2, motion: m2, crop: c2, bgCrop: g2, ...rest2 } = now.props as Record<string, unknown>;
    if (t1 !== t2 || l1 !== l2) note("Edited the text of", id);
    if (JSON.stringify(s1) !== JSON.stringify(s2)) note("Styled", id);
    if (r1 !== r2 || JSON.stringify(f1) !== JSON.stringify(f2)) note("Resized", id);
    if (JSON.stringify(m1) !== JSON.stringify(m2) || !same("motion" as keyof Block)) note("Animated", id);
    if (JSON.stringify([c1, g1]) !== JSON.stringify([c2, g2])) note("Moved the picture in", id);
    if (JSON.stringify(rest1) !== JSON.stringify(rest2)) note("Changed the settings of", id);
    if (!same("hidden" as keyof Block)) note(now.hidden ? "Hid" : "Showed", id);
    if (!same("locked")) note(now.locked ? "Locked" : "Unlocked", id);
    if (!same("actions") || !same("bindings") || !same("visibility")) note("Changed the behaviour of", id);
  }
  // Reordering inside a parent also changes its children, so prefer naming what moved.
  const order = ["Edited the text of", "Moved", "Resized", "Styled", "Moved the picture in", "Animated", "Hid", "Showed", "Locked", "Unlocked", "Changed the behaviour of", "Changed the settings of", "Reordered blocks in"];
  const hits = order.filter((k) => kinds.has(k));
  if (!hits.length) return "Changed the page";
  const first = hits[0];
  const ids = kinds.get(first)!;
  if (first === "Reordered blocks in") return ids[0] === after.id ? "Reordered sections" : `Reordered blocks in ${name(ids[0])}`;
  const line = several(first, ids);
  return hits.length > 1 ? `${line}, and more` : line;
}
