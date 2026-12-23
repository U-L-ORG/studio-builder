"use client";

import { useState, type CSSProperties } from "react";
import { useConsent, type Wait } from "./use-consent";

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
  wait: Wait;
  /** The cookie banner's version: older choices don't count. */
  version: number;
};

/** A Google map. Nothing is asked from Google until it may load. */
export default function MapEmbed({ className, style, src, title, link, address, words, wait, version }: Props) {
  const agreed = useConsent(wait, version);
  const [pressed, setPressed] = useState(false);
  return (
    <div className={className} style={style} data-map="">
      {agreed || pressed ? (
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
