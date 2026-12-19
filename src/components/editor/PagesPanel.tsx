"use client";

import { useEffect, useState } from "react";
import { pageName, type PageMeta } from "@/lib/pages";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { Icon } from "./icons";

/** The project's pages: open, add, rename, change the address, duplicate, delete. */
export function PagesPanel() {
  const { list, busy, error } = usePages();
  const { add, clearError } = usePages.getState();
  const openId = useEditor((s) => s.page.id);
  const readOnly = useEditor((s) => s.readOnly);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  useEffect(() => clearError, [clearError]);

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Pages</h2>
        {!readOnly && (
          <form
            className="sb-add-row"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await add(name)) setName("");
            }}
          >
            <input className="sb-input" aria-label="New page name" placeholder="New page, e.g. About" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="sb-icon-btn" type="submit" aria-label="Add page" disabled={busy || !name.trim()}>
              <Icon name="plus" size={16} />
            </button>
          </form>
        )}
        {error && (
          <p className="sb-error" role="alert" style={{ margin: 0 }}>
            {error}
          </p>
        )}
      </div>
      <div className="sb-panel-body" style={{ padding: "0 8px 16px" }} aria-busy={busy}>
        <ul className="sb-tree">
          {list.map((p) => (
            <li key={p.id}>
              {editing === p.id ? <EditPage page={p} onDone={() => setEditing(null)} /> : <PageRow page={p} current={p.id === openId} busy={busy} readOnly={readOnly} onEdit={() => setEditing(p.id)} />}
            </li>
          ))}
        </ul>
      </div>
      <p className="sb-panel-foot">Link to a page by its address, like /about. Every page shares the theme and reusable blocks.</p>
    </div>
  );
}

function PageRow({ page: p, current, busy, readOnly, onEdit }: { page: PageMeta; current: boolean; busy: boolean; readOnly: boolean; onEdit: () => void }) {
  const { open, duplicate, remove } = usePages.getState();
  const name = pageName(p);
  return (
    <div className="sb-page-row" data-current={current || undefined}>
      <button className="sb-page-main" aria-current={current ? "page" : undefined} disabled={busy} onClick={() => open(p.id)}>
        <Icon name={p.route === "/" ? "home" : "page"} size={15} />
        <span>{name}</span>
        <small>{p.route}</small>
      </button>
      {!readOnly && (
        <span className="sb-page-actions">
          <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Rename ${name}`} title="Name and address" onClick={onEdit}>
            <Icon name="edit" size={13} />
          </button>
          <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Duplicate ${name}`} title="Duplicate" disabled={busy} onClick={() => duplicate(p.id)}>
            <Icon name="copy" size={13} />
          </button>
          {p.route !== "/" && (
            <button
              className="sb-icon-btn sb-icon-btn--sm"
              aria-label={`Delete ${name}`}
              title="Delete"
              disabled={busy}
              onClick={() => {
                if (confirm(`Delete the “${name}” page? Its blocks, history and comments go with it. This can't be undone.`)) remove(p.id);
              }}
            >
              <Icon name="trash" size={13} />
            </button>
          )}
        </span>
      )}
    </div>
  );
}

function EditPage({ page: p, onDone }: { page: PageMeta; onDone: () => void }) {
  const [name, setName] = useState(pageName(p));
  const [route, setRoute] = useState(p.route);
  const busy = usePages((s) => s.busy);
  return (
    <form
      className="sb-page-edit"
      onKeyDown={(e) => e.key === "Escape" && onDone()}
      onSubmit={async (e) => {
        e.preventDefault();
        if (await usePages.getState().update(p.id, name, route)) onDone();
      }}
    >
      <label className="sb-field">
        <span>Name</span>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      {p.route !== "/" && (
        <label className="sb-field">
          <span>Address</span>
          <input value={route} onChange={(e) => setRoute(e.target.value)} />
          <small className="sb-hint">Buttons and links that use the old address need changing too.</small>
        </label>
      )}
      <div style={{ display: "flex", gap: 6 }}>
        <button className="sb-btn sb-btn--sm sb-btn--primary" type="submit" disabled={busy}>
          Save
        </button>
        <button className="sb-btn sb-btn--sm" type="button" onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}
