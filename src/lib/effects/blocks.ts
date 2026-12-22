import type { Block } from "../schema";
import { num, str, styleOf } from "../styles";

/**
 * Blocks that move: Moving strip, Scroll story and Before/after. Their look is in css.ts (classes mq, st, ba),
 * because it depends on whether they can move at all; what differs per block goes in CSS variables from here.
 */

const list = (v: unknown): Record<string, unknown>[] => (Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === "object") : []);

export type StripItem = { src: string; text: string };
export type StoryStep = { title: string; text: string; src: string; alt: string };

const SECONDS: Record<string, number> = { slow: 6, normal: 3.6, fast: 1.8 };

export function strip(b: Block) {
  const items: StripItem[] = list(b.props.items).map((x) => ({ src: str(x.src), text: str(x.text) })).filter((x) => x.src || x.text.trim());
  // Few items are repeated, so the strip is full on wide screens.
  const repeat = items.length ? Math.max(1, Math.ceil(8 / items.length)) : 0;
  return {
    items,
    repeat,
    direction: b.props.direction === "right" ? "right" : "left",
    fade: b.props.fade !== false,
    gray: b.props.gray === true,
    vars: {
      "--mq-gap": `${num(b.props.gap, 56)}px`,
      "--mq-h": `${num(b.props.size, 40)}px`,
      "--mq-t": `${Math.round(Math.max(8, items.length * repeat) * (SECONDS[str(b.props.speed)] ?? SECONDS.normal))}s`,
    } as Record<string, string>,
  };
}

export function storyOf(b: Block) {
  const steps: StoryStep[] = list(b.props.items).map((x) => ({ title: str(x.title), text: str(x.text), src: str(x.src), alt: str(x.alt) }));
  return { steps, kind: b.props.kind === "side" ? "side" : "swap", side: b.props.side === "left" ? "left" : "right" };
}

export function compareOf(b: Block) {
  const r = styleOf(b).radius;
  return {
    before: { src: str(b.props.before), alt: str(b.props.beforeAlt), label: str(b.props.beforeLabel) },
    after: { src: str(b.props.after), alt: str(b.props.afterAlt), label: str(b.props.afterLabel) },
    vars: { "--ba-r": typeof r === "number" ? `${r}px` : "var(--site-radius)", "--ba-x": `${Math.max(5, Math.min(95, num(b.props.start, 50)))}%` } as Record<string, string>,
    height: num(b.props.height, 420),
  };
}
