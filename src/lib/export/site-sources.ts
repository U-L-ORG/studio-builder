/** Generated from src/site by `npm run sync:site`. Don't edit it here. */
export const SITE_SOURCES = {
  "AnnouncementBar.tsx": `"use client";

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
`,
  "Article.tsx": `import type { CSSProperties, ReactNode } from "react";

/** A run of words with the same formatting. */
export type Run = { t: string; b?: boolean; i?: boolean; href?: string };
export type ArticlePicture = { t: "img"; src: string; alt: string; caption?: string; srcSet?: string; sizes?: string; width?: number; height?: number };
export type ArticleBlock = { t: "p" | "h2" | "h3" | "quote"; runs: Run[] } | { t: "ul" | "ol"; items: Run[][] } | { t: "hr" } | ArticlePicture;

const words = (runs: Run[]): ReactNode =>
  runs.map((r, i) => {
    let el: ReactNode = r.t;
    if (r.i) el = <em>{el}</em>;
    if (r.b) el = <strong>{el}</strong>;
    return r.href ? (
      <a key={i} href={r.href}>
        {el}
      </a>
    ) : (
      <span key={i}>{el}</span>
    );
  });

/** The text of a blog post: headings, paragraphs, lists, quotes and pictures, with an optional picture on top. */
export default function Article({ blocks, cover, className, style }: { blocks: unknown; cover?: unknown; className?: string; style?: CSSProperties }) {
  const top = cover as ArticlePicture | null | undefined;
  return (
    <div data-article="" className={className} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {top?.src ? <img data-cover="" src={top.src} srcSet={top.srcSet} sizes={top.sizes} width={top.width} height={top.height} alt={top.alt} /> : null}
      {((blocks as ArticleBlock[] | null) ?? []).map((b, i) => {
        switch (b.t) {
          case "h2":
            return <h2 key={i}>{words(b.runs)}</h2>;
          case "h3":
            return <h3 key={i}>{words(b.runs)}</h3>;
          case "quote":
            return <blockquote key={i}>{words(b.runs)}</blockquote>;
          case "ul":
          case "ol": {
            const List = b.t;
            return (
              <List key={i}>
                {b.items.map((x, j) => (
                  <li key={j}>{words(x)}</li>
                ))}
              </List>
            );
          }
          case "hr":
            return <hr key={i} />;
          case "img":
            return (
              <figure key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} srcSet={b.srcSet} sizes={b.sizes} width={b.width} height={b.height} alt={b.alt} loading="lazy" decoding="async" />
                {b.caption ? <figcaption>{b.caption}</figcaption> : null}
              </figure>
            );
          default:
            return <p key={i}>{words(b.runs)}</p>;
        }
      })}
    </div>
  );
}
`,
  "Booking.tsx": `"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import { useConsent, type Wait } from "./use-consent";

export type BookingWords = { note: string; load: string; open: string };

type Props = {
  className?: string;
  style?: CSSProperties;
  /** The booking service's calendar, for a frame. */
  src: string;
  /** The same page on its own, for a new tab. */
  href: string;
  /** The calendar on the page, a button that opens it over the page, or a button that opens a new tab. */
  show: "page" | "popup" | "tab";
  /** The button's words, and the calendar's name for screen readers. */
  label: string;
  words: BookingWords;
  /** The pop-up's close button. */
  close: string;
  wait: Wait;
  version: number;
  /** A link under the calendar that opens it in a new tab. */
  link?: boolean;
};

type CalendarProps = Pick<Props, "src" | "href" | "label" | "words" | "wait" | "version" | "link">;

/** The service's own calendar. Nothing is asked from the service until it may load. */
function Calendar({ src, href, label, words, wait, version, link }: CalendarProps) {
  const agreed = useConsent(wait, version);
  const [pressed, setPressed] = useState(false);
  const out = (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {words.open}
    </a>
  );
  if (!agreed && !pressed)
    return (
      <div className="bk-wait">
        <p>{words.note}</p>
        <button type="button" onClick={() => setPressed(true)}>
          {words.load}
        </button>
        {out}
      </div>
    );
  return (
    <>
      <iframe src={src} title={label} loading="lazy" allow="payment; fullscreen; clipboard-write" referrerPolicy="strict-origin-when-cross-origin" />
      {link ? <p className="bk-link">{out}</p> : null}
    </>
  );
}

/** Visitors pick a time in a booking service such as Calendly. */
export default function Booking({ className, style, show, close, ...calendar }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    // The page behind stays where it is.
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  if (show === "page")
    return (
      <div className={className} style={style} data-booking="">
        <Calendar {...calendar} />
      </div>
    );
  if (show === "tab")
    return (
      <a className={className} style={style} href={calendar.href} target="_blank" rel="noopener noreferrer">
        {calendar.label}
      </a>
    );

  const start = () => {
    setOpened(true);
    setOpen(true);
    dialog.current?.showModal();
  };
  // A press on the dialog itself is one beside its contents.
  const beside = (e: MouseEvent) => e.target === dialog.current && dialog.current?.close();
  return (
    <>
      <button type="button" className={className} style={style} aria-haspopup="dialog" onClick={start}>
        {calendar.label}
      </button>
      <dialog ref={dialog} className="bk-dialog" aria-label={calendar.label} onClose={() => setOpen(false)} onClick={beside}>
        <div className="bk-box">
          <div className="bk-top">
            <strong>{calendar.label}</strong>
            <button type="button" aria-label={close} onClick={() => dialog.current?.close()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div data-booking="">{opened ? <Calendar {...calendar} /> : null}</div>
        </div>
      </dialog>
    </>
  );
}
`,
  "ChatBubble.tsx": `"use client";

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
    <a href={a.href} style={paint(color)} aria-label={words ? undefined : \`\${name}: \${a.name}\`} target={a.newTab ? "_blank" : undefined} rel={a.newTab ? "noopener noreferrer" : undefined}>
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
`,
  "ContactButton.tsx": `"use client";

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
`,
  "ContactForm.tsx": `"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";

export type ContactField = {
  column: string;
  label: string;
  input: string;
  required: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
};
export type ContactWords = {
  sending: string;
  error: string;
  busy: string;
  missing: string;
  email: string;
  short: string;
  long: string;
  wrong: string;
};

type Props = {
  className?: string;
  style?: CSSProperties;
  /** Which form this is, for app/api/contact. */
  id: string;
  fields: ContactField[];
  button: string;
  thanks: string;
  note?: string;
  noteLink?: { href: string; label: string };
  wide?: boolean;
  words: ContactWords;
  /** The builder: "edit" does nothing, "preview" checks the fields but sends nothing. */
  demo?: "edit" | "preview";
};

type Input = HTMLInputElement | HTMLTextAreaElement;
/** People don't see this one, so only programs fill it in. */
const TRAP = "hp_note";

/** What to tell the visitor about a field, or null when it is right. */
function problem(el: Input, f: ContactField, w: ContactWords): string | null {
  const v = el.validity;
  const n = el.value.trim().length;
  // Spaces alone don't count as an answer.
  const missing = v.valueMissing || (f.required && f.input !== "checkbox" && !n && !v.badInput);
  const short = f.minLength !== undefined && n > 0 && n < f.minLength;
  const long = f.maxLength !== undefined && n > f.maxLength;
  if (v.valid && !missing && !short && !long) return null;
  if (f.message) return f.message;
  if (missing) return w.missing;
  if (v.typeMismatch && f.input === "email") return w.email;
  if (short || v.tooShort) return w.short.replace("{n}", String(f.minLength));
  if (long || v.tooLong) return w.long.replace("{n}", String(f.maxLength));
  return w.wrong;
}

/** A contact form. What visitors send goes to app/api/contact, which saves it and emails it. */
export default function ContactForm({ className, style, id, fields, button, thanks, note, noteLink, wide, words, demo }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "busy">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const opened = useRef(0);
  useEffect(() => {
    opened.current = performance.now();
  }, []);

  const validate = (form: HTMLFormElement, only?: string) => {
    const next: Record<string, string> = only ? { ...errors } : {};
    let first: Input | null = null;
    for (const f of fields) {
      if (only && f.column !== only) continue;
      const el = form.elements.namedItem(f.column) as Input | null;
      if (!el) continue;
      const msg = problem(el, f, words);
      if (msg) {
        next[f.column] = msg;
        first ??= el;
      } else delete next[f.column];
    }
    setErrors(next);
    if (!only) first?.focus();
    return !first;
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (demo === "edit" || state === "sending" || !validate(form)) return;
    if (demo) return setState("sent");
    const data = new FormData(form);
    const answers: Record<string, string | boolean> = {};
    for (const f of fields) answers[f.column] = f.input === "checkbox" ? data.has(f.column) : String(data.get(f.column) ?? "");
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ form: id, answers, trap: data.get(TRAP), ms: Math.round(performance.now() - opened.current), page: location.pathname }),
      });
      if (res.ok) form.reset();
      setState(res.ok ? "sent" : res.status === 429 ? "busy" : "error");
    } catch {
      setState("error");
    }
  };

  const attrs = (f: ContactField) => ({
    name: f.column,
    required: f.required,
    minLength: f.minLength,
    maxLength: f.maxLength ?? (f.input === "textarea" ? 5000 : 300),
    pattern: f.pattern,
    tabIndex: demo === "edit" ? -1 : undefined,
    "aria-invalid": errors[f.column] ? true : undefined,
    "aria-describedby": errors[f.column] ? \`\${id}-\${f.column}-error\` : undefined,
  });
  const fill: Record<string, string> = { name: "name", email: "email", tel: "tel", url: "url", company: "organization" };
  const wrong = (f: ContactField) =>
    errors[f.column] ? (
      <small className="cf-error" id={\`\${id}-\${f.column}-error\`}>
        {errors[f.column]}
      </small>
    ) : null;

  return (
    <form
      className={className}
      style={style}
      data-contact-form=""
      onSubmit={submit}
      noValidate
      onInput={(e) => {
        const { name } = e.target as Input;
        if (errors[name]) validate(e.currentTarget, name);
        if (state !== "idle" && state !== "sending") setState("idle");
      }}
    >
      <div className="cf-fields" data-wide={wide ? "" : undefined}>
        {fields.map((f) =>
          f.input === "checkbox" ? (
            <div key={f.column} className="cf-full">
              <label className="cf-check">
                <input type="checkbox" name={f.column} required={f.required} tabIndex={demo === "edit" ? -1 : undefined} aria-invalid={errors[f.column] ? true : undefined} aria-describedby={errors[f.column] ? \`\${id}-\${f.column}-error\` : undefined} />
                <span>
                  {f.label}
                  {f.required ? " *" : ""}
                </span>
              </label>
              {wrong(f)}
            </div>
          ) : (
            <label key={f.column} className={f.input === "textarea" ? "cf-full" : undefined}>
              <span>
                {f.label}
                {f.required ? " *" : ""}
              </span>
              {f.input === "textarea" ? (
                <textarea rows={5} {...attrs(f)} />
              ) : (
                <input type={f.input} step={f.input === "number" ? "any" : undefined} min={f.min} max={f.max} autoComplete={fill[f.column] ?? fill[f.input]} {...attrs(f)} />
              )}
              {wrong(f)}
            </label>
          ),
        )}
      </div>
      <div className="cf-trap" aria-hidden="true">
        <input type="text" name={TRAP} tabIndex={-1} autoComplete="off" aria-label="Leave this empty" />
      </div>
      <button type="submit" disabled={state === "sending"} tabIndex={demo === "edit" ? -1 : undefined}>
        {state === "sending" ? words.sending : button}
      </button>
      {note || noteLink ? (
        <p className="cf-note">
          {note}
          {note && noteLink ? " " : ""}
          {noteLink ? (
            <a href={noteLink.href} tabIndex={demo === "edit" ? -1 : undefined}>
              {noteLink.label}
            </a>
          ) : null}
        </p>
      ) : null}
      <p className="cf-status" role="status" data-state={state}>
        {state === "sent" ? thanks : state === "error" ? words.error : state === "busy" ? words.busy : ""}
      </p>
    </form>
  );
}
`,
  "Countdown.tsx": `"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { timeLeft, unitWord, untilChange, type Unit } from "./time-left";

export type CountdownProps = {
  className?: string;
  style?: CSSProperties;
  /** The moment it counts to, in milliseconds since 1970, so it is the same for visitors everywhere. */
  until: number;
  smallest: Unit;
  look: "boxes" | "accent" | "outline" | "clock" | "plain";
  /** Words used in place of the language's own. */
  words: Partial<Record<Unit, string>>;
  language: string;
  /** What visitors see once the time has come. */
  after: "message" | "zeros" | "hide";
  message: string;
  /** Numbers slide in when they change. */
  moves: boolean;
};

/** Counts down to a moment. The numbers appear once the page runs in the browser, because only it knows the time. */
export default function Countdown({ className, style, until, smallest, look, words, language, after, message, moves }: CountdownProps) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      clearTimeout(timer);
      const time = Date.now();
      setNow(time);
      // Wakes when a number changes, and at least once a minute in case the visitor's clock was put right.
      if (time < until) timer = setTimeout(tick, Math.min(60000, untilChange(until - time, smallest)));
    };
    tick();
    // Browsers slow timers down in tabs that aren't looked at.
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [until, smallest]);

  const over = now !== null && now >= until;
  if (over && after === "hide") return null;
  const parts = timeLeft(now === null ? 0 : until - now, smallest);
  return (
    <div className={className} style={{ ...style, "--cd-units": parts.length } as CSSProperties} data-countdown={look} data-moves={moves ? "" : undefined} data-wait={now === null ? "" : undefined}>
      {over && after === "message" ? (
        <p className="cd-over">{message}</p>
      ) : (
        <div className="cd-row" role="timer">
          {parts.map(({ unit, n }) => (
            <div key={unit} className="cd-unit">
              <span key={n} className="cd-n">
                {String(n).padStart(2, "0")}
              </span>{" "}
              <span className="cd-word">{now === null ? "\\u00a0" : words[unit] || unitWord(language, unit, n)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
`,
  "Dropdown.tsx": `"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";

export type DropdownOption = { label: ReactNode; href: string; newTab?: boolean };

type Props = {
  className?: string;
  style?: CSSProperties;
  listClass?: string;
  listStyle?: CSSProperties;
  /** The button's words. */
  children: ReactNode;
  options: DropdownOption[];
  /** Which edge of the button the list lines up with. */
  align?: "start" | "center" | "end";
  /** Keeps the list inside this element's sides, if not the window's. */
  inside?: string;
};

const GAP = 6;
const EDGE = 8;

/**
 * A button that opens a list of links. The list is a popover: the browser draws it above the whole page, so no
 * section can cut it off or cover it. It is placed next to the button, and follows it while the page scrolls.
 */
export default function Dropdown({ className, style, listClass, listStyle, children, options, align = "start", inside }: Props) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);

  const place = () => {
    const t = trigger.current;
    const l = list.current;
    if (!t || !l) return;
    // Under CSS zoom, places on screen are in other pixels than the list's own.
    const zoom = (t as { currentCSSZoom?: number }).currentCSSZoom || 1;
    const at = t.getBoundingClientRect();
    const box = inside ? t.closest(inside)?.getBoundingClientRect() : undefined;
    const from = Math.max(0, box?.left ?? 0) / zoom + EDGE;
    const to = Math.min(document.documentElement.clientWidth, box?.right ?? Infinity) / zoom - EDGE;
    const [left, right, top, bottom] = [at.left / zoom, at.right / zoom, at.top / zoom, at.bottom / zoom];
    const height = window.innerHeight / zoom;
    l.style.minWidth = \`\${Math.min(right - left, to - from)}px\`;
    l.style.maxWidth = \`\${to - from}px\`;
    l.style.maxHeight = "";
    const below = height - bottom - GAP - EDGE;
    const above = top - GAP - EDGE;
    const up = l.offsetHeight > below && above > below;
    l.style.maxHeight = \`\${Math.max(80, up ? above : below)}px\`;
    const x = align === "end" ? right - l.offsetWidth : align === "center" ? (left + right - l.offsetWidth) / 2 : left;
    l.style.left = \`\${Math.max(from, Math.min(x, to - l.offsetWidth))}px\`;
    l.style.top = \`\${up ? top - GAP - l.offsetHeight : bottom + GAP}px\`;
  };

  const show = () => {
    // Browsers from before popovers show it as a plain box (data-open).
    if (list.current?.showPopover) list.current.showPopover();
    list.current?.setAttribute("data-open", "");
    setOpen(true);
    place();
  };
  const hide = () => {
    if (list.current?.hidePopover && list.current.matches(":popover-open")) list.current.hidePopover();
    list.current?.removeAttribute("data-open");
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const at = trigger.current?.getBoundingClientRect();
        // The button has left the screen, or isn't shown at this size.
        if (!at || !at.width || at.bottom < 0 || at.top > window.innerHeight) hide();
        else place();
      });
    };
    // Scrolling inside the list moves nothing.
    const scrolled = (e: Event) => e.target !== list.current && follow();
    window.addEventListener("scroll", scrolled, { capture: true, passive: true });
    window.addEventListener("resize", follow);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scrolled, { capture: true });
      window.removeEventListener("resize", follow);
    };
  });

  const press = (e: MouseEvent) => {
    // The attributes on the button also open the list; done here, it is in its place from the first moment.
    e.preventDefault();
    if (open) return hide();
    // Safari doesn't focus a clicked button, and a bar that hides on scroll stays while something in it has focus.
    trigger.current?.focus({ preventScroll: true });
    show();
  };

  const keys = (e: KeyboardEvent) => {
    const links = [...(list.current?.querySelectorAll("a") ?? [])];
    const i = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "Escape" && open) {
      hide();
      trigger.current?.focus();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      if (!open) show();
      const step = e.key === "ArrowDown" ? i + 1 : i < 0 ? links.length - 1 : i - 1;
      links[(step + links.length) % links.length]?.focus();
    } else if ((e.key === "Home" || e.key === "End") && i >= 0) links[e.key === "Home" ? 0 : links.length - 1].focus();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  // Tabbing past the last option closes the list.
  const left = (to: EventTarget | null) => {
    if (open && to instanceof Node && !list.current?.contains(to) && !trigger.current?.contains(to)) hide();
  };

  return (
    <>
      <button ref={trigger} type="button" className={className} style={style} data-dropdown="" popoverTarget={id} aria-expanded={open} aria-controls={id} onClick={press} onKeyDown={keys} onBlur={(e) => left(e.relatedTarget)}>
        <span>{children}</span>
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
        </svg>
      </button>
      <ul
        ref={list}
        id={id}
        popover="auto"
        className={listClass}
        style={listStyle}
        data-dropdown-list=""
        onKeyDown={keys}
        onBlur={(e) => left(e.relatedTarget)}
        onToggle={(e) => {
          // Closed by the browser: a click elsewhere.
          if (e.newState === "closed") hide();
        }}
      >
        {options.map((o, i) => (
          <li key={i}>
            <a href={o.href} target={o.newTab ? "_blank" : undefined} rel={o.newTab ? "noopener noreferrer" : undefined} onClick={hide}>
              {o.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
`,
  "Filter.tsx": `"use client";

import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { askedFor, categoryList, isIn } from "./categories";

export type FilterSettings = {
  /** The button that shows everything, and what screen readers call the row of buttons. */
  all: string;
  label: string;
  look: "buttons" | "words";
  align: "start" | "center" | "end";
};

/**
 * The category the visitor picked ("" = all). With \`remember\` it is kept in the page's address, so going back
 * to the list keeps it, and a link can open the list with one picked: /shop?filter=Shoes.
 */
export function usePick(categories: string[], remember: boolean): [string, (c: string) => void] {
  const [pick, setPick] = useState("");
  const key = JSON.stringify(categories);
  useEffect(() => {
    if (remember) setPick(askedFor(window.location.search, JSON.parse(key)));
  }, [remember, key]);
  const choose = (c: string) => {
    setPick(c);
    if (!remember) return;
    const url = new URL(window.location.href);
    if (c) url.searchParams.set("filter", c);
    else url.searchParams.delete("filter");
    window.history.replaceState(null, "", url);
  };
  // A category that is gone (its last entry was changed in the builder) shows everything again.
  return [categories.includes(pick) ? pick : "", choose];
}

type BarProps = FilterSettings & { categories: string[]; pick: string; onPick: (c: string) => void; count: number };

/** One button per category. Nothing to choose between: no buttons. */
export function FilterBar({ all, label, look, align, categories, pick, onPick, count }: BarProps) {
  if (categories.length < 2) return null;
  return (
    <div className="ft-bar" data-look={look} data-align={align} role="group" aria-label={label}>
      {["", ...categories].map((c) => (
        <button key={c} type="button" aria-pressed={c === pick} onClick={() => onPick(c)}>
          {c || all}
        </button>
      ))}
      <span className="ft-count" role="status">
        {pick ? pick + ": " + count : ""}
      </span>
    </div>
  );
}

type Props = Omit<HTMLAttributes<HTMLDivElement>, "children"> & {
  /** Tells this list apart from others on the page. */
  name: string;
  settings: FilterSettings;
  /** Each entry's categories, in order. */
  of: string[];
  /** Selector of each entry inside the list. Left out: they are its children, in order. */
  at?: string[];
  /** Entries shown at once; 0 = all. */
  limit?: number;
  /** The buttons are the list's own first row, instead of standing above it. */
  inside?: boolean;
  remember?: boolean;
  /** The entries, or how to draw them given whether all categories show. */
  children?: ReactNode | ((all: boolean) => ReactNode);
};

/**
 * A list with buttons that narrow it to one category. Every entry stays on the page and the others are hidden with CSS,
 * so entries can be any kind of block and keep their animations. Without scripts the whole list shows.
 */
export default function Filter({ name, settings, of, at, limit = 0, inside = false, remember = true, children, ...list }: Props) {
  const categories = categoryList(of);
  const [pick, choose] = usePick(categories, remember);
  const [used, setUsed] = useState(false);
  const hidden: string[] = [];
  let count = 0;
  of.forEach((text, i) => {
    if (isIn(text, pick) && (!limit || count < limit)) count++;
    else hidden.push('[data-filter="' + name + '"] > ' + (at ? at[i] : ":nth-child(" + (i + 1) + ")"));
  });
  const bar = (
    <FilterBar
      {...settings}
      categories={categories}
      pick={pick}
      count={count}
      onPick={(c) => {
        setUsed(true);
        choose(c);
      }}
    />
  );
  return (
    <>
      {inside ? null : bar}
      <div {...list} data-filter={name} data-picked={pick ? "" : undefined} data-filter-used={used ? "" : undefined}>
        {inside ? bar : null}
        {typeof children === "function" ? children(!pick) : children}
      </div>
      {hidden.length ? <style>{hidden.join(",") + "{display:none!important}"}</style> : null}
    </>
  );
}
`,
  "FullMenu.tsx": `"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

/** \`href\` "" is the title of the links under it; \`sub\` is one of those. */
export type FullMenuLink = { label: ReactNode; href: string; newTab?: boolean; sub?: boolean };

type PanelProps = {
  logo?: ReactNode;
  items: FullMenuLink[];
  /** The button under the links. */
  cta?: { label: ReactNode; href: string };
  note?: ReactNode;
  /** The close button's name. */
  close: string;
  onClose?: () => void;
};

/** What the open menu shows. */
export function FullMenuPanel({ logo, items, cta, note, close, onClose }: PanelProps) {
  return (
    <>
      <div className="full-menu-top">
        {logo ? <div className="full-menu-logo">{logo}</div> : null}
        <button type="button" className="full-menu-close" aria-label={close} onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <ul>
        {items.map((x, i) => (
          <li key={i} data-sub={x.sub ? "" : undefined} style={{ "--i": Math.min(i, 10) } as CSSProperties}>
            {x.href ? (
              <a href={x.href} target={x.newTab ? "_blank" : undefined} rel={x.newTab ? "noopener noreferrer" : undefined}>
                {x.label}
              </a>
            ) : (
              <span>{x.label}</span>
            )}
          </li>
        ))}
      </ul>
      {cta || note ? (
        <div className="full-menu-foot">
          {cta ? <a href={cta.href}>{cta.label}</a> : null}
          {note ? <p>{note}</p> : null}
        </div>
      ) : null}
    </>
  );
}

const ICONS = { three: "M4 6.5h16M4 12h16M4 17.5h16", two: "M4 9h16M4 15h16", dots: "M5 12h.01M12 12h.01M19 12h.01" };

export function MenuIcon({ icon }: { icon: keyof typeof ICONS }) {
  return (
    <svg viewBox="0 0 24 24" width="1.7em" height="1.7em" fill="none" stroke="currentColor" strokeWidth={icon === "dots" ? 3.5 : 2} strokeLinecap="round" aria-hidden="true">
      <path d={ICONS[icon]} />
    </svg>
  );
}

type Props = Omit<PanelProps, "onClose"> & {
  className?: string;
  style?: CSSProperties;
  menuClass?: string;
  menuStyle?: CSSProperties;
  icon?: keyof typeof ICONS;
  /** A word beside the icon. */
  children?: ReactNode;
  /** The button's name when it has no word. */
  name: string;
  align?: "start" | "center";
  /** Called with the menu once it is open. */
  onShow?: (menu: HTMLDialogElement) => void;
};

/** A menu button. The menu is a modal dialog: it covers the screen, keeps the keyboard inside, and Escape closes it. */
export default function FullMenu({ className, style, menuClass, menuStyle, icon = "three", children, name, align = "start", onShow, ...panel }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const show = () => {
    const m = menu.current;
    if (!m || m.open) return;
    m.showModal();
    m.scrollTop = 0;
    // The page behind stays where it is.
    document.documentElement.style.overflow = "hidden";
    onShow?.(m);
    setOpen(true);
  };
  const hide = () => {
    // Before the browser follows a link to a section of this page, which has to scroll.
    document.documentElement.style.overflow = "";
    menu.current?.close();
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    // On a screen that doesn't show this menu (a phone turned sideways) the page would be stuck behind it.
    const check = () => !button.current?.getClientRects().length && hide();
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("resize", check);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const follow = (e: MouseEvent) => {
    if ((e.target as Element).closest("a")) hide();
  };

  return (
    <>
      <button ref={button} type="button" className={className} style={style} aria-haspopup="dialog" aria-expanded={open} aria-label={children ? undefined : name} onClick={show}>
        <MenuIcon icon={icon} />
        {children ? <span>{children}</span> : null}
      </button>
      <dialog ref={menu} className={"full-menu" + (menuClass ? " " + menuClass : "")} style={menuStyle} data-align={align} data-many={panel.items.length > 7 ? "" : undefined} aria-label={name} onClose={hide} onClick={follow}>
        <FullMenuPanel {...panel} onClose={hide} />
      </dialog>
    </>
  );
}
`,
  "LookSwitch.tsx": `"use client";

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
export default function LookSwitch({ className, style, kind, words, own, look, onLook }: LookSwitchProps) {
  const page = useSyncExternalStore<Look>(subscribe, () => (document.documentElement.dataset.look === "dark" ? "dark" : document.documentElement.dataset.look === "light" ? "light" : own), () => own);
  const now = look ?? page;
  const flip = () => (onLook ?? setLook)(now === "dark" ? "light" : "dark");
  const state = kind === "words" ? {} : ({ role: "switch", "aria-checked": now === "dark", "aria-label": words.label } as const);
  return (
    <button type="button" className={className} style={style} data-look-switch={kind} onClick={flip} {...state}>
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
`,
  "MapEmbed.tsx": `"use client";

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
`,
  "OpeningHours.tsx": `"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { clockIn, showRanges, showTime, statusAt, upcoming, weekdayOf, type Hours, type Moment } from "./hours";

export type HoursWords = {
  open: string;
  closed: string;
  closes: string;
  opens: string;
  opensLater: string;
  closedDay: string;
  allDay: string;
  special: string;
  /** Monday first. */
  days: string[];
};

type Props = {
  className?: string;
  style?: CSSProperties;
  hours: Hours;
  words: HoursWords;
  /** Weekdays per line of the table, 0 = Monday. Empty = no table. */
  rows: number[][];
  status: boolean;
  clock: "24" | "12";
  /** For writing dates. */
  language: string;
  /** Exceptions are listed this many days ahead. */
  ahead: number;
};

/** Opening hours with a live "Open now" line on the business's own clock. The line appears once the page runs in the browser. */
export default function OpeningHours({ className, style, hours, words, rows, status, clock, language, ahead }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 30000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const date = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString(language, { day: "numeric", month: "long", timeZone: "UTC" });
  const fill = (text: string, m: Moment) => text.replace("{time}", showTime(m.minutes, clock)).replace("{day}", m.inDays < 7 ? words.days[weekdayOf(m.date)] : date(m.date));
  const s = now && status ? statusAt(hours, now) : null;
  const more = s?.until ? fill(words.closes, s.until) : s?.next ? fill(s.next.inDays ? words.opensLater : words.opens, s.next) : "";
  const today = now ? clockIn(hours.timeZone, now).date : null;
  const special = today ? upcoming(hours.special, today, ahead) : [];
  // On a holiday the usual hours don't apply, so its own line is marked instead of the weekday.
  const usual = today && !special.some((x) => x.now) ? weekdayOf(today) : null;
  return (
    <div className={className} style={style} data-hours="">
      {status ? (
        <p className="oh-status" data-open={s ? s.open : undefined}>
          {s ? (
            <>
              <strong>{s.open ? words.open : words.closed}</strong>
              {more ? <span>{more}</span> : null}
            </>
          ) : (
            "\\u00a0"
          )}
        </p>
      ) : null}
      {rows.length ? (
        <dl className="oh-table">
          {rows.map((days) => (
            <div key={days[0]} data-today={usual !== null && days.includes(usual) ? "" : undefined}>
              <dt>{days.length > 1 ? words.days[days[0]] + " – " + words.days[days[days.length - 1]] : words.days[days[0]]}</dt>
              <dd>{showRanges(hours.week[days[0]] || [], clock, words)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {special.length ? (
        <div className="oh-special">
          <p>{words.special}</p>
          <dl className="oh-table">
            {special.map((x, i) => (
              <div key={i} data-today={x.now ? "" : undefined}>
                <dt>
                  {x.day.label ? x.day.label + ", " : ""}
                  {date(x.from)}
                  {x.to !== x.from ? " – " + date(x.to) : ""}
                </dt>
                <dd>{showRanges(x.day.ranges, clock, words)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </div>
  );
}
`,
  "PhotoGallery.tsx": `"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { FilterBar, usePick, type FilterSettings } from "./Filter";
import { categoryList, isIn } from "./categories";

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption: string;
  /** What visitors can filter by; several with a comma between. */
  category?: string;
  /** Other widths of an uploaded photo, how wide it is on the page, and its real size. */
  srcSet?: string;
  sizes?: string;
  width?: number;
  height?: number;
};
export type GalleryWords = { photos: string; open: string; close: string; previous: string; next: string };

type Props = {
  className?: string;
  style?: CSSProperties;
  photos: GalleryPhoto[];
  words: GalleryWords;
  layout: "grid" | "masonry";
  /** Photos on the page; the last one says how many more there are. 0 = all. */
  limit: number;
  /** Captions under the photos on the page. Full screen always has them. */
  captions: boolean;
  /** Photos open full screen. */
  opens: boolean;
  /** Photos grow a little under the pointer. */
  zoom: boolean;
  /** Buttons above the photos that show one category at a time. */
  filter?: FilterSettings;
  /** Keep the picked category in the page's address. */
  remember?: boolean;
};

/** Photos in a grid. Clicking one opens it full screen, where visitors swipe, click the arrows or use the arrow keys. */
export default function PhotoGallery({ className, style, photos: every, words, layout, limit, captions, opens, zoom, filter, remember = true }: Props) {
  const [at, setAt] = useState<number | null>(null);
  const close = useCallback(() => setAt(null), []);
  const categories = filter ? categoryList(every.map((p) => p.category ?? "")) : [];
  const [pick, choose] = usePick(categories, !!filter && remember);
  const photos = pick ? every.filter((p) => isIn(p.category ?? "", pick)) : every;
  const shown = limit > 0 && limit < photos.length ? photos.slice(0, limit) : photos;
  const more = photos.length - shown.length;
  const bar = filter && categories.length > 1;
  const grid = (
    <div className={bar ? undefined : className} style={bar ? undefined : style} data-gallery={layout} data-zoom={zoom ? "" : undefined}>
      {shown.map((p, i) => {
        const picture = (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} srcSet={p.srcSet} sizes={p.sizes} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" draggable={false} />
            {more > 0 && i === shown.length - 1 ? <span className="pg-more">+{more}</span> : null}
          </>
        );
        return (
          <figure key={p.src + i}>
            {opens ? (
              <button type="button" className="pg-photo" aria-haspopup="dialog" aria-label={p.alt ? undefined : words.open + " " + (i + 1)} onClick={() => setAt(i)}>
                {picture}
              </button>
            ) : (
              <div className="pg-photo">{picture}</div>
            )}
            {captions && p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        );
      })}
      {at !== null ? <FullScreen photos={photos} words={words} start={at} onClose={close} /> : null}
    </div>
  );
  if (!bar) return grid;
  return (
    <div className={className} style={style}>
      <FilterBar {...filter} categories={categories} pick={pick} onPick={choose} count={photos.length} />
      {grid}
    </div>
  );
}

/** Full screen a photo fills the window's width or height, but never grows past its real size. */
const fullSizes = ({ width, height }: GalleryPhoto) => (width && height ? \`min(100vw, \${Math.ceil((width / height) * 100)}vh, \${width}px)\` : "100vw");

function FullScreen({ photos, words, start, onClose }: { photos: GalleryPhoto[]; words: GalleryWords; start: number; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  // The photo being scrolled to, so quick presses count from there and not from the one passing by.
  const target = useRef(start);
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const n = photos.length;

  useLayoutEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
    track.current!.scrollTo({ left: start * track.current!.clientWidth, behavior: "instant" });
    // The page behind stays where it is.
    const page = document.documentElement;
    const before = page.style.overflow;
    page.style.overflow = "hidden";
    return () => {
      page.style.overflow = before;
    };
  }, [start]);

  // Turning the phone changes the width of every photo; stay on the same one.
  useEffect(() => {
    const el = track.current!;
    let width = el.clientWidth;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.scrollTo({ left: target.current * width, behavior: "instant" });
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      clearTimeout(settle.current);
    };
  }, []);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const to = (i + n) % n;
    // From the last photo to the first (and back) is a jump, not a ride past all of them.
    const jump = Math.abs(to - target.current) > 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.current = to;
    setIndex(to);
    el.scrollTo({ left: to * el.clientWidth, behavior: jump ? "instant" : "smooth" });
  };
  const onScroll = () => {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const el = track.current;
      if (!el) return;
      target.current = Math.round(el.scrollLeft / Math.max(1, el.clientWidth));
      setIndex(target.current);
    }, 90);
  };
  const onKey = (e: KeyboardEvent) => {
    const to = e.key === "ArrowRight" ? target.current + 1 : e.key === "ArrowLeft" ? target.current - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : null;
    // Keys pressed here are for the photos only, not for the page behind.
    e.stopPropagation();
    if (to === null) return;
    e.preventDefault();
    if (n > 1) go(to);
  };

  return (
    <dialog ref={dialog} className="pg-full" aria-label={words.photos} onClose={onClose} onKeyDown={onKey}>
      <div
        ref={track}
        className="pg-track"
        onScroll={onScroll}
        onClick={(e) => {
          // Beside the photo.
          if (!(e.target as Element).closest("img, figcaption")) dialog.current?.close();
        }}
      >
        {photos.map((p, i) => (
          <figure key={i} aria-hidden={i !== index || undefined}>
            {/* The ones next to it load too, so moving on shows the photo at once. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} srcSet={p.srcSet} sizes={p.srcSet ? fullSizes(p) : undefined} alt={p.alt} loading={Math.abs(i - index) < 2 ? "eager" : "lazy"} draggable={false} />
            {p.caption ? <figcaption>{p.caption}</figcaption> : null}
          </figure>
        ))}
      </div>
      <p className="pg-count" aria-live="polite">
        {index + 1} / {n}
      </p>
      <button type="button" className="pg-button pg-close" aria-label={words.close} onClick={() => dialog.current?.close()}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>
      {n > 1 ? (
        <>
          <button type="button" className="pg-button pg-previous" aria-label={words.previous} onClick={() => go(target.current - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="pg-button pg-next" aria-label={words.next} onClick={() => go(target.current + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </>
      ) : null}
    </dialog>
  );
}
`,
  "SiteSearch.tsx": `"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { prepare, search, type Entry, type Piece } from "./search";

export type SearchSettings = {
  look: "icon" | "word" | "field";
  /** The button's word, and its name for screen readers. */
  label: string;
  /** What the empty box says. */
  hint: string;
  /** \`none\`: "Nothing found for {q}"; \`count\`: "Results: {n}". */
  words: { close: string; none: string; count: string; failed: string };
  /** Collections this one leaves out; "" is the pages. */
  skip: string[];
  pictures: boolean;
};

const Glass = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M16 16l4.5 4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z" />
  </svg>
);

type ButtonProps = Pick<SearchSettings, "look" | "label" | "hint"> & { className?: string; style?: CSSProperties; onClick?: () => void };

/** What opens the search: an icon, an icon with a word, or something that looks like the box itself. */
export function SearchButton({ look, label, hint, className, style, onClick }: ButtonProps) {
  return (
    <button type="button" className={className} style={style} data-search={look} aria-haspopup="dialog" aria-label={look === "word" ? undefined : label} onClick={onClick}>
      <Glass />
      {look === "icon" ? null : <span>{look === "word" ? label : hint}</span>}
    </button>
  );
}

const Marked = ({ text }: { text: Piece[] }) => <>{text.map((p, i) => (p.hit ? <mark key={i}>{p.t}</mark> : p.t))}</>;

/** Read once for all searches on the page; again after it failed. */
let file: Promise<Entry[]> | null = null;
const readFile = () =>
  (file ??= fetch("/search.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .catch((e) => {
      file = null;
      throw e;
    }));

const MOST = 50;

type Props = SearchSettings & {
  className?: string;
  style?: CSSProperties;
  /** Where the list comes from, when it isn't the site's own file. */
  load?: () => Promise<Entry[]>;
  /** Links lead to the exact place on the page. */
  jump?: boolean;
  onShow?: (dialog: HTMLDialogElement) => void;
};

/** A search over the whole site, in a dialog above the page. Nothing is loaded until it is opened, and nothing typed leaves the browser. */
export default function SiteSearch({ look, label, hint, words, skip, pictures, className, style, load = readFile, jump = true, onShow }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const id = useId();

  const ready = useMemo(() => prepare((entries ?? []).filter((e) => !skip.includes(e.s ?? ""))), [entries, skip]);
  const asked = useDeferredValue(query);
  const results = useMemo(() => search(ready, asked, jump), [ready, asked, jump]);
  const shown = asked.trim() && entries ? results : null;

  const show = () => {
    const d = dialog.current;
    if (!d || d.open) return;
    d.showModal();
    // The page behind stays where it is.
    document.documentElement.style.overflow = "hidden";
    onShow?.(d);
    setOpen(true);
    box.current?.focus();
    box.current?.select();
    setFailed(false);
    load().then(setEntries, () => setFailed(true));
  };
  const hide = () => {
    // Before the browser follows a link to a place on this page, which has to scroll.
    document.documentElement.style.overflow = "";
    dialog.current?.close();
    setOpen(false);
  };
  useEffect(() => {
    if (open) return () => void (document.documentElement.style.overflow = "");
  }, [open]);

  const links = () => [...(dialog.current?.querySelectorAll<HTMLElement>("li a") ?? [])];
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      // Some browsers only empty the box at first.
      e.preventDefault();
      return hide();
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const all = links();
    const i = all.indexOf(document.activeElement as HTMLElement);
    if (i < 0 && e.key === "ArrowUp") return;
    e.preventDefault();
    (e.key === "ArrowDown" ? all[Math.min(i + 1, all.length - 1)] : (all[i - 1] ?? box.current))?.focus();
  };
  const click = (e: MouseEvent) => {
    // Beside the box, or on a result.
    if (e.target === dialog.current || (e.target as Element).closest("a")) hide();
  };

  return (
    <>
      <SearchButton look={look} label={label} hint={hint} className={className} style={style} onClick={show} />
      <dialog ref={dialog} className="site-search" aria-label={label} onClose={hide} onClick={click} onKeyDown={keys}>
        <div className="site-search-panel">
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              // Puts a phone's keyboard away, and a second Enter opens the first result.
              (links()[0] ?? box.current)?.focus();
            }}
          >
            <Glass />
            <input ref={box} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={hint} aria-label={label} aria-controls={id} autoComplete="off" autoCorrect="off" spellCheck={false} enterKeyHint="search" />
            <button type="button" aria-label={words.close} onClick={hide}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </form>
          <p role="status" data-empty={failed || (shown && !shown.length) ? "" : undefined}>
            {failed ? words.failed : !shown ? "" : shown.length ? words.count.replace("{n}", String(shown.length)) : words.none.replace("{q}", () => asked.trim())}
          </p>
          <ul id={id}>
            {(shown ?? []).slice(0, MOST).map((r, i) => (
              <li key={i}>
                <a href={r.href}>
                  {pictures && r.entry.picture ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.entry.picture} alt="" loading="lazy" decoding="async" />
                  ) : null}
                  <span>
                    {r.entry.kind ? <small>{r.entry.kind}</small> : null}
                    <strong>
                      <Marked text={r.title} />
                    </strong>
                    {r.about.length ? (
                      <span>
                        <Marked text={r.about} />
                      </span>
                    ) : null}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
`,
  "SocialLinks.tsx": `import type { CSSProperties } from "react";

export type SocialLink = {
  name: string;
  href: string;
  /** SVG path on a 24 × 24 box. */
  icon: string;
  /** The network's own colour, when the block uses those. */
  color?: string;
};

/** Icons that open the business's profiles in a new tab. */
export default function SocialLinks({ className, style, links, look, names }: { className?: string; style?: CSSProperties; links: SocialLink[]; look: "plain" | "filled" | "outline"; names: boolean }) {
  return (
    <ul className={className} style={style} data-social={look}>
      {links.map((l, i) => (
        <li key={i}>
          <a href={l.href} target="_blank" rel="noopener noreferrer" aria-label={names ? undefined : l.name} style={l.color ? ({ "--so-color": l.color } as CSSProperties) : undefined}>
            <span className="so-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={l.icon} />
              </svg>
            </span>
            {names ? <span>{l.name}</span> : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
`,
  "categories.ts": `/** What a visitor can pick from, worked out from the categories typed on each entry. */

const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** "Shoes, Sale" is in two categories. */
export const categoriesIn = (text: string): string[] => text.split(",").map((x) => x.trim().replace(/\\s+/g, " ")).filter(Boolean);

/** Every category once, in the order they first appear. "shoes" and "Shoes" are the same one. */
export function categoryList(texts: string[]): string[] {
  const out: string[] = [];
  for (const c of texts.flatMap(categoriesIn)) if (!out.some((x) => same(x, c))) out.push(c);
  return out;
}

/** Whether an entry belongs under a category. "" is all of them. */
export const isIn = (text: string, category: string) => !category || categoriesIn(text).some((c) => same(c, category));

/** The category a page's address asks for (/shop?filter=Shoes), or "" when this list has none by that name. */
export function askedFor(query: string, list: string[]): string {
  const want = new URLSearchParams(query).get("filter")?.trim() ?? "";
  return (want && list.find((c) => same(c, want))) || "";
}
`,
  "contact.ts": `/**
 * Receives contact forms: checks them, saves each message to the site's database and emails it. Runs on the server only.
 *
 * RESEND_API_KEY: the key emails are sent with (resend.com). Without it messages are only saved.
 * FORMS_FROM: the sender, like forms@example.com, on a domain verified in Resend. Without it Resend's test
 * sender is used, which only reaches the address of the Resend account itself.
 */

export type ContactTarget = {
  /** The form's name, shown with the message. */
  name: string;
  /** Who gets the emails. */
  to: string[];
  fields: { column: string; label: string; input: string; required: boolean }[];
  site: string;
  words: { subject: string; page: string; yes: string; no: string };
};

/** A row of the contact_messages table. */
export type ContactRow = { form: string; page: string; email: string | null; message: string; answers: Record<string, string>; spam: boolean; sender: string };

const TEST_SENDER = "onboarding@resend.dev";
const MAX_BODY = 60_000;
const EMAIL = /^[^\\s@<>",;]+@[^\\s@<>",;]+\\.[^\\s@<>",;]+$/;

const say = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });
const oneLine = (s: string) => s.replace(/[\\u0000-\\u001f\\u007f]+/g, " ").trim();
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Who sent it, as a code that changes every day: enough to stop a flood, without keeping the address. */
async function senderCode(req: Request): Promise<string> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(\`\${new Date().toISOString().slice(0, 10)}|\${req.headers.get("host")}|\${ip}\`));
  return [...new Uint8Array(bytes)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Only this site's own pages may send here. */
function fromHere(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const { host } = new URL(origin);
    return host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

/** Signs of a program: the hidden field was filled in, it took under two seconds, or it is full of links. */
function looksLikeSpam(body: Record<string, unknown>, text: string): boolean {
  const links = text.match(/https?:\\/\\/|\\bwww\\./gi)?.length ?? 0;
  return !!body.trap || typeof body.ms !== "number" || body.ms < 2000 || links > 3 || /\\[url[=\\]]|<a\\s+href/i.test(text);
}

async function sendEmail(target: ContactTarget, row: ContactRow): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || !target.to.length) return false;
  // "Studio <forms@example.com>" is fine too; the site's own name is what the reader sees.
  const from = process.env.FORMS_FROM?.trim() || TEST_SENDER;
  const address = /<([^>]+)>/.exec(from)?.[1] ?? from;
  const where = \`\${target.words.page}: \${row.page}\`;
  const lines = Object.entries(row.answers);
  const html = \`<div style="font:16px/1.5 system-ui,sans-serif">\${lines.map(([k, v]) => \`<p style="margin:0 0 14px"><strong>\${escape(k)}</strong><br>\${escape(v).replace(/\\n/g, "<br>")}</p>\`).join("")}<p style="margin:20px 0 0;font-size:13px;opacity:.7">\${escape(where)}</p></div>\`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: \`Bearer \${key}\`, "content-type": "application/json", "user-agent": "contact-form/1.0" },
    body: JSON.stringify({
      from: \`"\${oneLine(target.site).replace(/["\\\\<>]/g, "") || "Website"}" <\${address}>\`,
      to: target.to,
      subject: oneLine(target.words.subject.replace("{form}", () => target.name).replace("{site}", () => target.site)).slice(0, 200),
      ...(row.email ? { reply_to: row.email } : {}),
      text: \`\${row.message}\\n\\n\${where}\`,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return true;
  // The reason is safe to log: it names the setting that is wrong, not what the visitor wrote.
  console.error("contact form: the email wasn't sent.", res.status, (await res.text()).slice(0, 300));
  return false;
}

/** \`save\` stores a row and throws when it can't; an error that mentions 429 means the database's flood limit. */
export async function receive(req: Request, forms: Record<string, ContactTarget>, save: (row: ContactRow) => Promise<void>): Promise<Response> {
  if (!fromHere(req)) return say(403);
  // Only JSON, which other websites can't send here without asking the browser first.
  if (!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length")) > MAX_BODY) return say(400);
  const raw = await req.text();
  let body: Record<string, unknown> | null = null;
  try {
    body = raw.length > MAX_BODY ? null : JSON.parse(raw);
  } catch {
    // Handled below.
  }
  const target = typeof body?.form === "string" && Object.hasOwn(forms, body.form) ? forms[body.form] : null;
  const given = body?.answers;
  if (!body || !target || !given || typeof given !== "object") return say(400);

  const answers: Record<string, string> = {};
  let email: string | null = null;
  for (const f of target.fields) {
    const v = Object.hasOwn(given, f.column) ? (given as Record<string, unknown>)[f.column] : undefined;
    if (f.input === "checkbox") {
      if (f.required && v !== true) return say(400);
      answers[f.label] = v === true ? target.words.yes : target.words.no;
      continue;
    }
    const text = typeof v === "string" ? v.replace(/\\u0000/g, "").trim() : "";
    if (!text) {
      if (f.required) return say(400);
      continue;
    }
    if (text.length > 5000) return say(400);
    if (f.input === "email") {
      if (!EMAIL.test(text)) return say(400);
      email ??= text;
    }
    // Two fields can have the same label.
    let label = f.label;
    for (let n = 2; Object.hasOwn(answers, label); n++) label = \`\${f.label} \${n}\`;
    answers[label] = text;
  }
  const message = Object.entries(answers).map(([k, v]) => \`\${k}: \${v}\`).join("\\n");
  if (!message) return say(400);
  const row: ContactRow = { form: target.name, page: typeof body.page === "string" ? oneLine(body.page).slice(0, 300) : "", email, message, answers, spam: looksLikeSpam(body, message), sender: await senderCode(req) };

  let saved = true;
  try {
    await save(row);
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    if (/\\b429\\b/.test(why)) return say(429);
    saved = false;
    console.error("contact form: the message wasn't saved.", why.slice(0, 300));
  }
  // Suspected spam waits in the table, marked, and isn't emailed. The sender isn't told.
  if (row.spam) return say(saved ? 204 : 500);
  let emailed = false;
  try {
    emailed = await sendEmail(target, row);
  } catch (e) {
    console.error("contact form: the email wasn't sent.", e instanceof Error ? e.name : "");
  }
  // Either way the message has arrived somewhere. Only when both failed is the visitor asked to try again.
  return say(saved || emailed ? 204 : 500);
}
`,
  "hours.ts": `/**
 * Opening hours: is the business open right now, and when does that change?
 * Everything is worked out on the business's own clock (its time zone), wherever the visitor is.
 */

/** "09:00" to "17:00". An end at or before the start is the next morning; the same time twice is 24 hours. */
export type Range = { from: string; to: string };
/** A holiday or other exception, for one day or from \`date\` through \`until\`. No ranges = closed. */
export type SpecialDay = { date: string; until?: string; label: string; yearly?: boolean; ranges: Range[] };
export type Hours = {
  /** IANA name, like "Europe/Belgrade". */
  timeZone: string;
  /** Monday first; each day has any number of ranges, none = closed. */
  week: Range[][];
  special: SpecialDay[];
};

/** A moment on the business's clock. \`inDays\` counts from its today. */
export type Moment = { inDays: number; date: string; minutes: number };
/** \`until\`: when it closes (null = not in the coming week). \`next\`: when it opens (null = nothing planned). */
export type Status = { open: boolean; until: Moment | null; next: Moment | null };

const DAY = 1440;

/** The date and minutes since midnight in a time zone. */
export function clockIn(timeZone: string, now: Date): { date: string; minutes: number } {
  const parts: Record<string, string> = {};
  const format = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  for (const p of format.formatToParts(now)) parts[p.type] = p.value;
  return { date: parts.year + "-" + parts.month + "-" + parts.day, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

export function addDays(date: string, n: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 0 = Monday. */
export const weekdayOf = (date: string): number => (new Date(date + "T00:00:00Z").getUTCDay() + 6) % 7;

/** Minutes since midnight, or null for something that isn't a time. "24:00" is midnight at the end of the day. */
export function toMinutes(time: string): number | null {
  const m = /^(\\d{1,2}):(\\d{2})$/.exec(time.trim());
  if (!m || Number(m[2]) > 59) return null;
  const n = Number(m[1]) * 60 + Number(m[2]);
  return n <= DAY ? n : null;
}

/** The exception that covers a date. One for that very year wins over one that repeats. */
export function specialOn(special: SpecialDay[], date: string): SpecialDay | null {
  const covers = (s: SpecialDay) => {
    if (!s.date) return false;
    const end = s.until || s.date;
    if (!s.yearly) return s.date <= date && date <= end;
    const [d, a, z] = [date.slice(5), s.date.slice(5), end.slice(5)];
    // Over New Year, the end comes before the start.
    return a <= z ? a <= d && d <= z : d >= a || d <= z;
  };
  return special.find((s) => !s.yearly && covers(s)) || special.find((s) => s.yearly && covers(s)) || null;
}

export function rangesOn(h: Hours, date: string): Range[] {
  const s = specialOn(h.special, date);
  return s ? s.ranges : h.week[weekdayOf(date)] || [];
}

export function statusAt(h: Hours, now: Date): Status {
  const { date, minutes } = clockIn(h.timeZone, now);
  // Every opening from yesterday (it may run past midnight) to a year ahead, in minutes from today's midnight.
  const spans: { from: number; to: number }[] = [];
  for (let day = -1; day <= 366; day++) {
    for (const r of rangesOn(h, addDays(date, day))) {
      const from = toMinutes(r.from);
      const to = toMinutes(r.to);
      if (from === null || to === null) continue;
      spans.push({ from: day * DAY + from, to: day * DAY + (to > from ? to : to + DAY) });
    }
  }
  spans.sort((a, b) => a.from - b.from);
  const moment = (m: number): Moment => {
    const inDays = Math.floor(m / DAY);
    return { inDays, date: addDays(date, inDays), minutes: m - inDays * DAY };
  };
  let end: number | null = null;
  for (const s of spans) {
    // Ranges that touch (until 24:00, then from 00:00) are one opening.
    if (end === null ? s.from <= minutes && minutes < s.to : s.from <= end) end = Math.max(end === null ? s.to : end, s.to);
  }
  if (end !== null) return { open: true, until: end - minutes > 7 * DAY ? null : moment(end), next: null };
  const next = spans.find((s) => s.from > minutes);
  return { open: false, until: null, next: next ? moment(next.from) : null };
}

/** "17:00", or "5 PM" on a 12-hour clock. */
export function showTime(minutes: number, clock: "24" | "12"): string {
  const m = minutes % DAY;
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, "0");
  if (clock === "24") return String(h).padStart(2, "0") + ":" + mm;
  return (h % 12 || 12) + (m % 60 ? ":" + mm : "") + (h < 12 ? " AM" : " PM");
}

/** A day's hours in words: "09:00 – 13:00, 17:00 – 22:00", or the word for closed or open all day. */
export function showRanges(ranges: Range[], clock: "24" | "12", words: { closedDay: string; allDay: string }): string {
  const out: string[] = [];
  for (const r of ranges) {
    const from = toMinutes(r.from);
    const to = toMinutes(r.to);
    if (from === null || to === null) continue;
    if (from % DAY === to % DAY) return words.allDay;
    out.push(showTime(from, clock) + " – " + showTime(to, clock));
  }
  return out.length ? out.join(", ") : words.closedDay;
}

/** Exceptions that apply today or in the next \`days\` days, soonest first, with the dates they fall on this time. */
export function upcoming(special: SpecialDay[], today: string, days: number): { day: SpecialDay; from: string; to: string; now: boolean }[] {
  const out: { day: SpecialDay; from: string; to: string; now: boolean }[] = [];
  for (const s of special) {
    if (!s.date) continue;
    const length = Math.round((Date.parse(s.until || s.date) - Date.parse(s.date)) / 86400000);
    const years = s.yearly ? [-1, 0, 1].map((n) => Number(today.slice(0, 4)) + n + s.date.slice(4)) : [s.date];
    for (const from of years) {
      if (Number.isNaN(Date.parse(from))) continue;
      const to = addDays(from, Math.max(0, length));
      if (to >= today && from <= addDays(today, days)) {
        out.push({ day: s, from, to, now: from <= today });
        break;
      }
    }
  }
  return out.sort((a, b) => (a.from < b.from ? -1 : 1));
}
`,
  "search.ts": `/** Finds things on the site. The list of what can be found (search.json) is made when the site is published. */

export type Entry = {
  /** The CMS collection it comes from; left out for pages. */
  s?: string;
  title: string;
  /** Its page's address. */
  href: string;
  /** Where it belongs, shown above the title: "Blog". */
  kind?: string;
  summary?: string;
  picture?: string;
  /** Its other words: one line per paragraph. */
  text?: string;
  /** It has no page of its own: the address is the page that shows it among others. */
  part?: boolean;
};

/** A stretch of text; \`hit\` when it is what was searched for. */
export type Piece = { t: string; hit?: boolean };
export type Result = { entry: Entry; title: Piece[]; about: Piece[]; /** With the exact place on the page, for browsers that can go there. */ href: string };

/** Cyrillic and letters without a plain form, so "Đorđe", "Ђорђе" and "djordje" find each other. */
export const LETTERS: Record<string, string> = Object.fromEntries(
  "а:a б:b в:v г:g д:d ђ:dj е:e ж:z з:z и:i ј:j к:k л:l љ:lj м:m н:n њ:nj о:o п:p р:r с:s т:t ћ:c у:u ф:f х:h ц:c ч:c џ:dz ш:s đ:dj ß:ss ł:l ø:o æ:ae œ:oe".split(" ").map((p) => p.split(":")),
);

const plain = (ch: string) => LETTERS[ch] ?? ch.normalize("NFD").replace(/[\\u0300-\\u036f]/g, "");
/** Lower case, in plain Latin letters. */
export const fold = (s: string) => s.toLowerCase().replace(/[^\\u0000-\\u007f]/g, plain);

const isLetter = (c: string | undefined) => !!c && /[\\p{L}\\p{N}]/u.test(c);
export const wordsOf = (query: string) => [...new Set(fold(query).split(/[^\\p{L}\\p{N}]+/u).filter(Boolean))];

/** Where \`word\` is in folded text: at the start of a word if it can be, else inside one. -1 when it isn't there. */
function place(text: string, word: string): { at: number; start: boolean } {
  let inside = -1;
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1)) {
    if (!isLetter(text[i - 1])) return { at: i, start: true };
    if (inside < 0) inside = i;
  }
  // A few letters inside other words would match nearly everything.
  return word.length > 2 && inside >= 0 ? { at: inside, start: false } : { at: -1, start: false };
}

/** The word, and for a longer one its beginning, so "shoes" finds "shoe" and "cipela" finds "cipele". */
const forms = (word: string) => [word, ...(word.length > 4 ? [word.slice(0, -1)] : []), ...(word.length > 6 ? [word.slice(0, -2)] : [])];

type Ready = { entry: Entry; title: string; summary: string; text: string };
/** Does the work that is the same for every search once. */
export const prepare = (entries: Entry[]): Ready[] => entries.map((entry) => ({ entry, title: fold(entry.title), summary: fold(entry.summary ?? ""), text: fold(entry.text ?? "") }));

/** How well one word fits, and the form of it that was found; 0 when it isn't there. */
function rate(r: Ready, word: string): { score: number; form: string } {
  for (const [i, form] of forms(word).entries()) {
    const less = i ? 0.5 : 1;
    const [title, summary, text] = [r.title, r.summary, r.text].map((t) => place(t, form));
    // The end of a word is only left off at its start: "shoe", not "horseshoe".
    const ok = (p: { at: number; start: boolean }) => p.at >= 0 && (p.start || !i);
    const score = ok(title) ? (title.start ? 12 : 6) : ok(summary) ? (summary.start ? 4 : 2) : ok(text) ? (text.start ? 3 : 1) : 0;
    if (score) return { score: score * less, form };
  }
  return { score: 0, form: "" };
}

/** What has every word of the query, best first. */
export function search(list: Ready[], query: string, jump = true): Result[] {
  const words = wordsOf(query);
  if (!words.length) return [];
  const whole = fold(query).trim().replace(/\\s+/g, " ");
  return list
    .flatMap((r) => {
      const found = words.map((w) => rate(r, w));
      if (found.some((f) => !f.score)) return [];
      const phrase = r.title.startsWith(whole) ? 10 : words.length > 1 && (r.title.includes(whole) || r.text.includes(whole)) ? 5 : 0;
      return [{ r, forms: found.map((f) => f.form), score: found.reduce((n, f) => n + f.score, phrase) }];
    })
    .sort((a, b) => b.score - a.score)
    .map(({ r, forms }) => result(r.entry, forms, jump));
}

/** Folded text, with where each of its letters is in the text as written. */
function mapped(s: string): { text: string; at: number[] } {
  let text = "";
  const at: number[] = [];
  let i = 0;
  for (const ch of s) {
    const f = fold(ch);
    for (let k = 0; k < f.length; k++) at.push(i);
    text += f;
    i += ch.length;
  }
  at.push(s.length);
  return { text, at };
}

/** Where the words are in a text as written, in order and without overlaps. */
function hits(s: string, words: string[]): [number, number][] {
  const { text, at } = mapped(s);
  const all: [number, number][] = [];
  for (const w of words) {
    const first = place(text, w);
    if (first.at < 0) continue;
    for (let i = first.at; i >= 0; i = text.indexOf(w, i + w.length)) if (!first.start || !isLetter(text[i - 1])) all.push([at[i], at[i + w.length]]);
  }
  all.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  return all.filter((h, i) => h[1] > h[0] && !all.slice(0, i).some((g) => g[1] > h[0]));
}

function pieces(s: string, marks: [number, number][]): Piece[] {
  const out: Piece[] = [];
  let from = 0;
  for (const [a, b] of marks) {
    if (a > from) out.push({ t: s.slice(from, a) });
    out.push({ t: s.slice(a, b), hit: true });
    from = b;
  }
  if (from < s.length) out.push({ t: s.slice(from) });
  return out;
}

const SHOWN = 150;

function result(entry: Entry, words: string[], jump: boolean): Result {
  const title = hits(entry.title, words);
  const lines = (entry.text ?? "").split("\\n").filter(Boolean);
  const has = (s: string) => words.filter((w) => place(fold(s), w).at >= 0).length;
  const inTitle = has(entry.title) === words.length;

  // The line with the most of the words; the summary wins a tie.
  let best = -1;
  let most = has(entry.summary ?? "");
  if (!inTitle || !entry.summary) lines.forEach((l, i) => ((n) => n > most && ((best = i), (most = n)))(has(l)));
  const all = lines.join(" · ");
  let about = !entry.summary && all.length < 75 ? all : best >= 0 ? lines[best] : entry.summary || lines[0] || "";
  // A heading or a price says little by itself.
  if (about !== all && (best >= 0 || !entry.summary)) for (let i = Math.max(best, 0) + 1; i < lines.length && about.length < 60; i++) about += " · " + lines[i];

  let from = 0;
  const first = hits(about, words)[0]?.[0] ?? 0;
  if (first > 70) from = about.indexOf(" ", first - 50) + 1;
  let to = about.length;
  if (to - from > SHOWN) to = Math.max(about.lastIndexOf(" ", from + SHOWN), from + SHOWN - 30);
  const cut = (from ? "…" : "") + about.slice(from, to) + (to < about.length ? "…" : "");

  const goal = !jump || entry.href.includes("#") ? "" : entry.part ? entry.title : best >= 0 && !inTitle ? around(lines[best], words) : "";
  return { entry, title: pieces(entry.title, title), about: pieces(cut, hits(cut, words)), href: entry.href + (goal ? "#:~:text=" + encodeURIComponent(goal).replace(/-/g, "%2D") : "") };
}

/** The first word found and the few after it, whole, as they are on the page. */
function around(line: string, words: string[]): string {
  let from = hits(line, words)[0]?.[0] ?? 0;
  while (isLetter(line[from - 1])) from--;
  return /^\\S+(?: \\S+){0,3}/.exec(line.slice(from))?.[0] ?? "";
}
`,
  "time-left.ts": `/** The countdown's sums and words, apart from the component so they can be tested. */

export type Unit = "days" | "hours" | "minutes" | "seconds";
export const UNITS: Unit[] = ["days", "hours", "minutes", "seconds"];
const MS: Record<Unit, number> = { days: 86400000, hours: 3600000, minutes: 60000, seconds: 1000 };

/**
 * What is left, from days down to the smallest unit shown. That one is rounded up, so the last day of a
 * countdown in days says 1, and it only reads 0 when the time has come.
 */
export function timeLeft(ms: number, smallest: Unit): { unit: Unit; n: number }[] {
  let left = Math.ceil(Math.max(0, ms) / MS[smallest]) * MS[smallest];
  return UNITS.slice(0, UNITS.indexOf(smallest) + 1).map((unit) => {
    const n = Math.floor(left / MS[unit]);
    left -= n * MS[unit];
    return { unit, n };
  });
}

/** Milliseconds until the shown numbers change. */
export const untilChange = (ms: number, smallest: Unit): number => ms % MS[smallest] || MS[smallest];

/** "day" or "days", "dan" or "dana": the word that goes with a number in any language. */
export function unitWord(language: string, unit: Unit, n: number): string {
  const write = (locale: string) =>
    new Intl.NumberFormat(locale, { style: "unit", unit: unit.slice(0, -1), unitDisplay: "long" })
      .formatToParts(n)
      .filter((p) => p.type === "unit")
      .map((p) => p.value)
      .join("");
  try {
    return write(language);
  } catch {
    return write("en");
  }
}
`,
  "use-consent.ts": `import { useEffect, useState } from "react";

/** "consent": loads once the visitor allows it in the cookie banner, or asks for it here. "click": only when asked here. */
export type Wait = "no" | "consent" | "click";

function allowed(version: number): boolean {
  try {
    const c = JSON.parse(localStorage.getItem("site-consent") || "null");
    return !!c && c.v === version && c.external === true;
  } catch {
    return false;
  }
}

/** Whether something from another service may load by itself. \`version\` is the cookie banner's: older choices don't count. */
export function useConsent(wait: Wait, version: number): boolean {
  const [agreed, setAgreed] = useState(false);
  useEffect(() => {
    if (wait !== "consent") return;
    setAgreed(allowed(version));
    const onChoice = (e: Event) => setAgreed(!!(e as CustomEvent<{ external?: boolean }>).detail?.external);
    window.addEventListener("site-consent", onChoice);
    return () => window.removeEventListener("site-consent", onChoice);
  }, [wait, version]);
  return wait === "no" || (wait === "consent" && agreed);
}
`,
} as const;
