"use client";

import { useMemo, useState, type CSSProperties } from "react";
import type { Block } from "@/lib/schema";
import { MENU_CSS, canHaveMenu, headerLinks, menuButtonStyle, menuCta, menuIcon, menuLinks, menuLogo, menuPanelStyle } from "@/lib/mobile-menu";
import { logoImgStyle, logoSrc, logoTextStyle, str } from "@/lib/styles";
import { findParent, hiddenAt } from "@/lib/tree";
import { siteWords } from "@/lib/words";
import { useMediaSrc } from "@/lib/assets";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useSite } from "@/store/project";
import FullMenu, { FullMenuPanel, MenuIcon } from "@/site/FullMenu";
import { Segmented } from "./controls";
import { Icon } from "./icons";
import { VarText } from "./SiteRuntime";

/** In Preview the menu (or search) covers the page's frame instead of the whole window. */
export function coverFrame(menu: HTMLDialogElement) {
  const page = menu.closest("[data-page-root]")?.parentElement;
  const area = menu.closest(".sb-canvas");
  if (!page || !area) return;
  const p = page.getBoundingClientRect();
  const a = area.getBoundingClientRect();
  // Under CSS zoom, places on screen are in other pixels than the menu's own.
  const zoom = (menu as { currentCSSZoom?: number }).currentCSSZoom || 1;
  const left = Math.max(p.left, a.left);
  const top = Math.max(p.top, a.top);
  Object.assign(menu.style, { inset: "auto", left: `${left / zoom}px`, top: `${top / zoom}px`, width: `${(Math.min(p.right, a.right) - left) / zoom}px`, height: `${(Math.min(p.bottom, a.bottom) - top) / zoom}px` });
}

/** The menu shown on the canvas hangs under its button, at a phone's width. */
const onCanvas: CSSProperties = { position: "absolute", top: "calc(100% + 6px)", width: "min(374px, 100cqi)", minHeight: 560, display: "flex", pointerEvents: "none", boxShadow: "0 12px 40px rgb(0 0 0 / 0.25)" };

/** The Full-screen menu block: the site's own component in Preview, a still picture of it on the canvas. */
export function MobileMenuBlock({ b, editable }: { b: Block; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const language = useSite((p) => p.settings.language);
  const words = siteWords(language);
  const items = menuLinks(b).map((x) => ({ ...x, label: editable ? x.label : <VarText text={x.label} /> }));
  const cta = menuCta(b);
  const label = str(b.props.label).trim();
  const align = b.props.menuAlign === "center" ? "center" : "start";
  const logo = menuLogo(b);
  const panel = { logo: logo && <MenuLogo b={logo} />, items, cta: cta.label ? cta : undefined, note: str(b.props.note).trim() || undefined, close: words.close };
  const css = (
    <style href="sb-full-menu" precedence="default">
      {MENU_CSS}
    </style>
  );
  // The export leaves out a menu with no links; so does Preview.
  if (!editable && !items.length) return null;
  if (!editable)
    return (
      <>
        <FullMenu className="sb-site-button" style={menuButtonStyle(b, theme)} menuStyle={menuPanelStyle(b)} icon={menuIcon(b)} name={label || words.menu} align={align} onShow={coverFrame} {...panel}>
          {label || undefined}
        </FullMenu>
        {css}
      </>
    );
  const side = b.props.align === "start" ? { left: 0 } : b.props.align === "end" ? { right: 0 } : { left: "50%", transform: "translateX(-50%)" };
  return (
    <>
      <span className="sb-site-button" style={{ ...menuButtonStyle(b, theme), cursor: undefined, position: "relative" }} role="img" aria-label={label || words.menu}>
        <MenuIcon icon={menuIcon(b)} />
        {label && <span>{label}</span>}
        {b.props.showInEditor === true && (
          // Clicks go through it, so the blocks under it can still be selected.
          <div inert className="full-menu" data-menu-canvas="" data-align={align} data-many={items.length > 7 ? "" : undefined} style={{ ...onCanvas, ...side, ...menuPanelStyle(b) }}>
            <FullMenuPanel {...panel} />
          </div>
        )}
      </span>
      {css}
    </>
  );
}

function MenuLogo({ b }: { b: Block }) {
  const theme = useSite((p) => p.theme);
  const { url } = useMediaSrc(logoSrc(b, theme));
  const name = theme.brandName || "Your brand";
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={name} style={logoImgStyle(b)} /> : <span style={logoTextStyle(b)}>{name}</span>;
}

const routeOf = (id: string) => usePages.getState().list.find((p) => p.id === id)?.route;

/** In the menu's settings: fills it with the links of the header it stands in, which then show on bigger screens only. */
export function MenuFromHeader({ b }: { b: Block }) {
  const section = useEditor((s) => findParent(s.page.root, b.id)?.parent);
  const count = useMemo(() => (section?.type === "section" ? headerLinks(section, routeOf).items.length : 0), [section]);
  const [tablet, setTablet] = useState(hiddenAt(b, "desktop") && !hiddenAt(b, "tablet"));
  if (!section || !count) return null;
  return (
    <div className="sb-field">
      <Segmented label="Replace the header's links on" value={tablet ? "both" : "phones"} disabled={b.locked} options={[{ value: "phones", label: "Phones" }, { value: "both", label: "Phones and tablets" }]} onChange={(v) => setTablet(v === "both")} />
      <button className="sb-btn" style={{ alignSelf: "flex-start" }} disabled={b.locked} onClick={() => useEditor.getState().menuFromHeader(section.id, { menu: b.id, tablet, routeOf })}>
        Use this header&apos;s links
      </button>
      <small className="sb-hint">Copies them into this menu and shows them only on bigger screens, where this menu is then hidden.</small>
    </div>
  );
}

/** In the quick bar of a header without a menu, and on phones also of the blocks in it: makes one in a click. */
export function PhoneMenuButton({ b }: { b: Block }) {
  const header = useEditor((s) => s.page.root.children.slice(0, 2).find((c) => c.id === b.id || (s.breakpoint === "mobile" && c.children.some((k) => k.id === b.id))));
  if (!header || !canHaveMenu(header)) return null;
  return (
    <button className="sb-quick-btn" data-labelled="" title="Puts the header's links in a full-screen menu on phones. Bigger screens keep them." onClick={() => useEditor.getState().menuFromHeader(header.id, { tablet: false, routeOf })}>
      <Icon name="mobileMenu" size={18} /> Phone menu
    </button>
  );
}
