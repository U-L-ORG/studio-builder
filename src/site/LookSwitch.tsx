"use client";

import { useSyncExternalStore, type CSSProperties } from "react";
import { flushSync } from "react-dom";

type Look = "light" | "dark";

export type LookSwitchProps = {
  className?: string;
  style?: CSSProperties;
  /** An icon, a sliding switch, or the words for what a click does. */
  kind: "icon" | "switch" | "words";
  words: { label: string; toDark: string; toLight: string };
  /** The look the site is made in. */
  own: Look;
  /** Stays in this corner of the window while the page scrolls. */
  float?: "left" | "right";
  /** Set where something other than the page keeps the look. */
  look?: Look;
  onLook?: (look: Look) => void;
};

const EVENT = "site-look";

const subscribe = (changed: () => void) => {
  window.addEventListener(EVENT, changed);
  return () => window.removeEventListener(EVENT, changed);
};

/** Changes the whole site's look and remembers it for the next visit. */
function setLook(look: Look) {
  const go = () => {
    document.documentElement.dataset.look = look;
    window.dispatchEvent(new Event(EVENT));
  };
  try {
    localStorage.setItem("site-look", look);
  } catch {
    // Private mode: it lasts until the page is left.
  }
  const page = document as Document & { startViewTransition?: (update: () => void) => unknown };
  if (page.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) page.startViewTransition(() => flushSync(go));
  else go();
}

const Moon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" data-to="dark">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
  </svg>
);
const Sun = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" data-to="light">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

/** Switches the site between its light and dark look. What it shows follows data-look, so it is right from the first paint. */
export default function LookSwitch({ className, style, kind, words, own, float, look, onLook }: LookSwitchProps) {
  const page = useSyncExternalStore<Look>(subscribe, () => (document.documentElement.dataset.look === "dark" ? "dark" : document.documentElement.dataset.look === "light" ? "light" : own), () => own);
  const now = look ?? page;
  const flip = () => (onLook ?? setLook)(now === "dark" ? "light" : "dark");
  const state = kind === "words" ? {} : ({ role: "switch", "aria-checked": now === "dark", "aria-label": words.label } as const);
  return (
    <button type="button" className={className} style={style} data-look-switch={kind} data-float={float} onClick={flip} {...state}>
      {kind === "switch" ? (
        <span data-track="">
          <span data-knob="">
            <Moon />
            <Sun />
          </span>
        </span>
      ) : (
        <>
          <Moon />
          <Sun />
        </>
      )}
      {kind === "words" ? (
        <>
          <span data-to="dark">{words.toDark}</span>
          <span data-to="light">{words.toLight}</span>
        </>
      ) : null}
    </button>
  );
}
