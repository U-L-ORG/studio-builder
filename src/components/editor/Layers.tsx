"use client";

import { useState } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import type { Block } from "@/lib/schema";
import { blockDef, isContainer, labelsFor } from "@/lib/blocks";
import { isCellParent, stackOrder } from "@/lib/cells";
import { hiddenAt } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { Icon } from "./icons";

export function Layers() {
  const root = useEditor((s) => s.page.root);
  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Layers</h2>
      </div>
      <div className="sb-panel-body" style={{ padding: "0 8px 16px" }}>
        {root.children.length ? (
          <ul role="tree" aria-label="Page layers" className="sb-tree">
            {root.children.map((c) => (
              <LayerRow key={c.id} block={c} depth={0} />
            ))}
          </ul>
        ) : (
          <p className="sb-hint" style={{ margin: 8 }}>No layers yet. Blocks you add show up here.</p>
        )}
      </div>
      <p className="sb-panel-foot">Like Photoshop: in a section, blocks higher in the list show on top of the ones below. Drag rows to restack them (or Ctrl+] / Ctrl+[) or move them to another section. Double-click a name to rename.</p>
    </div>
  );
}

function LayerRow({ block: b, depth }: { block: Block; depth: number }) {
  const selected = useEditor((s) => s.selection.includes(b.id));
  const label = useEditor((s) => labelsFor(s.page.root).get(b.id) ?? b.type);
  const select = useEditor((s) => s.select);
  const patch = useEditor((s) => s.patch);
  const [open, setOpen] = useState(true);
  const [renaming, setRenaming] = useState(false);
  const hasKids = b.children.length > 0;
  // A section's blocks are listed as layers: the one drawn on top first.
  const kids = isCellParent(b) ? stackOrder(b).reverse() : b.children;
  const container = isContainer(b);
  const bp = useEditor((s) => s.breakpoint);
  const off = (["desktop", "tablet", "mobile"] as const).filter((d) => hiddenAt(b, d));

  const drag = useDraggable({ id: `lyr:${b.id}`, data: { kind: "move", id: b.id, label }, disabled: !!b.locked || renaming });
  const drop = useDroppable({ id: `ldrop:${b.id}`, data: { blockId: b.id, zone: "layers" } });
  const setRef = (el: HTMLElement | null) => {
    drag.setNodeRef(el);
    drop.setNodeRef(el);
  };

  return (
    <li role="treeitem" aria-selected={selected} aria-expanded={hasKids ? open : undefined}>
      <div
        ref={setRef}
        {...drag.attributes}
        {...drag.listeners}
        role={undefined}
        tabIndex={-1}
        className="sb-layer"
        data-layer-row={b.id}
        data-selected={selected || undefined}
        data-hidden={b.hidden || off.includes(bp) || undefined}
        data-dragging={drag.isDragging || undefined}
        style={{ paddingLeft: 4 + depth * 16 }}
      >
        <button
          className="sb-icon-btn sb-icon-btn--sm"
          aria-label={open ? `Collapse ${label}` : `Expand ${label}`}
          style={{ visibility: hasKids ? "visible" : "hidden" }}
          onClick={() => setOpen(!open)}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true" style={{ transform: open ? "rotate(90deg)" : undefined }}>
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
        <span className="sb-layer-icon" data-container={container || undefined} title={blockDef(b.type)?.label}>
          <Icon name={b.component ? "component" : b.type} size={14} title={b.component ? "Reusable block" : undefined} />
        </span>
        {renaming ? (
          <input
            className="sb-layer-input"
            aria-label="Layer name"
            defaultValue={label}
            autoFocus
            onBlur={(e) => {
              setRenaming(false);
              const v = e.target.value.trim();
              if (v !== label) patch(b.id, { name: v || undefined });
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                e.currentTarget.value = label;
                e.currentTarget.blur();
              }
            }}
          />
        ) : (
          <button
            className="sb-layer-name"
            onClick={(e) => select(b.id, e.shiftKey || e.metaKey || e.ctrlKey)}
            onDoubleClick={() => setRenaming(true)}
            onKeyDown={(e) => {
              if (e.key === "F2") setRenaming(true);
            }}
          >
            {label}
          </button>
        )}
        {off.length > 0 && (
          <span className="sb-layer-off" title={`Hidden on ${off.join(" and ")}`}>
            {off.map((d) => (
              <Icon key={d} name={d} size={12} />
            ))}
            off
          </span>
        )}
        <button
          className="sb-icon-btn sb-icon-btn--sm sb-layer-toggle"
          aria-label={b.hidden ? `Show ${label}` : `Hide ${label}`}
          aria-pressed={!!b.hidden}
          data-on={b.hidden || undefined}
          onClick={() => patch(b.id, { hidden: !b.hidden || undefined })}
        >
          {b.hidden ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M3 3l18 18" />
              <path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 9.5 7 9.5 7a17 17 0 0 1-3 3.9M6.4 6.4A17 17 0 0 0 2.5 12S6 19 12 19a9.6 9.6 0 0 0 5.6-1.6" />
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
        <button
          className="sb-icon-btn sb-icon-btn--sm sb-layer-toggle"
          aria-label={b.locked ? `Unlock ${label}` : `Lock ${label}`}
          aria-pressed={!!b.locked}
          data-on={b.locked || undefined}
          onClick={() => patch(b.id, { locked: !b.locked || undefined })}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d={b.locked ? "M8 11V7a4 4 0 0 1 8 0v4" : "M8 11V7a4 4 0 0 1 7.5-2"} />
          </svg>
        </button>
      </div>
      {hasKids && open && (
        <ul role="group" className="sb-tree">
          {kids.map((c) => (
            <LayerRow key={c.id} block={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}
