"use client";

import { useState } from "react";
import { cleanUrl, connectionProblem, listTables, readTable } from "@/lib/data/client";
import { detailRoute, generate, generateDetail, listRoute } from "@/lib/data/blocks";
import { COLUMN_TYPES, COLUMN_TYPE_LABELS, humanize, type ColumnType, type TableDef } from "@/lib/data/types";
import { emptyRoot } from "@/lib/blocks";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";
import { Icon } from "./icons";

/** App workspace: connect the site's own Supabase project, pick tables, generate pages from them. */
export function DataPanel() {
  const data = useProject((s) => s.project.data);
  const { putTables, removeTable, setConnection } = useProject.getState();
  const conn = data[data.env];
  const envName = data.env === "dev" ? "Dev" : "Prod";
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [name, setName] = useState("");
  const table = data.tables.find((t) => t.name === active) ?? data.tables[0] ?? null;

  const run = async (fn: () => Promise<string | null>) => {
    setBusy(true);
    setNote(null);
    try {
      const text = await fn();
      if (text) setNote({ text });
    } catch (e) {
      setNote({ text: (e as Error).message, error: true });
    } finally {
      setBusy(false);
    }
  };
  const load = (c = conn) =>
    run(async () => {
      if (!c) return null;
      const found = await listTables(c);
      if (!found) return "Connected. This project doesn't list its tables to the publishable key, so add each one by name.";
      if (!found.length) return "Connected, but the publishable key can't see any tables yet. Grant the public (anon) role access to the ones your site uses.";
      putTables(found);
      return `Found ${found.length} ${found.length === 1 ? "table" : "tables"}.`;
    });
  const addTable = () =>
    run(async () => {
      const n = name.trim();
      if (!conn || !n) return null;
      const t = await readTable(conn, n);
      // Keep columns added by hand when an empty table gives none.
      const known = useProject.getState().project.data.tables.find((x) => x.name === n);
      putTables([t.columns.length || !known ? t : known]);
      setActive(n);
      setName("");
      return t.columns.length ? null : `“${n}” has no rows the public key can read, so add its columns below.`;
    });

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Data</h2>
        {editing || !conn ? (
          <ConnectForm
            key={data.env}
            env={envName}
            url={conn?.url ?? ""}
            onCancel={conn ? () => setEditing(false) : undefined}
            onSave={(c) => {
              setConnection(data.env, c);
              setEditing(false);
              void load(c);
            }}
          />
        ) : (
          <div className="sb-conn">
            <span className="sb-conn-icon">
              <Icon name="cms" size={16} />
            </span>
            <span className="sb-conn-text">
              <strong>Supabase · {envName}</strong>
              <small title={conn.url}>{new URL(conn.url).host}</small>
            </span>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Read tables again" title="Read tables again" disabled={busy} onClick={() => load()}>
              <Icon name="refresh" size={14} />
            </button>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Change connection" title="Change connection" onClick={() => setEditing(true)}>
              <Icon name="edit" size={14} />
            </button>
          </div>
        )}
        {busy && <p className="sb-hint">Reading the database…</p>}
        {note && (
          <p className={note.error ? "sb-error" : "sb-hint"} role={note.error ? "alert" : "status"} style={{ margin: 0 }}>
            {note.text}
          </p>
        )}
      </div>
      <div className="sb-panel-body sb-stack" style={{ gap: 20 }}>
        {(conn || data.tables.length > 0) && (
          <section className="sb-section" style={{ gap: 8 }}>
            <h3 className="sb-section-title">Tables</h3>
            {data.tables.length > 0 && (
              <ul className="sb-view-list">
                {data.tables.map((t) => (
                  <li key={t.name} className="sb-table-row">
                    <button aria-current={table?.name === t.name || undefined} onClick={() => setActive(t.name)}>
                      <span>{t.name}</span>
                      <span className="sb-count">{t.columns.length}</span>
                    </button>
                    <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${t.name} from the builder`} title="Remove from the builder (the database keeps it)" onClick={() => removeTable(t.name)}>
                      <Icon name="x" size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {conn && (
              <form
                className="sb-add-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  void addTable();
                }}
              >
                <input className="sb-input" aria-label="Table name" placeholder="Add a table by name" value={name} onChange={(e) => setName(e.target.value)} />
                <button className="sb-icon-btn" type="submit" aria-label="Add table" disabled={busy || !name.trim()}>
                  <Icon name="plus" size={16} />
                </button>
              </form>
            )}
          </section>
        )}
        {table && <Columns key={table.name} table={table} />}
        {table && table.columns.length > 0 && <Generate table={table} />}
      </div>
      <p className="sb-panel-foot">Your site reads this database with its public key, so row level security decides what visitors see and change.</p>
    </div>
  );
}

function ConnectForm({ env, url: initial, onSave, onCancel }: { env: string; url: string; onSave: (c: { url: string; key: string }) => void; onCancel?: () => void }) {
  const [url, setUrl] = useState(initial);
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="sb-stack"
      autoComplete="off"
      onSubmit={(e) => {
        e.preventDefault();
        const problem = connectionProblem(url, key);
        setError(problem);
        if (!problem) onSave({ url: cleanUrl(url), key: key.trim() });
      }}
    >
      <p className="sb-hint">Connect the Supabase project this site uses for {env}. You&apos;ll find both in its dashboard, under Connect.</p>
      <label className="sb-field">
        <span>Project URL</span>
        <input value={url} placeholder="https://abcd.supabase.co" onChange={(e) => setUrl(e.target.value)} />
      </label>
      <label className="sb-field">
        <span>Publishable key</span>
        <input value={key} placeholder="sb_publishable_…" onChange={(e) => setKey(e.target.value)} />
      </label>
      {error && (
        <p className="sb-error" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sb-btn sb-btn--primary" type="submit">
          Connect
        </button>
        {onCancel && (
          <button className="sb-btn" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function Columns({ table }: { table: TableDef }) {
  const { putTables } = useProject.getState();
  const [name, setName] = useState("");
  const [type, setType] = useState<ColumnType>("text");
  return (
    <section className="sb-section" style={{ gap: 6 }}>
      <h3 className="sb-section-title">{table.name} · columns</h3>
      {table.columns.map((c) => (
        <div key={c.name} className="sb-column">
          <span>{c.name}</span>
          <small>{COLUMN_TYPE_LABELS[c.type]}</small>
        </div>
      ))}
      <form
        className="sb-add-row"
        onSubmit={(e) => {
          e.preventDefault();
          const n = name.trim();
          if (!n || table.columns.some((c) => c.name === n)) return;
          putTables([{ ...table, columns: [...table.columns, { name: n, type }] }]);
          setName("");
        }}
      >
        <input className="sb-input" aria-label="Column name" placeholder="Add a column" value={name} onChange={(e) => setName(e.target.value)} />
        <select className="sb-input" aria-label="Column type" value={type} onChange={(e) => setType(e.target.value as ColumnType)} style={{ width: 92, flex: "none" }}>
          {COLUMN_TYPES.map((t) => (
            <option key={t} value={t}>
              {COLUMN_TYPE_LABELS[t]}
            </option>
          ))}
        </select>
        <button className="sb-icon-btn" type="submit" aria-label="Add column" disabled={!name.trim()}>
          <Icon name="plus" size={16} />
        </button>
      </form>
    </section>
  );
}

function Generate({ table }: { table: TableDef }) {
  const { busy, error } = usePages();
  const { add } = usePages.getState();
  const list = usePages((s) => s.list);
  const make = (kind: "list" | "form") => {
    // Rows of a new list open the table's detail page, when there is one at the usual address.
    const detail = list.find((p) => p.route === detailRoute(table))?.id ?? null;
    return add(kind === "list" ? humanize(table.name) : `New ${humanize(table.name).toLowerCase()}`, { ...emptyRoot(), children: generate(kind, table, detail) });
  };
  const makeDetail = () => {
    const back = list.find((p) => p.route === listRoute(table))?.id ?? null;
    const { rowTable, children } = generateDetail(table, back);
    const root = emptyRoot();
    return add(`${humanize(table.name)} detail`, { ...root, props: { ...root.props, rowTable }, children }, detailRoute(table));
  };
  return (
    <section className="sb-section" style={{ gap: 8 }}>
      <h3 className="sb-section-title">New page from {table.name}</h3>
      <div className="sb-row2">
        <button className="sb-btn" disabled={busy} onClick={() => make("list")}>
          List page
        </button>
        <button className="sb-btn" disabled={busy} onClick={() => make("form")}>
          Form page
        </button>
      </div>
      <button className="sb-btn" disabled={busy} onClick={makeDetail}>
        Detail page (one row, edit, delete)
      </button>
      <p className="sb-hint">Make the detail page first, then the list: its rows will link to it.</p>
      {error && <p className="sb-error">{error}</p>}
    </section>
  );
}
