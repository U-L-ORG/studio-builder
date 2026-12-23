"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type ChatApp = {
  name: string;
  href: string;
  /** SVG path on a 24 × 24 box. */
  icon: string;
  /** The app's own colour, dark enough for white words. */
  color?: string;
  newTab?: boolean;
};

type Props = {
  apps: ChatApp[];
  side: "right" | "left";
  /** What the bubble does, for screen readers. */
  name: string;
  /** Words beside the icon. */
  label?: string;
  /** The site's accent instead of the app's colour. */
  accent?: boolean;
};

const CHAT = "M12 3C6.5 3 2 6.8 2 11.5c0 2.4 1.2 4.6 3.1 6.1L4.3 21.3a.5.5 0 0 0 .7.56l4.1-1.9c.93.2 1.9.3 2.9.3 5.5 0 10-3.8 10-8.7S17.5 3 12 3zM7.5 13a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm4.5 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm4.5 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z";
const CLOSE = "M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 0 0 5.7 7.11L10.59 12 5.7 16.89a1 1 0 1 0 1.41 1.41L12 13.41l4.89 4.89a1 1 0 0 0 1.41-1.41L13.41 12l4.89-4.89a1 1 0 0 0 0-1.4z";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

const paint = (color?: string) => (color ? ({ "--chat-color": color, "--chat-on": "white" } as CSSProperties) : undefined);

/** A chat button in a corner of every page. With one app it opens that chat; with more it opens the choice. */
export default function ChatBubble({ apps, side, name, label, accent }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const press = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", press);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const link = (a: ChatApp, words?: string, color?: string) => (
    <a href={a.href} style={paint(color)} aria-label={words ? undefined : `${name}: ${a.name}`} target={a.newTab ? "_blank" : undefined} rel={a.newTab ? "noopener noreferrer" : undefined}>
      <Icon d={a.icon} />
      {words ? <span>{words}</span> : null}
    </a>
  );
  if (!apps.length) return null;
  return (
    <div ref={box} className="site-chat" data-side={side}>
      {apps.length === 1 ? (
        link(apps[0], label, accent ? undefined : apps[0].color)
      ) : (
        <>
          {open ? (
            <ul onClick={() => setOpen(false)}>
              {apps.map((a) => (
                <li key={a.name}>{link(a, a.name, a.color)}</li>
              ))}
            </ul>
          ) : null}
          <button ref={button} type="button" aria-expanded={open} aria-label={label ? undefined : name} onClick={() => setOpen(!open)}>
            <Icon d={open ? CLOSE : CHAT} />
            {label ? <span>{label}</span> : null}
          </button>
        </>
      )}
    </div>
  );
}
