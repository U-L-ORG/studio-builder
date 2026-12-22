"use client";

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
    l.style.minWidth = `${Math.min(right - left, to - from)}px`;
    l.style.maxWidth = `${to - from}px`;
    l.style.maxHeight = "";
    const below = height - bottom - GAP - EDGE;
    const above = top - GAP - EDGE;
    const up = l.offsetHeight > below && above > below;
    l.style.maxHeight = `${Math.max(80, up ? above : below)}px`;
    const x = align === "end" ? right - l.offsetWidth : align === "center" ? (left + right - l.offsetWidth) / 2 : left;
    l.style.left = `${Math.max(from, Math.min(x, to - l.offsetWidth))}px`;
    l.style.top = `${up ? top - GAP - l.offsetHeight : bottom + GAP}px`;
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
