"use client";

import { useInsertionEffect } from "react";

/**
 * Loads a site's fonts without holding up the screen. A <link precedence> rendered by React
 * suspends until the stylesheet is there, and each new font then swaps the whole page for
 * app/loading.tsx. Here text shows in a fallback font first (display=swap). Links stay in the
 * head, so a font is asked for once.
 */
export function SiteFonts({ href }: { href: string | null }) {
  useInsertionEffect(() => {
    if (!href || [...document.head.querySelectorAll<HTMLLinkElement>("link[data-site-fonts]")].some((l) => l.href === href)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.siteFonts = "";
    document.head.append(link);
  }, [href]);
  return null;
}
