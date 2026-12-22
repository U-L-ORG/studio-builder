"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BLOCKS, PRESETS, makeBlock } from "@/lib/blocks";
import { SECTIONS } from "@/lib/sections";
import { pageName } from "@/lib/pages";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";
import { useUi, type Panel } from "@/store/ui";
import { addBelowSelection, buildSaved } from "./Library";
import { addSection } from "./SectionLibrary";
import { Icon } from "./icons";

type Command = { id: string; label: string; group: string; icon: string; keys?: string; run: () => void };

/** ⌘K: add blocks, open pages and panels, run editor actions, by typing. */
export function CommandPalette({ panels, editable }: { panels: { id: Panel; label: string; icon: string }[]; editable: boolean }) {
  const open = useUi((s) => s.palette);
  return open ? <Palette panels={panels} editable={editable} /> : null;
}

function Palette({ panels, editable }: { panels: { id: Panel; label: string; icon: string }[]; editable: boolean }) {
  const { setPalette, setPanel } = useUi.getState();
  const pages = usePages((s) => s.list);
  const project = useProject((s) => s.project);
  const selected = useEditor((s) => s.selection.length > 0);
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [q, setQ] = useState("");
  const [at, setAt] = useState(0);
  useEffect(() => dialog.current?.showModal(), []);

  const commands = useMemo<Command[]>(() => {
    const ed = useEditor.getState();
    const add = (id: string, label: string, icon: string, build: () => ReturnType<typeof makeBlock>): Command => ({ id, label, icon, group: "Add", run: () => addBelowSelection(build()) });
    return [
      ...pages.map((p) => ({ id: `page:${p.id}`, label: pageName(p), icon: "page", group: "Pages", keys: p.route, run: () => void usePages.getState().open(p.id) })),
      ...(editable
        ? [
            ...PRESETS.map((p) => add(`preset:${p.id}`, p.label, p.id, p.build)),
            { id: "sections", label: "Browse ready-made sections", icon: "section", group: "Add", run: () => useUi.getState().setSectionBrowser(true) },
            ...Object.values(BLOCKS).map((d) => add(`block:${d.type}`, d.label, d.type, () => makeBlock(d.type))),
            ...(["components", "presets"] as const).flatMap((k) => project[k].map((s) => add(`${k}:${s.id}`, s.name, k === "components" ? "component" : "bookmark", () => buildSaved(k, s)))),
            ...SECTIONS.map((s): Command => ({ id: `section:${s.id}`, label: `${s.kind}: ${s.label}`, icon: "section", group: "Add", run: () => addSection(s) })),
            { id: "undo", label: "Undo", icon: "history", group: "Actions", keys: "⌘Z", run: ed.undo },
            { id: "redo", label: "Redo", icon: "history", group: "Actions", keys: "⇧⌘Z", run: ed.redo },
            ...(selected
              ? [
                  { id: "dup", label: "Duplicate selection", icon: "copy", group: "Actions", keys: "⌘D", run: ed.duplicateSelected },
                  { id: "del", label: "Delete selection", icon: "trash", group: "Actions", keys: "⌫", run: ed.removeSelected },
                ]
              : []),
          ]
        : []),
      { id: "preview", label: "Preview", icon: "video", group: "Actions", run: () => ed.setPreview(true) },
      ...(["desktop", "tablet", "mobile"] as const).map((bp) => ({ id: `bp:${bp}`, label: `Show ${bp}`, icon: "section", group: "Actions", run: () => ed.setBreakpoint(bp) })),
      ...panels.map((p) => ({ id: `panel:${p.id}`, label: `Open ${p.label}`, icon: p.icon, group: "Go to", run: () => setPanel(p.id) })),
    ];
  }, [pages, project, panels, editable, selected, setPanel]);

  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = commands.filter((c) => words.every((w) => `${c.group} ${c.label} ${c.keys ?? ""}`.toLowerCase().includes(w)));
  const cur = Math.min(at, found.length - 1);
  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [cur, q]);
  const close = () => setPalette(false);
  const go = (c: Command | undefined) => {
    if (!c) return;
    close();
    c.run();
  };

  return (
    <dialog
      ref={dialog}
      className="sb-palette"
      aria-label="Command palette"
      onClose={close}
      onClick={(e) => e.target === dialog.current && close()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          close();
        }
      }}
    >
      <label className="sb-palette-search">
        <Icon name="search" size={16} />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls="sb-palette-list"
          aria-activedescendant={found[cur] ? `cmd-${cur}` : undefined}
          aria-label="Search commands"
          placeholder="Add a block, open a page, run a command…"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setAt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              const n = found.length || 1;
              setAt((cur + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
            } else if (e.key === "Enter") {
              e.preventDefault();
              go(found[cur]);
            }
          }}
        />
        <kbd>esc</kbd>
      </label>
      <ul id="sb-palette-list" role="listbox" aria-label="Commands" ref={list}>
        {found.map((c, i) => (
          <li key={c.id} id={`cmd-${i}`} role="option" aria-selected={i === cur} onMouseMove={() => setAt(i)} onClick={() => go(c)}>
            <Icon name={c.icon} size={16} />
            <span>{c.label}</span>
            <small>{c.keys ?? c.group}</small>
          </li>
        ))}
        {!found.length && <li className="sb-palette-none">Nothing matches “{q}”.</li>}
      </ul>
    </dialog>
  );
}
