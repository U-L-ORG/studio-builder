import type { Block } from "./schema";

/**
 * Sticky navigation: a section set to stick to the top (props.pin) can also get a shadow once the page has scrolled
 * (props.pinShadow) and slide away while scrolling down, coming back on the way up (props.pinHide).
 * A small script sets data-scrolled / data-hidden on the section; this CSS does the rest, in Preview and in the export.
 */
export type StickyFx = { shadow: boolean; hide: boolean };

export function stickyFxOf(b: Block): StickyFx | null {
  if (b.type !== "section" || b.props.pin !== "top") return null;
  const fx = { shadow: b.props.pinShadow === true, hide: b.props.pinHide === true };
  return fx.shadow || fx.hide ? fx : null;
}

/** How far the page scrolls before the shadow shows, and before scrolling down hides the bar. */
export const STICKY_SHADOW_AT = 8;

export const STICKY_CSS = `[data-sticky] {
  transition: box-shadow 200ms ease, transform 260ms cubic-bezier(0.2, 0.7, 0.2, 1) !important;
}
[data-sticky~="shadow"][data-scrolled] {
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.12) !important;
}
[data-sticky~="hide"][data-hidden] {
  transform: translateY(-100%) !important;
}
[data-sticky~="hide"]:focus-within {
  transform: none !important;
}
@media (prefers-reduced-motion: reduce) {
  [data-sticky] {
    transition: none !important;
  }
}`;

/**
 * How much of the top of the screen sticky bars cover once `el` is scrolled to: only bars before it on
 * the page, and not one that slides away on the way down. `top` is how far `el` is below the scroller's
 * top now, `y` how far the page is scrolled. The export has the same logic (export/widgets.ts).
 */
export function stickyRoom(el: Element, bars: Iterable<HTMLElement>, top: number, y: number): number {
  let room = 0;
  for (const bar of bars) {
    if (bar === el || !(bar.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    const h = bar.getBoundingClientRect().height;
    const slidesAway = (bar.dataset.sticky ?? "").includes("hide") && top > 4 && y + top > h;
    if (!slidesAway) room = Math.max(room, h);
  }
  return room;
}

/** The data-sticky value for a section. */
export const stickyAttr = (fx: StickyFx) => [fx.shadow ? "shadow" : "", fx.hide ? "hide" : ""].filter(Boolean).join(" ");

/**
 * Follows scrolling of `scroller` (the window, or Preview's canvas) and marks `el`. Returns a stop function.
 * Shared by the editor; the export's component has the same logic as source text (export/widgets.ts).
 */
export function watchSticky(el: HTMLElement, scroller: HTMLElement | Window): () => void {
  let last = 0;
  let frame = 0;
  const top = () => (scroller instanceof Window ? scroller.scrollY : scroller.scrollTop);
  const update = () => {
    frame = 0;
    const y = top();
    el.toggleAttribute("data-scrolled", y > STICKY_SHADOW_AT);
    if (Math.abs(y - last) > 4) {
      el.toggleAttribute("data-hidden", y > last && y > el.offsetHeight);
      last = y;
    }
  };
  const on = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  scroller.addEventListener("scroll", on, { passive: true });
  update();
  return () => {
    scroller.removeEventListener("scroll", on);
    if (frame) cancelAnimationFrame(frame);
  };
}
