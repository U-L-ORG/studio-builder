"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon } from "@/components/editor/icons";

/** A dialog that opens when it is mounted. */
export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    // showModal focuses the close button; start in the first field, else on the main answer.
    d.querySelector<HTMLElement>("input, select, [type=submit]")?.focus();
  }, []);
  return (
    <dialog ref={ref} className="sb-dialog" onClose={onClose} aria-labelledby={id}>
      <div className="sb-dialog-head">
        <h2 id={id}>{title}</h2>
        <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Close" onClick={() => ref.current?.close()}>
          <Icon name="x" size={14} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

/** One question with one answer: a name to type, or just a yes. Stays open and shows the reason if it fails. */
export function AskDialog({
  title,
  text,
  field,
  initial = "",
  action,
  danger,
  onSubmit,
  onClose,
  children,
}: {
  title: string;
  text?: string;
  field?: string;
  initial?: string;
  action: string;
  danger?: boolean;
  onSubmit: (value: string) => Promise<void>;
  onClose: () => void;
  children?: ReactNode;
}) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog title={title} onClose={onClose}>
      <form
        className="sb-stack"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            await onSubmit(value.trim());
            onClose();
          } catch (e) {
            setError((e as Error).message);
            setBusy(false);
          }
        }}
      >
        {text && <p className="sb-dialog-text">{text}</p>}
        {field && (
          <label className="sb-field">
            <span>{field}</span>
            <input required maxLength={80} value={value} onChange={(e) => setValue(e.target.value)} onFocus={(e) => e.target.select()} />
          </label>
        )}
        {children}
        {error && (
          <p className="sb-error" role="alert">
            {error}
          </p>
        )}
        <div className="sb-dialog-foot">
          <button type="button" className="sb-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={`sb-btn ${danger ? "sb-btn--danger" : "sb-btn--primary"}`} disabled={busy || (!!field && !value.trim())}>
            {busy ? "Working…" : action}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export type MenuItem = { label: string; icon?: string; danger?: boolean; checked?: boolean; disabled?: boolean; keys?: string; run: () => void } | "line";

/** A button that opens a list of actions. Arrow keys move, Escape closes. `beside` and `below`: opens there, out of any scrolling list or bar it sits in. */
export function Menu({ label, className, trigger, items, align = "left", beside, below, pressed }: { label: string; className: string; trigger: ReactNode; items: MenuItem[]; align?: "left" | "right"; beside?: boolean; below?: boolean; pressed?: boolean }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const buttons = () => [...(box.current?.querySelectorAll<HTMLButtonElement>("[role^=menuitem]:not(:disabled)") ?? [])];
  const [spot, setSpot] = useState<CSSProperties>();
  useLayoutEffect(() => {
    const list = box.current?.querySelector<HTMLElement>(".sb-menu");
    if (!open || !(beside || below) || !list) return;
    const at = box.current!.getBoundingClientRect();
    if (below) return setSpot({ position: "fixed", left: Math.max(8, Math.min(at.left, innerWidth - list.offsetWidth - 8)), top: at.bottom + 6 });
    setSpot({ position: "fixed", left: at.right + 6, top: Math.max(8, Math.min(at.top, innerHeight - list.offsetHeight - 8)), bottom: "auto" });
  }, [open, beside, below]);
  useEffect(() => {
    if (!open) return;
    const list = buttons();
    (list.find((b) => b.ariaChecked === "true") ?? list[0])?.focus();
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  return (
    <div
      ref={box}
      className="sb-menu-wrap"
      data-open={open || undefined}
      onBlur={(e) => e.relatedTarget && !box.current?.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => {
        if (!open) return;
        const list = buttons();
        const i = list.indexOf(document.activeElement as HTMLButtonElement);
        if (e.key === "ArrowDown") list[(i + 1) % list.length]?.focus();
        else if (e.key === "ArrowUp") list[(i - 1 + list.length) % list.length]?.focus();
        else if (e.key === "Escape") {
          setOpen(false);
          box.current?.querySelector("button")?.focus();
        } else return;
        e.preventDefault();
      }}
    >
      <button type="button" className={className} aria-label={label} data-on={pressed || undefined} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {trigger}
      </button>
      {open && (
        <div className="sb-menu" role="menu" aria-label={label} data-align={align} style={beside || below ? spot : undefined}>
          {items.map((it, i) =>
            it === "line" ? (
              <hr key={i} />
            ) : (
              <button
                key={it.label + i}
                type="button"
                role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={it.checked}
                data-danger={it.danger || undefined}
                disabled={it.disabled}
                onClick={() => {
                  setOpen(false);
                  it.run();
                }}
              >
                <span className="sb-menu-icon">{it.checked ? <Icon name="check" size={14} /> : it.icon ? <Icon name={it.icon} size={15} /> : null}</span>
                <span className="sb-menu-text">{it.label}</span>
                {it.keys && <kbd>{it.keys}</kbd>}
              </button>
            ),
          )}
        </div>
      )}
    </div>
  );
}
