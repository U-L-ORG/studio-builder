"use client";

import { useEffect, useState, type CSSProperties } from "react";

export type MapWords = { note: string; show: string; open: string };

type Props = {
  className?: string;
  style?: CSSProperties;
  src: string;
  title: string;
  /** The place on Google Maps, for visitors who don't load the map here. */
  link: string;
  /** Shown while the map waits. */
  address: string;
  words: MapWords;
  /** "consent": loads once the visitor allows it in the cookie banner, or presses the button. "click": only the button. */
  wait: "no" | "consent" | "click";
  /** The cookie banner's version: older choices don't count. */
  version: number;
};

function allowed(version: number): boolean {
  try {
    const c = JSON.parse(localStorage.getItem("site-consent") || "null");
    return !!c && c.v === version && c.external === true;
  } catch {
    return false;
  }
}

/** A Google map. Nothing is asked from Google until it may load. */
export default function MapEmbed({ className, style, src, title, link, address, words, wait, version }: Props) {
  const [agreed, setAgreed] = useState(false);
  const [pressed, setPressed] = useState(false);
  useEffect(() => {
    if (wait !== "consent") return;
    setAgreed(allowed(version));
    const onChoice = (e: Event) => setAgreed(!!(e as CustomEvent<{ external?: boolean }>).detail?.external);
    window.addEventListener("site-consent", onChoice);
    return () => window.removeEventListener("site-consent", onChoice);
  }, [wait, version]);
  return (
    <div className={className} style={style} data-map="">
      {wait === "no" || pressed || (wait === "consent" && agreed) ? (
        <iframe src={src} title={title} loading="lazy" allow="fullscreen" referrerPolicy="strict-origin-when-cross-origin" />
      ) : (
        <div className="mp-wait">
          {address ? <strong>{address}</strong> : null}
          <p>{words.note}</p>
          <button type="button" onClick={() => setPressed(true)}>
            {words.show}
          </button>
          {link ? (
            <a href={link} target="_blank" rel="noopener noreferrer">
              {words.open}
            </a>
          ) : null}
        </div>
      )}
    </div>
  );
}
