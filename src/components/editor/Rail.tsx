"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Menu, type MenuItem } from "@/components/cloud/ui";
import { UiColorsDialog } from "@/components/UiColors";
import { useAppearance } from "@/lib/appearance";
import type { Panel } from "@/store/ui";
import { useUi } from "@/store/ui";
import { useEditor } from "@/store/editor";
import { Icon } from "./icons";
import { TemplateDialog } from "./Templates";
import { useExport } from "./use-export";
import { MANUAL_URL } from "@/lib/manual";

/** A panel the editor can open. `place`: at the top or bottom of the rail, in its More menu, or a button in the top bar. */
export type PanelDef = { id: Panel; label: string; icon: string; place: "rail" | "foot" | "more" | "bar" };

/** The named buttons down the left side. The open one again folds its panel away. */
export function Rail({ panels, panel, full, editable }: { panels: PanelDef[]; panel: Panel; full: boolean; editable: boolean }) {
  const closed = useUi((s) => s.drawerClosed);
  const { setPanel, closeDrawer } = useUi.getState();
  const button = (p: PanelDef) => {
    const on = panel === p.id && !closed;
    return (
      <button key={p.id} className="sb-rail-btn" aria-pressed={on} title={on && !full ? `Close ${p.label}` : undefined} onClick={() => (on ? (full ? setPanel("layers") : closeDrawer()) : setPanel(p.id))}>
        <Icon name={p.icon} size={23} />
        {p.label}
      </button>
    );
  };
  return (
    <nav className="sb-rail" aria-label="Panels">
      <div className="sb-rail-list">{panels.filter((p) => p.place === "rail").map(button)}</div>
      {panels.filter((p) => p.place === "foot").map(button)}
      <MoreMenu panels={panels.filter((p) => p.place === "more")} panel={panel} editable={editable} />
    </nav>
  );
}

/** What isn't needed all the time: templates, clearing the page, history, settings, export and how the builder looks. */
function MoreMenu({ panels, panel, editable }: { panels: PanelDef[]; panel: Panel; editable: boolean }) {
  const empty = useEditor((s) => s.page.root.children.length === 0);
  const [open, setOpen] = useState<"template" | "colors" | null>(null);
  const [theme, setTheme] = useAppearance();
  const { exporting, runExport } = useExport();
  const close = () => setOpen(null);
  const items: MenuItem[] = [
    ...(editable
      ? [
          { label: "Use a template…", icon: "blocks", run: () => setOpen("template") },
          {
            label: "Clear this page",
            icon: "trash",
            danger: true,
            disabled: empty,
            run: () => {
              if (confirm("Clear the canvas? Every element on this page will be removed. You can bring it back from Recent changes.")) useEditor.getState().clearCanvas();
            },
          },
          "line" as const,
        ]
      : []),
    ...panels.map((p) => ({ label: p.label, icon: p.icon, run: () => useUi.getState().setPanel(p.id) })),
    { label: exporting ? "Exporting…" : "Export project", icon: "download", disabled: exporting, run: () => void runExport() },
    "line",
    { label: "Help", icon: "help", run: () => window.open(MANUAL_URL, "_blank", "noopener") },
    { label: "Commands", icon: "search", keys: "⌘K", run: () => useUi.getState().setPalette(true) },
    { label: "Builder colours…", icon: "theme", run: () => setOpen("colors") },
    { label: theme === "dark" ? "Switch to light" : "Switch to dark", icon: theme === "dark" ? "sun" : "moon", run: () => setTheme(theme === "dark" ? "light" : "dark") },
  ];
  return (
    <>
      <Menu
        label="More"
        beside
        className="sb-rail-btn"
        pressed={panels.some((p) => p.id === panel)}
        trigger={
          <>
            <Icon name="more" size={23} />
            More
          </>
        }
        items={items}
      />
      {open === "template" && createPortal(<TemplateDialog onClose={close} />, document.body)}
      {open === "colors" && createPortal(<UiColorsDialog onClose={close} />, document.body)}
    </>
  );
}
