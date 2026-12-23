import type { CSSProperties } from "react";
import { layoutCells, migrateSection, sectionFrame, settleSection, shownCells } from "./cells";
import { clickAction } from "./data/app";
import { dropdownOptions, isDropdown } from "./dropdown";
import type { Block, Breakpoint, Cell } from "./schema";
import { buttonStyle, num, str, styleOf, textStyle } from "./styles";
import type { SiteTheme } from "./theme";
import { hiddenAt } from "./tree";

/**
 * The full-screen menu: a menu button whose links open over the whole screen, made for phones.
 * The behaviour is in src/site/FullMenu.tsx, drawn by Preview and copied into the export.
 * `moveLinksToMenu` turns a header's own links into one, so nothing has to be typed again.
 */

/** `sub`: smaller, under the link before it. A link without an address is the title of the ones under it. */
export type MenuLink = { label: string; href: string; newTab: boolean; sub: boolean };

/** The menu's links that have a label; one without is still being written. */
export function menuLinks(b: Block): MenuLink[] {
  const list = Array.isArray(b.props.items) ? b.props.items : [];
  const links = list
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({ label: str(x.label).trim(), href: str(x.href).trim(), newTab: x.newTab === true, sub: x.sub === true }))
    .filter((x) => x.label);
  return links.map((x, i) => {
    const isTitle = !x.sub && links[i + 1]?.sub && (!x.href || x.href === "#");
    return { ...x, href: isTitle ? "" : x.href || "#" };
  });
}

export const menuCta = (b: Block) => ({ label: str(b.props.ctaLabel).trim(), href: str(b.props.ctaHref).trim() || "#" });

export const menuIcon = (b: Block): "three" | "two" | "dots" => (b.props.icon === "two" || b.props.icon === "dots" ? b.props.icon : "three");

/** The logo block drawn inside the menu, or null when it is turned off. */
export const menuLogo = (b: Block): Block | null =>
  b.props.logo === false ? null : { ...b, type: "logo", props: { version: b.props.look === "page" || !b.props.look ? str(b.props.pageLogo, "main") : "dark", height: 34, align: "start", style: {} } };

/** The menu button: 44px or more to tap, in the header's text colour. */
export function menuButtonStyle(b: Block, theme: SiteTheme): CSSProperties {
  const filled = !!styleOf(b).bg;
  return {
    border: 0,
    background: "transparent",
    cursor: "pointer",
    minWidth: 44,
    gap: 10,
    ...buttonStyle({ ...b, props: { ...b.props, variant: "text", fullWidth: false } }, theme),
    textDecoration: "none",
    padding: filled ? "0 12px" : "0 10px",
  };
}

const LOOKS: Record<string, CSSProperties> = {
  dark: { "--fm-bg": "var(--site-dark)", "--fm-fg": "var(--site-onDark)" } as CSSProperties,
  accent: { "--fm-bg": "var(--site-accent)", "--fm-fg": "var(--site-onAccent)" } as CSSProperties,
};

/** What a block changes on its menu; the rest is in MENU_CSS. */
export function menuPanelStyle(b: Block): CSSProperties {
  const { fontFamily } = textStyle(styleOf(b), false);
  return { ...(fontFamily ? ({ "--fm-font": fontFamily } as CSSProperties) : {}), ...LOOKS[str(b.props.look)] };
}

export const MENU_CSS = `.full-menu {
  --fm-bg: var(--site-background);
  --fm-fg: var(--site-text);
  --fm-font: var(--site-font-heading);
  container-type: inline-size;
  flex-direction: column;
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--fm-bg);
  color: var(--fm-fg);
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  font-weight: 400;
  line-height: 1.4;
  letter-spacing: normal;
  text-transform: none;
  text-align: start;
}
dialog.full-menu {
  position: fixed;
  inset: 0;
  width: 100%;
  max-width: none;
  height: 100%;
  max-height: none;
  display: none;
}
dialog.full-menu[open] {
  display: flex;
}
.full-menu-top {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 76px;
  padding: 16px 16px 16px 24px;
  box-sizing: border-box;
}
.full-menu-logo {
  --fg: var(--fm-fg);
  min-width: 0;
}
.full-menu-close {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: 0 0 0 auto;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--fm-fg) 10%, transparent);
  color: inherit;
  cursor: pointer;
}
.full-menu svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}
.full-menu ul {
  margin: auto 0;
  padding: 8px 24px 24px;
  list-style: none;
}
.full-menu[data-align="center"] ul {
  text-align: center;
}
.full-menu li {
  margin: 0;
}
.full-menu li > * {
  display: block;
  padding: 0.22em 0;
  color: inherit;
  font-family: var(--fm-font);
  font-size: clamp(28px, 9cqi, 48px);
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: -0.01em;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.full-menu[data-many] li > * {
  font-size: clamp(22px, 6.5cqi, 34px);
}
.full-menu li[data-sub] > * {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 4px 0;
  box-sizing: border-box;
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 1.1);
  font-weight: 500;
  letter-spacing: normal;
  opacity: 0.82;
}
.full-menu[data-align="center"] li[data-sub] > * {
  justify-content: center;
}
.full-menu li[data-sub] + li:not([data-sub]) {
  margin-top: 12px;
}
.full-menu a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.18em;
}
.full-menu :is(a, button):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}
.full-menu-foot {
  display: grid;
  flex: none;
  gap: 16px;
  padding: 0 24px max(24px, env(safe-area-inset-bottom));
}
.full-menu-foot a {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: 8px 20px;
  box-sizing: border-box;
  max-width: 420px;
  border-radius: var(--site-radius);
  background: var(--fm-fg);
  color: var(--fm-bg);
  font-weight: 600;
  text-align: center;
  text-decoration: none;
}
.full-menu-foot a:focus-visible {
  outline-color: var(--fm-fg);
}
.full-menu-foot p {
  margin: 0;
  white-space: pre-line;
  opacity: 0.8;
}
.full-menu[data-align="center"] .full-menu-foot {
  text-align: center;
}
.full-menu[data-align="center"] .full-menu-foot a {
  width: 100%;
  margin: 0 auto;
}
@media (prefers-reduced-motion: no-preference) {
  dialog.full-menu {
    opacity: 0;
    transition: opacity 200ms ease, display 200ms allow-discrete, overlay 200ms allow-discrete;
  }
  dialog.full-menu[open] {
    opacity: 1;
  }
  @starting-style {
    dialog.full-menu[open] {
      opacity: 0;
    }
  }
  dialog.full-menu[open] li {
    animation: full-menu-in 420ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
    animation-delay: calc(60ms + var(--i, 0) * 35ms);
  }
}
@keyframes full-menu-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
}`;

// ---------- From a header's own links ----------

type Found = { items: MenuLink[]; cta: { label: string; href: string } | null; /** The blocks these came from. */ used: string[] };
/** The address of a page, for buttons whose action opens one. */
type RouteOf = (pageId: string) => string | undefined;

const RICH_LINK = /\[([^\]]+)\]\(([^()\s]+)\)/g;

/** A text block that is only links ("[Work](/work) [About](/about)"), or only a few words set apart like a menu. */
function linksOfText(b: Block): MenuLink[] {
  const text = str(b.props.text);
  const found = [...text.matchAll(RICH_LINK)].map((m) => ({ label: m[1].replace(/[*_]/g, ""), href: m[2], newTab: false, sub: false }));
  if (found.length) return text.replace(RICH_LINK, "").replace(/[\s·|/,•-]+/g, "") ? [] : found;
  const words = text.split(/\s{2,}|\s*[·|•]\s*/).map((w) => w.trim()).filter(Boolean);
  return words.length > 1 && words.every((w) => w.length <= 24) ? words.map((label) => ({ label, href: "#", newTab: false, sub: false })) : [];
}

/** The links a header shows on desktop, in reading order; its first filled or outlined button is kept apart. */
export function headerLinks(section: Block, routeOf: RouteOf = () => undefined): Found {
  const out: Found = { items: [], cta: null, used: [] };
  const visit = (b: Block): boolean => {
    if (b.hidden || b.locked || hiddenAt(b, "desktop")) return false;
    if (isDropdown(b)) {
      const options = dropdownOptions(b);
      if (!options.length) return false;
      out.items.push({ label: str(b.props.label, "Menu"), href: "", newTab: false, sub: false }, ...options.map((o) => ({ ...o, sub: true })));
    } else if (b.type === "button") {
      const action = clickAction(b);
      const href = action.effects?.length ? undefined : action.kind === "link" ? str(b.props.href, "#") : action.kind === "navigate" ? routeOf(action.page) : undefined;
      const label = str(b.props.label).trim();
      if (href === undefined || !label) return false;
      if (!out.cta && b.props.variant !== "text") out.cta = { label, href };
      else out.items.push({ label, href, newTab: b.props.newTab === true, sub: false });
    } else if (b.type === "text") {
      const links = linksOfText(b);
      if (!links.length) return false;
      out.items.push(...links);
    } else if (b.children.length) {
      // A group goes as a whole once nothing else is left in it.
      const mine = b.children.map(visit);
      if (!mine.every(Boolean)) return false;
    } else return false;
    out.used.push(b.id);
    return true;
  };
  const cells = layoutCells(section, "desktop");
  const at = (b: Block) => cells.get(b.id) ?? { row: 0, col: 0 };
  [...section.children].sort((a, b) => at(a).row - at(b).row || at(a).col - at(b).col).forEach(visit);
  return out;
}

/** Whether "Phone menu" is offered for a section: it has links to move, and no menu yet. */
export const canHaveMenu = (section: Block): boolean =>
  section.type === "section" && !section.locked && !section.children.some((c) => c.type === "mobileMenu") && headerLinks(section).items.length > 1;

const hideOn = (b: Block, on: Breakpoint[]): Block => ({ ...b, visibility: { ...b.visibility, hiddenOn: [...new Set([...(b.visibility?.hiddenOn ?? []), ...on])] } });

/**
 * The header with its links moved into `menu` (a new block, or one of its own) on phones, and on tablets too with
 * `tablet`. Bigger screens keep the links. On phones the logo and the menu button share a row, and what is left follows.
 * Null when there are no links to move.
 */
export function moveLinksToMenu(input: Block, menu: Block, tablet: boolean, routeOf?: RouteOf): Block | null {
  const section = migrateSection(input);
  const { items, cta, used } = headerLinks(section, routeOf);
  if (!items.length) return null;
  const small: Breakpoint[] = tablet ? ["tablet", "mobile"] : ["mobile"];
  const gone = new Set(used);
  const isBrand = (c: Block) => c.type === "logo" || c.type === "heading";
  const seen = section.children.filter((c) => !c.hidden && !hiddenAt(c, "mobile") && !gone.has(c.id) && c.id !== menu.id);
  const brand = seen.find((c) => c.type === "logo") ?? seen.find(isBrand);

  const before = layoutCells(section, "mobile");
  const line = brand ? before.get(brand.id)! : { col: 1, row: 1, w: 4, h: 1 };
  const logoCell: Cell = { col: 1, row: line.row, w: 4, h: line.h };
  const menuCell: Cell = { col: 5, row: line.row, w: 2, h: line.h };
  const inLine = (c: Cell) => c.row < line.row + line.h && line.row < c.row + c.h;

  const desk = layoutCells(section, "desktop");
  const frame = sectionFrame(section);
  const row = brand ? desk.get(brand.id)! : { row: 1, h: 1 };
  // Against the right side, one column in, where headers keep their button.
  const w = Math.min(2, frame.w);
  const beside: Cell = { col: Math.max(frame.col, frame.col + frame.w - w - 1), row: row.row, w, h: row.h };

  const button: Block = {
    ...menu,
    props: { ...menu.props, items, ctaLabel: cta?.label ?? "", ctaHref: cta?.href ?? "#", align: "end" },
    visibility: { ...menu.visibility, hiddenOn: tablet ? ["desktop"] : ["desktop", "tablet"] },
    place: { ...menu.place, desktop: menu.place?.desktop ?? beside, tablet: beside, mobile: menuCell },
  };

  const inGroups = (b: Block): Block => (gone.has(b.id) ? hideOn(b, small) : b.children.length ? { ...b, children: b.children.map(inGroups) } : b);
  const children = section.children.filter((c) => c.id !== menu.id).map((c) => {
    if (gone.has(c.id)) return hideOn(c, small);
    if (c === brand) return { ...c, props: { ...c.props, align: "start" }, place: { ...c.place, mobile: logoCell } };
    // An empty panel behind the logo is the bar itself, and stays there; anything else makes room.
    const isBar = (c.type === "card" || c.type === "stack") && !c.children.length;
    return c.place?.mobile && !isBar && inLine(before.get(c.id)!) ? { ...inGroups(c), place: { ...c.place, mobile: undefined } } : inGroups(c);
  });
  const next: Block = { ...section, props: { ...section.props, ...(num(section.props.mobileRows, 0) ? { mobileRows: 0 } : {}) }, children: [...children, button] };
  return settleSection(closeGaps(next));
}

/** Takes away the empty rows that hidden blocks leave on phones. */
function closeGaps(section: Block): Block {
  const cells = shownCells(section, layoutCells(section, "mobile"), "mobile");
  const taken = new Set([...cells.values()].flatMap((c) => Array.from({ length: c.h }, (_, i) => c.row + i)));
  const rows = [...taken].sort((a, b) => a - b);
  if (rows.every((r, i) => r === i + 1)) return section;
  return { ...section, children: section.children.map((c) => (cells.has(c.id) ? { ...c, place: { ...c.place, mobile: { ...cells.get(c.id)!, row: rows.indexOf(cells.get(c.id)!.row) + 1 } } } : c)) };
}
