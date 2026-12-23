"use client";

import type { Block } from "@/lib/schema";
import { LOOK_CSS, cornerButton, cornerSettings, looksOn, otherLook, otherTheme, ownLook, switchSettings, switchStyle } from "@/lib/looks";
import { THEME_COLOR_LABELS, type ThemeColorKey } from "@/lib/theme";
import { pageTheme } from "@/lib/page-color";
import { useEditor } from "@/store/editor";
import { useProject, useSite } from "@/store/project";
import { useUi } from "@/store/ui";
import LookSwitch from "@/site/LookSwitch";
import { Icon } from "./icons";

/** The light/dark switch for visitors: the block, the corner button, and its settings in the Brand kit. See lib/looks.ts. */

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

/** Preview's corner button. */
export function CornerSwitch() {
  const project = useProject((s) => s.project);
  const canvas = useCanvasLook();
  if (!cornerButton(project)) return null;
  return (
    <>
      <LookSwitch {...cornerSettings(project)} {...canvas} />
      <Css />
    </>
  );
}

/** In the canvas bar, while visitors can switch: shows the page in its other look. */
export function LookButton() {
  const on = useProject((s) => !!cornerButton(s.project));
  const placed = useEditor((s) => looksOn(useProject.getState().project, [s.page.root]));
  const { look, onLook } = useCanvasLook();
  if (!on && !placed) return null;
  const next = look === "dark" ? "light" : "dark";
  return (
    <button className="sb-icon-btn" aria-label={`Show the ${next} look`} title={`Show the ${next} look`} onClick={onLook}>
      <Icon name={next === "dark" ? "moon" : "sun"} size={17} />
    </button>
  );
}

const KEYS = Object.keys(THEME_COLOR_LABELS) as ThemeColorKey[];

/** The Brand kit's section. `Row` is its colour row. */
export function LookSettings({ Row }: { Row: React.ComponentType<{ label: string; value: string; onChange: (v: string) => void }> }) {
  const project = useProject((s) => s.project);
  const root = useEditor((s) => s.page.root);
  const { updateSettings, updateTheme } = useProject.getState();
  const { look, onLook } = useCanvasLook();
  const { theme } = project;
  const set = { button: "off" as const, start: "site" as const, ...project.settings.look };
  const change = (patch: Partial<typeof project.settings.look & object>) => updateSettings({ look: { ...set, ...patch } });
  const name = otherLook(theme);
  const colors = pageTheme(otherTheme(theme)).colors;
  const own = theme.otherColors ?? {};
  const here = looksOn(project, [root]);
  return (
    <section className="sb-section">
      <h3 className="sb-section-title">Dark and light look</h3>
      <p className="sb-hint" style={{ margin: 0 }}>Lets visitors switch the site between light and dark. Turn on the button here, or put a Dark/light switch from Add in your header.</p>
      <label className="sb-field">
        <span>Button on every page</span>
        <select value={set.button} onChange={(e) => change({ button: e.target.value as typeof set.button })}>
          <option value="off">Off</option>
          <option value="left">Left corner</option>
          <option value="right">Right corner</option>
        </select>
      </label>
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
