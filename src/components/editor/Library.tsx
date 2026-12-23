"use client";

import { useMemo, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import type { Block } from "@/lib/schema";
import { BLOCKS, PRESETS, isContainer, makeBlock, type BlockCategory } from "@/lib/blocks";
import type { SavedBlock } from "@/lib/project";
import { cloneWithNewIds, findBlock, findParent } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { filterSections } from "@/lib/sections";
import { SectionShelf } from "./SectionLibrary";
import { Icon } from "./icons";

type Item = { id: string; label: string; hint: string; icon: string; group: string; build: () => Block };

const GROUPS: { name: string; items: Item[] }[] = [
  { name: "Sections", items: PRESETS.map((p) => ({ id: `preset:${p.id}`, label: p.label, hint: p.hint, icon: p.id, group: "Sections", build: p.build })) },
  ...(["Layout", "Content", "Media", "Interactive", "Business", "Data"] as BlockCategory[]).map((cat) => ({
    name: cat,
    items: Object.values(BLOCKS)
      .filter((d) => d.category === cat)
      .map((d) => ({ id: `block:${d.type}`, label: d.label, hint: d.hint, icon: d.type, group: cat, build: () => makeBlock(d.type) })),
  })),
];

/** Add below the selection: inside it if it is a container, else right after it. */
export function addBelowSelection(block: Block) {
  const { page, selection, insert } = useEditor.getState();
  const id = selection[selection.length - 1];
  if (id && block.type === "section") {
    // Sections stack on the page: after the one being worked in, never inside it.
    const at = page.root.children.findIndex((c) => !!findBlock(c, id));
    return insert(block, page.root.id, at < 0 ? page.root.children.length : at + 1);
  }
  const sel = id ? findBlock(page.root, id) : null;
  if (sel && isContainer(sel) && !sel.locked) return insert(block, sel.id, sel.children.length);
  const at = id ? findParent(page.root, id) : null;
  if (at) return insert(block, at.parent.id, at.index + 1);
  insert(block, page.root.id, page.root.children.length);
}

const ITEMS = new Map(GROUPS.flatMap((g) => g.items).map((i) => [i.id, i]));
const CHIPS = ["All", ...GROUPS.map((g) => g.name)];

export function Library() {
  const [q, setQ] = useState("");
  const [chip, setChip] = useState("All");
  const query = q.trim().toLowerCase();
  const groups = useMemo(
    () =>
      GROUPS.filter((g) => query || chip === "All" || g.name === chip)
        .map((g) => ({ ...g, items: g.items.filter((i) => !query || i.label.toLowerCase().includes(query) || i.hint.toLowerCase().includes(query)) }))
        .filter((g) => g.items.length),
    [query, chip],
  );

  // Ready-made designs: under the Sections chip, and the matching ones in a search.
  const ready = query ? filterSections({ q: query }).length > 0 : chip === "Sections";

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-visually-hidden">Add</h2>
        <label className="sb-search">
          <Icon name="search" size={17} />
          <span className="sb-visually-hidden">Search elements</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search elements" />
        </label>
        {!query && (
          <div className="sb-chips sb-chips--row" role="group" aria-label="Show">
            {CHIPS.map((c) => (
              <button key={c} aria-pressed={chip === c} onClick={() => setChip(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="sb-panel-body">
        {!query && chip === "All" && <RecentGroup />}
        {(query || chip === "All") && <SavedGroup query={query} />}
        {groups.length === 0 && !ready && <p className="sb-hint">No blocks match “{q}”.</p>}
        {groups.map((g) => (
          <section key={g.name} className="sb-lib-group">
            <h3 className="sb-lib-group-head">{g.name}</h3>
            <div className={g.name === "Sections" ? "sb-lib-cards" : "sb-lib-grid"}>
              {g.items.map((i) => (
                <LibraryTile key={i.id} item={i} />
              ))}
            </div>
            {g.name === "Sections" && !query && (
              <button className="sb-btn sb-sec-open" onClick={() => useUi.getState().setSectionBrowser(true)}>
                Browse ready-made sections
              </button>
            )}
          </section>
        ))}
        {ready && <SectionShelf query={query} />}
      </div>
      <p className="sb-panel-foot">Drag a block onto the canvas, or double-click to add it below the selection.</p>
    </div>
  );
}

/** Small wireframe of a section: [x, y, width, height, shade] on a 100 × 60 box. */
const WIREFRAMES: Record<string, [number, number, number, number, 1 | 2 | 3][]> = {
  nav: [[8, 26, 16, 7, 1], [42, 27, 9, 5, 2], [55, 27, 9, 5, 2], [78, 24, 14, 11, 1]],
  hero: [[8, 14, 38, 7, 1], [8, 25, 30, 4, 2], [8, 32, 34, 4, 2], [8, 42, 16, 8, 1], [56, 10, 36, 40, 3]],
  features: [[30, 9, 40, 6, 1], [8, 22, 25, 29, 3], [37.5, 22, 25, 29, 3], [67, 22, 25, 29, 3]],
  gallery: [[8, 8, 25, 20, 3], [37.5, 8, 25, 20, 2], [67, 8, 25, 20, 3], [8, 32, 25, 20, 2], [37.5, 32, 25, 20, 3], [67, 32, 25, 20, 2]],
  cta: [[8, 16, 84, 28, 3], [15, 27, 34, 6, 1], [68, 25, 17, 10, 1]],
  footer: [[8, 14, 18, 6, 1], [8, 26, 24, 4, 2], [46, 14, 12, 4, 2], [46, 22, 12, 4, 2], [64, 14, 12, 4, 2], [64, 22, 12, 4, 2], [8, 44, 84, 1.5, 2]],
};

/** The elements added last, so the ones used over and over are always at hand. */
function RecentGroup() {
  const recent = useUi((s) => s.recent);
  const items = recent.flatMap((id) => ITEMS.get(id) ?? []);
  if (!items.length) return null;
  return (
    <section className="sb-lib-group">
      <h3 className="sb-lib-group-head">Used recently</h3>
      <div className="sb-lib-grid">
        {items.map((i) => (
          <LibraryTile key={i.id} item={i} small />
        ))}
      </div>
    </section>
  );
}

/** `small`: in Used recently, where a section shows as an icon like the rest. */
function LibraryTile({ item, small }: { item: Item; small?: boolean }) {
  const drag = useDraggable({ id: `${small ? "recent" : "lib"}:${item.id}`, data: { kind: "new", build: item.build, label: item.label, from: item.id } });
  const wire = small ? undefined : WIREFRAMES[item.icon];
  const add = () => {
    addBelowSelection(item.build());
    useUi.getState().addRecent(item.id);
  };
  return (
    <button
      ref={drag.setNodeRef}
      {...drag.listeners}
      {...drag.attributes}
      className="sb-tile"
      data-wire={wire ? "" : undefined}
      title={item.hint}
      aria-label={`${item.label}: ${item.hint}. Press Enter to add below the selection.`}
      onDoubleClick={add}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          add();
        }
      }}
    >
      {wire ? (
        <>
          <svg className="sb-wire" viewBox="0 0 100 60" aria-hidden="true">
            {wire.map(([x, y, w, h, shade], i) => (
              <rect key={i} x={x} y={y} width={w} height={h} rx="1.5" data-shade={shade} />
            ))}
          </svg>
          <span className="sb-tile-label">{item.label}</span>
        </>
      ) : (
        <>
          <span className="sb-tile-icon">
            <Icon name={item.icon} size={22} />
          </span>
          <span className="sb-tile-label">{item.label}</span>
        </>
      )}
    </button>
  );
}

/** Fresh copy of a saved block: presets become independent blocks; reusable blocks stay linked. */
export function buildSaved(kind: "presets" | "components", s: SavedBlock): Block {
  const copy = cloneWithNewIds(s.block);
  return { ...copy, place: undefined, component: kind === "components" ? s.id : undefined, componentRev: kind === "components" ? s.rev : undefined };
}

/** Presets and reusable blocks saved in this project. */
function SavedGroup({ query }: { query: string }) {
  const presets = useProject((s) => s.project.presets);
  const components = useProject((s) => s.project.components);
  const [open, setOpen] = useState(true);
  const match = (x: SavedBlock) => !query || x.name.toLowerCase().includes(query);
  const rows = [
    ...components.filter(match).map((x) => ({ kind: "components" as const, x })),
    ...presets.filter(match).map((x) => ({ kind: "presets" as const, x })),
  ];
  if (!presets.length && !components.length) return null;
  if (!rows.length) return null;
  const isOpen = query ? true : open;
  return (
    <section className="sb-lib-group">
      <button className="sb-lib-group-head" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true" style={{ transform: isOpen ? "rotate(90deg)" : undefined }}>
          <path d="m9 6 6 6-6 6" />
        </svg>
        Saved
        <span className="sb-count">{rows.length}</span>
      </button>
      {isOpen && (
        <ul className="sb-saved-list">
          {rows.map(({ kind, x }) => (
            <SavedRow key={x.id} kind={kind} saved={x} />
          ))}
        </ul>
      )}
    </section>
  );
}

function SavedRow({ kind, saved }: { kind: "presets" | "components"; saved: SavedBlock }) {
  const build = () => buildSaved(kind, saved);
  const drag = useDraggable({ id: `lib:${kind}:${saved.id}`, data: { kind: "new", build, label: saved.name } });
  const removeSaved = useProject((s) => s.removeSaved);
  const reusable = kind === "components";
  return (
    <li className="sb-saved-row">
      <button
        ref={drag.setNodeRef}
        {...drag.listeners}
        {...drag.attributes}
        className="sb-saved-main"
        aria-label={`${saved.name}, ${reusable ? "reusable block" : "preset"}. Press Enter to add below the selection.`}
        onDoubleClick={() => addBelowSelection(build())}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addBelowSelection(build());
          }
        }}
      >
        <span className="sb-tile-icon" data-group={reusable ? "Reusable" : "Sections"}>
          <Icon name={reusable ? "component" : "bookmark"} size={18} />
        </span>
        <span className="sb-saved-text">
          <strong>{saved.name}</strong>
          <small>{reusable ? "Reusable: copies stay linked" : "Preset"}</small>
        </span>
      </button>
      <button
        className="sb-icon-btn sb-icon-btn--sm"
        aria-label={`Delete ${saved.name}`}
        title="Delete"
        onClick={() => {
          const note = reusable ? " Copies already on the page stay, but are no longer linked." : "";
          if (confirm(`Delete “${saved.name}”?${note} This can't be undone.`)) removeSaved(kind, saved.id);
        }}
      >
        <Icon name="trash" size={14} />
      </button>
    </li>
  );
}
