"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

/** `href` "" is the title of the links under it; `sub` is one of those. */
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
