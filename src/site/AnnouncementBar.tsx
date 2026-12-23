"use client";

import { useEffect, useState } from "react";

type Props = {
  /** Names the message, to remember that this visitor closed it. Without it, closing is forgotten. */
  id?: string;
  text: string;
  linkLabel?: string;
  href?: string;
  newTab?: boolean;
  look: string;
  /** The close button's name; without it there is no such button. */
  close?: string;
  /** The bar's name for screen readers. */
  name: string;
  /** First and last day to show it, YYYY-MM-DD. */
  from?: string;
  until?: string;
};

const KEY = "announcement";

/** Blocked storage counts as "not closed". */
const closedBefore = (id: string) => {
  try {
    return localStorage.getItem(KEY) === id;
  } catch {
    return false;
  }
};

/** One line of news above the page. */
export default function AnnouncementBar({ id, text, linkLabel, href, newTab, look, close, name, from, until }: Props) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const d = new Date();
    const today = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
    setOpen(!((close && id && closedBefore(id)) || (from && today < from) || (until && today > until)));
  }, [id, close, from, until]);
  if (!open) return null;
  const link = (words: string) => (
    <a href={href} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined}>
      {words}
    </a>
  );
  return (
    <aside className="site-bar" data-look={look} data-closable={close ? "" : undefined} aria-label={name} suppressHydrationWarning>
      <p>{href && !linkLabel ? link(text) : <>{text}{href && linkLabel ? <> {link(linkLabel)}</> : null}</>}</p>
      {close ? (
        <button
          type="button"
          aria-label={close}
          onClick={() => {
            try {
              if (id) localStorage.setItem(KEY, id);
            } catch {}
            setOpen(false);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      ) : null}
    </aside>
  );
}
