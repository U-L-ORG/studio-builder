"use client";

import { useLayoutEffect, type RefObject } from "react";

/** What gives way in the top bar, in this order (see [data-fit] in editor.css). */
const STEPS = 6;
/** The project's name stays readable at least this far, in pixels. */
const NAME_MIN = 160;

/**
 * Keeps the top bar's buttons from running into each other: while they don't fit, words make way for icons one step
 * at a time. Measured, not guessed from the window's width, because the site link, the people here and the Dev/Prod
 * switch come and go. Sets data-fit to the steps taken, such as "1 2 3".
 */
export function useFit(ref: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    const crowded = () => {
      const start = bar.querySelector<HTMLElement>(".sb-topbar-start");
      const name = bar.querySelector<HTMLElement>(".sb-crumb");
      return bar.scrollWidth > bar.clientWidth || (!!start && start.scrollWidth > start.clientWidth) || (!!name && name.clientWidth < Math.min(name.scrollWidth, NAME_MIN));
    };
    const fit = () => {
      const steps: number[] = [];
      bar.dataset.fit = "";
      while (steps.length < STEPS && crowded()) {
        steps.push(steps.length + 1);
        bar.dataset.fit = steps.join(" ");
      }
    };
    fit();
    const size = new ResizeObserver(fit);
    size.observe(bar);
    const content = new MutationObserver(fit);
    content.observe(bar, { childList: true, characterData: true, subtree: true });
    // The builder's font is wider than the one shown while it loads.
    document.fonts.addEventListener("loadingdone", fit);
    return () => {
      size.disconnect();
      content.disconnect();
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [ref]);
}
