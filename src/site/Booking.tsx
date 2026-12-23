"use client";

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
