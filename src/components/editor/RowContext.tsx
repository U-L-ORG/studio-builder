"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { pageRecord, type PageRecord } from "@/lib/data/app";
import { fetchRow, firstRow, showValue } from "@/lib/data/client";
import { useEditor } from "@/store/editor";
import { useSite } from "@/store/project";
import { useUi } from "@/store/ui";

/**
 * The row a detail page shows, for the blocks on it (bindings, delete, save).
 * In the canvas it is the row from the last link followed in Preview, else the table's first row,
 * so the page can be designed with real values.
 */

export type RowState = {
  record: PageRecord | null;
  row: Record<string, unknown> | null;
  /** none: not a detail page. offline: no database connected. missing: no row has that key. */
  status: "none" | "offline" | "loading" | "ready" | "missing" | "error";
  error?: string;
  /** Read the row again (after a save). */
  reload: () => void;
};

const NONE: RowState = { record: null, row: null, status: "none", reload: () => {} };
const RowCtx = createContext<RowState>(NONE);

export const useRow = () => useContext(RowCtx);

export function RowProvider({ children }: { children: ReactNode }) {
  const pageId = useEditor((s) => s.page.id);
  const route = useEditor((s) => s.page.route);
  const rowTable = useEditor((s) => s.page.root.props.rowTable);
  const data = useSite((p) => p.data);
  const param = useUi((s) => s.rowParam[pageId]);
  const record = pageRecord(route, rowTable);
  const conn = data[data.env];
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<Omit<RowState, "record" | "reload">>({ row: null, status: "none" });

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

  const value: RowState = !record ? NONE : !conn ? { ...NONE, record, status: "offline" } : { ...state, record, reload: () => setTick((t) => t + 1) };
  return <RowCtx.Provider value={value}>{children}</RowCtx.Provider>;
}

/** Editor frame: which row the detail page is showing. */
export function RowTag() {
  const { record, row, status } = useRow();
  const pageId = useEditor((s) => s.page.id);
  const chosen = useUi((s) => s.rowParam[pageId]);
  if (!record) return null;
  const text =
    status === "ready" && row
      ? `${record.table} · ${record.key} ${showValue(row[record.key])}${chosen === undefined ? " (first row)" : ""}`
      : status === "loading"
        ? `${record.table} · loading`
        : `${record.table} · no row`;
  return (
    <span title="Detail page: the row shown while you edit. Follow a link to this page in Preview to show another." style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center" }}>
      {text}
      {chosen !== undefined && (
        <button type="button" aria-label="Show the first row" title="Show the first row" onClick={() => useUi.getState().setRowParam(pageId, null)} style={{ marginLeft: 6 }}>
          ×
        </button>
      )}
    </span>
  );
}

/** Above the page: why a detail page has no row to show. Visitors of the exported site see a plain "not found". */
export function RowNotice({ editable }: { editable: boolean }) {
  const { record, status, error } = useRow();
  if (!record || status === "ready" || status === "loading") return null;
  const text =
    status === "offline"
      ? "This page shows a database row. Connect a database in App → Data to see one."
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
