"use client";

import { useDeferredValue, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { prepare, search, type Entry, type Piece } from "./search";

export type SearchSettings = {
  look: "icon" | "word" | "field";
  /** The button's word, and its name for screen readers. */
  label: string;
  /** What the empty box says. */
  hint: string;
  /** `none`: "Nothing found for {q}"; `count`: "Results: {n}". */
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
