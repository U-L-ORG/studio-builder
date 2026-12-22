"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

type Props = {
  className?: string;
  style?: CSSProperties;
  href: string;
  label: string;
  /** SVG path on a 24 × 24 box. */
  icon: string;
  /** Only the icon; the label is for screen readers. */
  iconOnly?: boolean;
  newTab?: boolean;
  /** Stays in this corner of the window while the page scrolls. */
  float?: "right" | "left";
  /** Where the floating button is drawn, if not the window. */
  inside?: string;
};

/** Opens a chat, a call or an email. */
export default function ContactButton({ className, style, href, label, icon, iconOnly, newTab, float, inside }: Props) {
  const spot = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<Element | null>(null);
  useEffect(() => {
    if (!float) return;
    // It is drawn straight in the page's body, so nothing it sits in can clip or move it. It still follows
    // its own place in the page for being hidden on some devices.
    const update = () => setBox(spot.current?.getClientRects().length ? (inside ? document.querySelector(inside) : document.body) : null);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [float, inside]);
  const link = (
    <a className={className} style={style} href={href} data-contact="" data-float={float} data-icon-only={iconOnly ? "" : undefined} aria-label={iconOnly ? label : undefined} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined}>
      {icon ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={icon} />
        </svg>
      ) : null}
      {iconOnly ? null : <span>{label}</span>}
    </a>
  );
  if (!float) return link;
  return (
    <>
      <span ref={spot} style={{ display: "block", width: 1, height: 1 }} />
      {box ? createPortal(link, box) : null}
    </>
  );
}
