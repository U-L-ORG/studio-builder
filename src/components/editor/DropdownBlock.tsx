"use client";

import type { CSSProperties, ReactNode } from "react";
import type { Block } from "@/lib/schema";
import { DROPDOWN_CSS, dropdownAlign, dropdownListStyle, dropdownOptions, dropdownStyle } from "@/lib/dropdown";
import { useSite } from "@/store/project";
import Dropdown from "@/site/Dropdown";
import { VarText } from "./SiteRuntime";

/** On the canvas the list sits in the button, so it doesn't take on the button's own lettering. */
const canvasList: CSSProperties = { position: "absolute", top: "calc(100% + 6px)", minWidth: "100%", maxWidth: 360, pointerEvents: "none", fontWeight: 400, fontStyle: "normal", letterSpacing: "normal", textTransform: "none" };

/** The Dropdown block, and a Button set to be one: the site's own component in Preview, a still picture of it on the canvas. */
export function DropdownBlock({ b, label, editable }: { b: Block; label: ReactNode; editable: boolean }) {
  const theme = useSite((p) => p.theme);
  const options = dropdownOptions(b);
  const align = dropdownAlign(b);
  const css = (
    <style href="sb-dropdown" precedence="default">
      {DROPDOWN_CSS}
    </style>
  );
  // The export leaves out a dropdown with nothing to open; so does Preview.
  if (!editable && !options.length) return null;
  if (!editable)
    return (
      <>
        <Dropdown className="sb-site-button" style={dropdownStyle(b, theme)} listStyle={dropdownListStyle(b)} align={align} inside="[data-page-root]" options={options.map((o) => ({ ...o, label: <VarText text={o.label} /> }))}>
          {label}
        </Dropdown>
        {css}
      </>
    );
  return (
    <>
      {/* Not a <button>: its label is edited in place, and a button takes the space key for itself. */}
      <span className="sb-site-button" data-dropdown="" style={{ ...dropdownStyle(b, theme), cursor: undefined, position: "relative" }}>
        {label}
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="m2.5 4.5 3.5 3.5 3.5-3.5" />
        </svg>
        {b.props.showInEditor === true && options.length > 0 && (
          // Clicks go through it, so the blocks under it can still be selected.
          <ul data-dropdown-list="" data-dropdown-canvas="" data-open="" style={{ ...canvasList, ...dropdownListStyle(b), ...(align === "end" ? { right: 0 } : align === "center" ? { left: "50%", transform: "translateX(-50%)" } : { left: 0 }) }}>
            {options.map((o, i) => (
              <li key={i}>
                <a>{o.label}</a>
              </li>
            ))}
          </ul>
        )}
      </span>
      {css}
    </>
  );
}
