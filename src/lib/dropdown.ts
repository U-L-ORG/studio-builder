import type { CSSProperties } from "react";
import type { Block } from "./schema";
import { buttonStyle, str, styleOf, textStyle } from "./styles";
import type { SiteTheme } from "./theme";

/**
 * Dropdowns: the Dropdown block, and a Button with "Dropdown" on. Both open a list of links (props.options).
 * A button keeps its own link and click action while it is a dropdown, so they are back when it is turned off.
 * The behaviour is in src/site/Dropdown.tsx, drawn by Preview and copied into the export.
 */
export type Option = { label: string; href: string; newTab: boolean };

export const isDropdown = (b: Block) => b.type === "dropdown" || (b.type === "button" && b.props.dropdown === true);

/** The options that have a label; one without is still being written. */
export function dropdownOptions(b: Block): Option[] {
  const list = Array.isArray(b.props.options) ? b.props.options : [];
  return list
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => ({ label: str(x.label).trim(), href: str(x.href).trim() || "#", newTab: x.newTab === true }))
    .filter((x) => x.label);
}

export const dropdownAlign = (b: Block): "start" | "center" | "end" => (b.props.listAlign === "center" || b.props.listAlign === "end" ? b.props.listAlign : "start");

/** The button: a Button block's look on a real <button>, with room for the arrow. */
export function dropdownStyle(b: Block, theme: SiteTheme): CSSProperties {
  return {
    border: 0,
    background: "transparent",
    cursor: "pointer",
    gap: "0.45em",
    ...buttonStyle(b, theme),
    // A menu entry; the arrow already says it opens.
    ...(b.type === "dropdown" && b.props.variant === "text" ? { textDecoration: "none" } : {}),
  };
}

/** What a block changes on its list; the rest is in DROPDOWN_CSS. */
export function dropdownListStyle(b: Block): CSSProperties {
  const { fontFamily } = textStyle(styleOf(b), false);
  return {
    ...(fontFamily ? { fontFamily } : {}),
    ...(b.props.listLook === "dark" ? { "--dd-bg": "var(--site-dark)", "--dd-fg": "var(--site-onDark)" } : {}),
  } as CSSProperties;
}

export const DROPDOWN_CSS = `[data-dropdown] > span {
  /* The arrow takes room; a short word moves over rather than breaking in two. */
  overflow-wrap: break-word;
}
[data-dropdown] > svg {
  flex: none;
  width: 0.8em;
  height: 0.8em;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 160ms ease;
}
[data-dropdown][aria-expanded="true"] > svg {
  transform: rotate(180deg);
}
[data-dropdown-list] {
  --dd-bg: var(--site-background);
  --dd-fg: var(--site-text);
  display: none;
  position: fixed;
  inset: auto;
  z-index: 40;
  box-sizing: border-box;
  width: max-content;
  height: auto;
  margin: 0;
  padding: 6px;
  overflow: auto;
  overscroll-behavior: contain;
  list-style: none;
  border: 1px solid color-mix(in srgb, var(--dd-fg) 14%, transparent);
  border-radius: min(var(--site-radius), 16px);
  background: var(--dd-bg);
  color: var(--dd-fg);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.18);
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.95);
  line-height: 1.4;
  text-align: start;
}
[data-dropdown-list][data-open] {
  display: block;
}
[data-dropdown-list]:popover-open {
  display: block;
}
[data-dropdown-list] > li {
  margin: 0;
}
[data-dropdown-list] a {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  min-height: 44px;
  padding: 8px 14px;
  border-radius: max(0px, min(var(--site-radius), 16px) - 6px);
  color: inherit;
  text-decoration: none;
}
[data-dropdown-list] a:is(:hover, :focus-visible) {
  background: color-mix(in srgb, var(--dd-fg) 9%, transparent);
}
[data-dropdown-list] a:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
@media (prefers-reduced-motion: no-preference) {
  [data-dropdown-list]:popover-open {
    animation: dropdown-in 140ms ease-out;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-dropdown] > svg {
    transition: none;
  }
}
@keyframes dropdown-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}`;
