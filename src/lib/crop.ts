import type { Block, Breakpoint } from "./schema";

/**
 * Where a picture sits in its block, and how far it is zoomed in: set by dragging it on the canvas.
 * Kept per screen size in props.crop (an image) or props.bgCrop (a section's background picture). Tablet and
 * mobile follow desktop until they get their own. Without one, "Crop focus" decides (the middle, for a section).
 *
 * x and y are percentages in the way CSS positions pictures: 0 lines up the left (top) edges of picture and
 * block, 100 the right (bottom) ones, 50 the middles. So the picture never leaves a gap it didn't have, and
 * the same part stays in view when the block changes size.
 */
export type Crop = { x: number; y: number; zoom: number };
export const MAX_ZOOM = 5;

type Size = { w: number; h: number };

const FOCUS: Record<string, [number, number]> = { center: [50, 50], top: [50, 0], bottom: [50, 100], left: [0, 50], right: [100, 50] };
const BPS: Breakpoint[] = ["desktop", "tablet", "mobile"];

export const cropKey = (b: Block) => (b.type === "section" ? "bgCrop" : "crop");
const clamp = (v: unknown, lo: number, hi: number, or: number) => (typeof v === "number" && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
const round = (v: number) => Math.round(v * 100) / 100;

export const tidyCrop = (c: Partial<Crop>): Crop => ({ x: round(clamp(c.x, 0, 100, 50)), y: round(clamp(c.y, 0, 100, 50)), zoom: round(clamp(c.zoom, 1, MAX_ZOOM, 1)) });

function saved(b: Block): Partial<Record<Breakpoint, Partial<Crop>>> {
  const v = b.props[cropKey(b)];
  return v && typeof v === "object" ? (v as Partial<Record<Breakpoint, Partial<Crop>>>) : {};
}

/** This screen size has a place of its own. */
export const hasOwnCrop = (b: Block, bp: Breakpoint) => !!saved(b)[bp];

/** The place set by hand, or null when none was. */
export function cropAt(b: Block, bp: Breakpoint): Crop | null {
  const s = saved(b);
  const c = s[bp] ?? s.desktop;
  return c ? tidyCrop(c) : null;
}

/** Where the picture is now, set by hand or not. */
export function placeOf(b: Block, bp: Breakpoint): Crop {
  const own = cropAt(b, bp);
  if (own) return own;
  const [x, y] = (b.type === "image" && FOCUS[String(b.props.focus)]) || FOCUS.center;
  return { x, y, zoom: 1 };
}

/** Some screen size zooms in, so the picture needs a box of its own to be cut off by. */
export const zoomsIn = (b: Block) => BPS.some((bp) => (cropAt(b, bp)?.zoom ?? 1) > 1);

/** The prop with this screen size's place replaced; null removes it. */
export function cropPatch(b: Block, bp: Breakpoint, crop: Crop | null): Record<string, unknown> {
  const next = { ...saved(b) };
  if (crop) next[bp] = tidyCrop(crop);
  else delete next[bp];
  return { [cropKey(b)]: Object.keys(next).length ? next : undefined };
}

/** The block as it looks with this place, before it is saved. */
export const withCrop = (b: Block, bp: Breakpoint, crop: Crop): Block => ({ ...b, props: { ...b.props, ...cropPatch(b, bp, crop) } });

/** A changed picture starts over: the old one's place says nothing about the new one. */
export function forNewPicture(b: Block, props: Record<string, unknown>): Record<string, unknown> {
  const key = cropKey(b);
  if (!b.props[key] || key in props) return props;
  const picture = (p: Record<string, unknown>) => (b.type === "section" ? (p.style as { bgImage?: unknown } | undefined)?.bgImage : p.src);
  if (!((b.type === "section" ? "style" : "src") in props) || picture(props) === picture(b.props)) return props;
  return { ...props, [key]: undefined };
}

/** How large the whole picture is drawn: filling the box (`cover`) or fitting inside it, then zoomed. */
export function drawnSize(box: Size, picture: Size, cover: boolean, zoom: number): Size {
  const [a, b] = [box.w / picture.w, box.h / picture.h];
  const k = (cover ? Math.max(a, b) : Math.min(a, b)) * zoom;
  return { w: picture.w * k, h: picture.h * k };
}

/** The place after dragging the picture by (dx, dy). `snap`: how close to the middle counts as the middle. */
export function dragged(from: Crop, dx: number, dy: number, box: Size, drawn: Size, snap = 0): Crop {
  const axis = (at: number, d: number, room: number) => {
    // As large as the box: there is nowhere to go.
    if (Math.abs(room) < 1) return at;
    const next = Math.max(0, Math.min(100, at + (d / room) * 100));
    return Math.abs(((next - 50) / 100) * room) <= snap ? 50 : next;
  };
  return { ...from, x: axis(from.x, dx, box.w - drawn.w), y: axis(from.y, dy, box.h - drawn.h) };
}
