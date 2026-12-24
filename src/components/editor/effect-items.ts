import type { Block } from "@/lib/schema";
import { makeBlock } from "@/lib/blocks";
import { bookingButton } from "@/lib/booking";
import { EFFECTS, blockedBy, effectIn, withEffect, type Effect, type When } from "@/lib/effects/model";
import { MOTION_PRESETS, canStagger, clipOf, type Motion } from "@/lib/motion/model";
import { build } from "@/lib/motion/player";
import { TEXT_FX, followsScroll, keepsMoving, textFxOf, type TextFxKind } from "@/lib/motion/textfx";
import { findBlock, findParent } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { useFx, useFxReplay } from "@/store/fx";
import { useMotion } from "@/store/motion";

/**
 * Everything the Motion panel offers, in one list: effects (lib/effects), text effects and ready-made
 * animations (lib/motion). Each says what it goes on, so the panel can show what works on text, on a
 * picture and so on, and a dragged one only lands where it works.
 */
export type Item = {
  key: string;
  name: string;
  hint: string;
  when: When;
  /** What it goes on, in words for the person ("a heading or text"). */
  on: string;
  look: { effect: Effect } | { text: TextFxKind } | { motion: Motion };
  fits: (b: Block) => boolean;
  /** Why it can't go on this block where it is now, or null. */
  blocked: (b: Block, root: Block) => string | null;
  /** Something the block still needs before it shows. */
  needs: (b: Block) => string | null;
  isOn: (b: Block) => boolean;
  /** Put it on these blocks and show it once. */
  put: (blocks: Block[]) => void;
  remove: (blocks: Block[]) => void;
};

/** Puts an effect on blocks (or takes it off, with null) and shows it once. */
export function setEffect(blocks: Block[], slot: Effect["slot"], value: { id: string; amount?: number } | null, show = true) {
  const { updateProps } = useEditor.getState();
  useFx.getState().stop();
  for (const b of blocks) updateProps(b.id, { fx: withEffect(b, slot, value) });
  if (value && show) useFx.getState().play(blocks.map((b) => b.id), slot);
}

/** Give blocks this animation and, for one that plays by time, show it once. */
export function applyMotion(ids: string[], motion: Motion) {
  if (!ids.length) return;
  useEditor.getState().setMotion(ids, structuredClone(motion));
  // The person picked it to see it, so it plays even when this computer has animations turned off.
  useMotion.getState().set({ key: null, time: 0, playing: motion.trigger !== "scroll" });
  if (motion.trigger === "scroll") requestAnimationFrame(() => ids.forEach(sweep));
}

/** Runs a scroll animation from start to end once, as if the page scrolled past. */
function sweep(id: string) {
  const b = findBlock(useEditor.getState().page.root, id);
  const clip = b && clipOf(b);
  const el = document.querySelector(`.sb-canvas [data-block-id="${CSS.escape(id)}"]`);
  if (!clip || !el) return;
  for (const { a } of build({ ...clip, delay: 0, stagger: 0 }, [el], 2200)) {
    a.onfinish = () => a.cancel();
    a.play();
  }
}

const isText = (b: Block) => b.type === "heading" || b.type === "text";
const none = () => null;

const textItem = (x: (typeof TEXT_FX)[number]): Item => ({
  key: `text:${x.id}`,
  name: x.name,
  hint: x.hint,
  when: followsScroll(x.id) ? "scroll" : keepsMoving(x.id) ? "always" : "appear",
  on: "a heading or text",
  look: { text: x.id },
  fits: isText,
  blocked: none,
  needs: none,
  isOn: (b) => textFxOf(b)?.kind === x.id,
  put: (blocks) => {
    for (const b of blocks) useEditor.getState().updateProps(b.id, { textFx: x.id, textFxStep: undefined });
    if (blocks[0]) useFxReplay.getState().play(blocks[0].id);
  },
  remove: (blocks) => {
    for (const b of blocks) useEditor.getState().updateProps(b.id, { textFx: undefined, textFxStep: undefined, textFxTrigger: undefined });
  },
});

const effectItem = (e: Effect): Item => ({
  key: `effect:${e.id}`,
  name: e.name,
  hint: e.hint,
  when: e.when,
  on: e.on,
  look: { effect: e },
  fits: e.fits,
  blocked: (b, root) => blockedBy(e, b, root),
  needs: (b) => e.needs?.(b) ?? null,
  isOn: (b) => effectIn(b, e.slot)?.effect.id === e.id,
  put: (blocks) => setEffect(blocks, e.slot, { id: e.id }),
  remove: (blocks) => setEffect(blocks, e.slot, null),
});

const TRIGGER_WHEN: Record<Motion["trigger"], When> = { load: "appear", inView: "appear", scroll: "scroll", hover: "mouse", click: "mouse" };
const TRIGGER_HINT: Record<Motion["trigger"], string> = { load: "When the page opens", inView: "When it scrolls into view", scroll: "Follows the scrollbar", hover: "Under the mouse", click: "On a click" };

/** A ready-made or saved animation. `whole`: it works on one block; else it needs blocks inside to go one by one. */
export const motionItem = (p: { id: string; name: string; motion: Motion }): Item => ({
  key: `motion:${p.id}`,
  name: p.name,
  hint: TRIGGER_HINT[p.motion.trigger],
  when: TRIGGER_WHEN[p.motion.trigger],
  on: p.motion.staggerMs ? "a section, card or list" : "any element",
  look: { motion: p.motion },
  fits: (b) => b.type !== "page" && (!p.motion.staggerMs || canStagger(b)),
  blocked: none,
  needs: none,
  isOn: (b) => !!b.motion && b.motion.preset === p.id,
  put: (blocks) => applyMotion(blocks.map((b) => b.id), p.motion),
  remove: (blocks) => useEditor.getState().setMotion(blocks.map((b) => b.id), undefined),
});

export const ITEMS: Item[] = [...TEXT_FX.map(textItem), ...EFFECTS.map(effectItem), ...MOTION_PRESETS.map(motionItem)];

// ─── What it works on ───

export type Target = "text" | "picture" | "button" | "box" | "section" | "page";
export const TARGETS: { id: Target; label: string; one: string }[] = [
  { id: "text", label: "Text", one: "a heading or text" },
  { id: "picture", label: "Pictures", one: "a picture" },
  { id: "button", label: "Buttons", one: "a button" },
  { id: "box", label: "Cards and more", one: "a card, list, video or other block" },
  { id: "section", label: "Sections", one: "a section" },
  { id: "page", label: "Whole page", one: "the page" },
];

export function targetOf(b: Block): Target {
  if (b.type === "page" || b.type === "section") return b.type;
  if (isText(b)) return "text";
  if (b.type === "image") return "picture";
  return b.type === "button" || b.type === "dropdown" || b.type === "mobileMenu" || b.type === "contactButton" || bookingButton(b) ? "button" : "box";
}

/** One block of each kind, to ask an effect whether it goes on it. */
const SAMPLE: Record<Target, () => Block> = {
  text: () => makeBlock("heading"),
  picture: () => makeBlock("image"),
  button: () => makeBlock("button"),
  // With something inside, so animations that go one by one are offered.
  box: () => makeBlock("card", { children: [makeBlock("text")] }),
  section: () => makeBlock("section", { children: [makeBlock("text")] }),
  page: () => ({ ...makeBlock("stack"), type: "page" }),
};
const lists = new Map<Target, Item[]>();
/** Every effect that works on this kind of element. */
export function itemsFor(t: Target): Item[] {
  let list = lists.get(t);
  if (!list) {
    const sample = SAMPLE[t]();
    lists.set(t, (list = ITEMS.filter((i) => i.fits(sample))));
  }
  return list;
}

/** Where an effect lands when it is given to a block: on that block or the nearest one around it that it works on. */
export function landing(item: Item, root: Block, id: string): { block: Block } | { why: string } {
  if (item.fits(root)) return { block: root };
  let at = id === root.id ? undefined : (findBlock(root, id) ?? undefined);
  while (at && at.id !== root.id && !item.fits(at)) at = findParent(root, at.id)?.parent;
  if (!at || at.id === root.id) return { why: `${item.name} only works on ${item.on}` };
  if (at.locked) return { why: "This element is locked" };
  const why = item.blocked(at, root);
  return why ? { why: why.replace(/\.$/, "") } : { block: at };
}

/** Uses an effect on one block, selects it, and says what it still needs. */
export function dropItem(item: Item, block: Block) {
  const s = useEditor.getState();
  const page = block.id === s.page.root.id;
  s.select(page ? null : block.id);
  item.put([block]);
  useFx.getState().say(page ? `${item.name} is on for this page. Open Preview to see it.` : (item.needs(block) ?? ""));
}
