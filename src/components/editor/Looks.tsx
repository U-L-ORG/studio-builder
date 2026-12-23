"use client";

import type { Block } from "@/lib/schema";
import { LOOK_CSS, findSwitch, looksOn, otherLook, otherTheme, ownLook, switchSettings, switchStyle, type Corner } from "@/lib/looks";
import { THEME_COLOR_LABELS, type ThemeColorKey } from "@/lib/theme";
import { pageTheme } from "@/lib/page-color";
import { useEditor } from "@/store/editor";
import { useProject, useSite } from "@/store/project";
import { useUi } from "@/store/ui";
import LookSwitch from "@/site/LookSwitch";
import { Icon } from "./icons";

/** The light/dark switch for visitors: the block, and its settings in the Brand kit. See lib/looks.ts. */

const Css = () => (
  <style href="sb-look-switch" precedence="default">
    {LOOK_CSS}
  </style>
);

/** The look on the canvas, and changing it there. */
function useCanvasLook() {
  const theme = useProject((s) => s.project.theme);
  const other = useUi((s) => s.otherLook);
  return { look: other ? otherLook(theme) : ownLook(theme), onLook: () => useUi.getState().setOtherLook(!other) };
}

export function LookSwitchBlock({ b, editable }: { b: Block; editable: boolean }) {
  const project = useSite((p) => p);
  const canvas = useCanvasLook();
  return (
    <>
      <LookSwitch {...switchSettings(b, project)} {...canvas} onLook={editable ? () => {} : canvas.onLook} style={switchStyle(b, project.theme)} />
      <Css />
    </>
  );
}

/** In the canvas bar, while visitors can switch: shows the page in its other look. */
export function LookButton() {
  // Also while the other look is shown, so there is always a way back.
  const on = useUi((s) => s.otherLook);
  const placed = useEditor((s) => looksOn([s.page.root]));
  const { look, onLook } = useCanvasLook();
  if (!on && !placed) return null;
  const next = look === "dark" ? "light" : "dark";
  return (
    <button className="sb-icon-btn" aria-label={`Show the ${next} look`} title={`Show the ${next} look`} onClick={onLook}>
      <Icon name={next === "dark" ? "moon" : "sun"} size={17} />
    </button>
  );
}

const CORNERS: [Corner, string][] = [
  ["top-left", "Top left"],
  ["top-right", "Top right"],
  ["bottom-left", "Bottom left"],
  ["bottom-right", "Bottom right"],
];

/** Puts the switch in a corner of the page and brings it into view, selected. */
function toCorner(corner: Corner) {
  useEditor.getState().placeLookSwitch(corner);
  const [id] = useEditor.getState().selection;
  if (id) requestAnimationFrame(() => document.querySelector(`[data-block-id="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "center" }));
}

const KEYS = Object.keys(THEME_COLOR_LABELS) as ThemeColorKey[];

/** The Brand kit's section. `Row` is its colour row. */
export function LookSettings({ Row }: { Row: React.ComponentType<{ label: string; value: string; onChange: (v: string) => void }> }) {
  const project = useProject((s) => s.project);
  const root = useEditor((s) => s.page.root);
  const readOnly = useEditor((s) => s.readOnly);
  const { updateSettings, updateTheme } = useProject.getState();
  const { look, onLook } = useCanvasLook();
  const { theme } = project;
  const set = { start: "site" as const, ...project.settings.look };
  const change = (patch: Partial<typeof project.settings.look & object>) => updateSettings({ look: { ...set, ...patch } });
  const name = otherLook(theme);
  const colors = pageTheme(otherTheme(theme)).colors;
  const own = theme.otherColors ?? {};
  const here = looksOn([root]);
  const placed = findSwitch(root);
  return (
    <section className="sb-section">
      <h3 className="sb-section-title">Dark and light look</h3>
      <p className="sb-hint" style={{ margin: 0 }}>Lets visitors switch the site between light and dark. Pick a corner of this page for the switch, then drag it wherever you want.</p>
      <div className="sb-field" role="group" aria-label="Put the switch in a corner">
        <span>{placed ? "Move the switch to a corner" : "Add the switch in a corner"}</span>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          {CORNERS.map(([corner, label]) => (
            <button key={corner} className="sb-btn sb-btn--sm" disabled={readOnly || placed?.locked} onClick={() => toCorner(corner)}>
              {label}
            </button>
          ))}
        </div>
        {placed && <small className="sb-hint">It&apos;s an element on this page: click it on the canvas to change how it looks. For other pages, copy and paste it there. What a visitor picks counts for the whole site.</small>}
      </div>
      {(here || Object.keys(own).length > 0) && (
        <>
          <label className="sb-field">
            <span>A first visit starts with</span>
            <select value={set.start} onChange={(e) => change({ start: e.target.value as typeof set.start })}>
              <option value="site">This site&apos;s {ownLook(theme)} look</option>
              <option value="device">What the visitor&apos;s device uses</option>
            </select>
          </label>
          {here && (
            <button className="sb-btn sb-btn--sm" style={{ alignSelf: "flex-start" }} onClick={onLook}>
              Show the {look === "dark" ? "light" : "dark"} look on the canvas
            </button>
          )}
          <h4 className="sb-color-group">Colours of the {name} look</h4>
          {KEYS.map((k) => (
            <Row key={k} label={THEME_COLOR_LABELS[k]} value={colors[k]} onChange={(v) => updateTheme({ otherColors: { ...own, [k]: v } })} />
          ))}
          {Object.keys(own).length > 0 ? (
            <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => updateTheme({ otherColors: undefined })}>
              Back to automatic colours
            </button>
          ) : (
            <p className="sb-hint">Worked out from the site&apos;s own colours. Change any of them.</p>
          )}
          {name === "dark" && theme.logo && !theme.logoDark && <p className="sb-hint">Add a logo for dark backgrounds above, so it can be seen in the dark look.</p>}
        </>
      )}
    </section>
  );
}
