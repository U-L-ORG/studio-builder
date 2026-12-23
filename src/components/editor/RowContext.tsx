"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { pageCollection, pageRecord, type PageRecord } from "@/lib/data/app";
import { ADDRESS, cmsRow } from "@/lib/cms-pages";
import type { CmsCollection } from "@/lib/project";
import { fetchRow, firstRow, showValue } from "@/lib/data/client";
import { useEditor } from "@/store/editor";
import { useSite } from "@/store/project";
import { useUi } from "@/store/ui";

/**
 * The row a detail page shows, for the blocks on it (bindings, delete, save).
 * In the canvas it is the row from the last link followed in Preview, else the table's first row,
 * so the page can be designed with real values. A CMS item page works the same way with the collection's items.
 */

export type RowState = {
  record: PageRecord | null;
  /** The collection of a CMS item page; its rows are keyed by field id. */
  collection: CmsCollection | null;
  row: Record<string, unknown> | null;
  /** none: not a detail page. offline: no database connected. missing: no row has that key. */
  status: "none" | "offline" | "loading" | "ready" | "missing" | "error";
  error?: string;
  /** Read the row again (after a save). */
  reload: () => void;
};

const NONE: RowState = { record: null, collection: null, row: null, status: "none", reload: () => {} };
const RowCtx = createContext<RowState>(NONE);

export const useRow = () => useContext(RowCtx);

export function RowProvider({ children }: { children: ReactNode }) {
  const pageId = useEditor((s) => s.page.id);
  const route = useEditor((s) => s.page.route);
  const rowTable = useEditor((s) => s.page.root.props.rowTable);
  const data = useSite((p) => p.data);
  const param = useUi((s) => s.rowParam[pageId]);
  const rowCollection = useEditor((s) => s.page.root.props.rowCollection);
  const collectionId = pageCollection(route, rowCollection);
  const collection = useSite((p) => (collectionId ? p.collections.find((c) => c.id === collectionId) : undefined)) ?? null;
  const item = useMemo(() => {
    if (!collection) return null;
    const row = cmsRow(collection, param ?? null);
    // Without an item, blocks show the names of their fields.
    return row ? { row, status: "ready" as const } : { row: Object.fromEntries(collection.fields.filter((f) => f.type !== "image").map((f) => [f.id, `{${f.name}}`])), status: "missing" as const };
  }, [collection, param]);
  const record = pageRecord(route, rowTable);
  const conn = data[data.env];
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<Omit<RowState, "record" | "collection" | "reload">>({ row: null, status: "none" });

  const key = record && conn ? JSON.stringify([conn, record, param ?? null, tick]) : "";
  useEffect(() => {
    if (!key) return;
    const [c, rec, value] = JSON.parse(key) as [typeof conn, PageRecord, string | null];
    const stop = new AbortController();
    setState((s) => ({ row: s.row, status: "loading" }));
    (value === null ? firstRow(c!, rec.table, stop.signal) : fetchRow(c!, rec.table, rec.key, value, stop.signal)).then(
      (row) => !stop.signal.aborted && setState(row ? { row, status: "ready" } : { row: null, status: "missing" }),
      (e) => !stop.signal.aborted && setState({ row: null, status: "error", error: (e as Error).message }),
    );
    return () => stop.abort();
  }, [key]);

  const value: RowState = item ? { ...NONE, collection, ...item } : !record ? NONE : !conn ? { ...NONE, record, status: "offline" } : { ...state, record, collection: null, reload: () => setTick((t) => t + 1) };
  return <RowCtx.Provider value={value}>{children}</RowCtx.Provider>;
}

/** Editor frame: which row the detail page is showing. */
export function RowTag() {
  const { record, collection, row, status } = useRow();
  const pageId = useEditor((s) => s.page.id);
  const chosen = useUi((s) => s.rowParam[pageId]);
  if (!record && !collection) return null;
  const text = collection
    ? status === "ready" && row
      ? `${collection.name} · ${String(row[ADDRESS])}${chosen === undefined ? " (first item)" : ""}`
      : `${collection.name} · no item`
    : !record
      ? ""
      : status === "ready" && row
      ? `${record.table} · ${record.key} ${showValue(row[record.key])}${chosen === undefined ? " (first row)" : ""}`
      : status === "loading"
        ? `${record.table} · loading`
        : `${record.table} · no row`;
  return (
    <span title="The row or item shown while you edit. Follow a link to this page in Preview to show another." style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center" }}>
      {text}
      {chosen !== undefined && (
        <button type="button" aria-label="Show the first one" title="Show the first one" onClick={() => useUi.getState().setRowParam(pageId, null)} style={{ marginLeft: 6 }}>
          ×
        </button>
      )}
    </span>
  );
}

/** Above the page: why a detail page has no row to show. Visitors of the exported site see a plain "not found". */
export function RowNotice({ editable }: { editable: boolean }) {
  const { record, collection, status, error } = useRow();
  if (collection && status === "missing")
    return (
      <div role="status" className="sb-data-note" style={{ gridColumn: "1 / -1", marginTop: 16 }}>
        {!editable ? "This page couldn't be found." : collection.items.length ? `“${collection.name}” has no item at this address any more.` : `“${collection.name}” has no items yet. Add them in CMS.`}
      </div>
    );
  if (!record || status === "ready" || status === "loading") return null;
  const text =
    status === "offline"
      ? "This page shows a database row. Connect a database in the Data panel to see one."
      : status === "missing"
        ? editable
          ? `“${record.table}” has no row to show here (it may be empty, or row level security hides its rows).`
          : "This record couldn't be found."
        : editable
          ? (error ?? "The row couldn't be loaded.")
          : "This couldn't be loaded. Try again later.";
  return (
    <div role="status" className="sb-data-note" style={{ gridColumn: "1 / -1", marginTop: 16 }}>
      {text}
    </div>
  );
}
