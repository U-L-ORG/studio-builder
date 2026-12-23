"use client";

import { useEffect, useRef, useState } from "react";
import type { Block } from "@/lib/schema";
import type { CSSProperties } from "react";
import { deleteRow, fetchRows, insertRow, showValue, updateRow, type RowQuery } from "@/lib/data/client";
import { fieldError, humanize, ruleAttrs, type FormField } from "@/lib/data/types";
import { formFields, tableColumns, tableQuery } from "@/lib/data/blocks";
import { clickAction, hrefTo, planSave, routeParam, saveRow, submitAction } from "@/lib/data/app";
import { formStyles, tableStyles } from "@/lib/styles";
import { useSite } from "@/store/project";
import { usePages } from "@/store/pages";
import { useUi } from "@/store/ui";
import { useRow } from "./RowContext";

/** Table and Form blocks, reading and writing the connected database like the exported site does. */

const Note = ({ children }: { children: React.ReactNode }) => <div className="sb-data-note">{children}</div>;

export function TableBlock({ b, editable }: { b: Block; editable: boolean }) {
  const data = useSite((p) => p.data);
  const def = data.tables.find((t) => t.name === b.props.table);
  const conn = data[data.env];
  const [page, setPage] = useState(0);
  const [text, setText] = useState("");
  const [search, setSearch] = useState("");
  const [state, setState] = useState<{ rows: Record<string, unknown>[]; total: number | null } | { error: string } | null>(null);
  const target = usePages((s) => s.list.find((p) => p.id === b.props.rowLink));
  const linkKey = target ? routeParam(target.route) : null;
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(text);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  const q: RowQuery | null = def ? { ...tableQuery(b, def, linkKey ? [linkKey] : []), page, search } : null;
  const key = q && conn ? JSON.stringify([conn, q]) : "";
  useEffect(() => {
    if (!key) return setState(null);
    const [c, query] = JSON.parse(key);
    const stop = new AbortController();
    fetchRows(c, query, stop.signal).then(
      (r) => !stop.signal.aborted && setState(r),
      (e) => !stop.signal.aborted && setState({ error: (e as Error).message }),
    );
    return () => stop.abort();
  }, [key]);

  if (!def) return editable ? <Note>Table: choose a table in All settings, or connect a database in the Data panel.</Note> : null;
  const cols = tableColumns(b, def);
  if (!cols.length) return editable ? <Note>“{def.name}” has no columns yet. Add them in the Data panel.</Note> : null;
  const s = tableStyles(b);
  const rows = state && "rows" in state ? state.rows : [];
  const total = state && "rows" in state ? state.total : null;
  const size = tableQuery(b, def).pageSize;
  const message = !conn ? "Connect a database in the Data panel to see rows." : !state ? "Loading…" : "error" in state ? (editable ? state.error : "This couldn't be loaded. Try again later.") : rows.length ? null : search ? "Nothing matches your search." : String(b.props.emptyText || "Nothing here yet.");
  return (
    <div>
      {!!b.props.search && <input type="search" aria-label={`Search ${humanize(def.name)}`} placeholder="Search" value={text} readOnly={editable} onChange={(e) => setText(e.target.value)} style={s.search} />}
      <div style={s.wrap}>
        <table style={s.table}>
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c} scope="col" style={s.th}>
                  {humanize(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {message ? (
              <tr>
                <td colSpan={cols.length} style={s.empty}>
                  {message}
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={String(r.id ?? i)}>
                  {cols.map((c, j) => {
                    const href = j === 0 && target ? hrefTo(target.route, r) : null;
                    return (
                      <td key={c} style={s.td}>
                        {href ? (
                          // In the canvas the click is kept here; Preview opens the page (see Canvas).
                          <a href={href} style={{ color: "inherit" }} tabIndex={editable ? -1 : undefined} onClick={editable ? (e) => e.preventDefault() : undefined}>
                            {showValue(r[c]) || "Open"}
                          </a>
                        ) : (
                          showValue(r[c])
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {total !== null && total > size && (
        <div style={s.pager}>
          <span>
            {page * size + 1}–{Math.min(total, (page + 1) * size)} of {total}
          </span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" style={s.pagerButton} disabled={page === 0} onClick={() => !editable && setPage(page - 1)}>
              Previous
            </button>
            <button type="button" style={s.pagerButton} disabled={(page + 1) * size >= total} onClick={() => !editable && setPage(page + 1)}>
              Next
            </button>
          </span>
        </div>
      )}
    </div>
  );
}

/** Preview: open a page of this project; a detail page shows the given row. */
function goTo(pageId: string, row: Record<string, unknown> | null) {
  const target = usePages.getState().list.find((p) => p.id === pageId);
  if (!target) return;
  const key = routeParam(target.route);
  if (key) {
    const v = row?.[key];
    if (v === undefined || v === null) return;
    useUi.getState().setRowParam(target.id, String(v));
  }
  void usePages.getState().open(target.id);
}

export function FormBlock({ b, editable }: { b: Block; editable: boolean }) {
  const data = useSite((p) => p.data);
  const def = data.tables.find((t) => t.name === b.props.table);
  const fields = formFields(b);
  const [state, setState] = useState<"idle" | "sending" | "sent" | { error: string }>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const form = useRef<HTMLFormElement>(null);
  const action = submitAction(b);
  const current = useRow();
  const updating = action.mode === "update";
  if (!def) return editable ? <Note>Form: choose the table it saves to in All settings.</Note> : null;
  if (!fields.length) return editable ? <Note>Add fields to this form in All settings.</Note> : null;
  const s = formStyles(b);
  const conn = data[data.env];
  // Editing a row needs the page's row, from the same table.
  const rowProblem = !updating
    ? null
    : !current.record
      ? "This form saves changes to the page's row, but this isn't a detail page. Give the page an address like /clients/:id and choose its table (click the empty canvas)."
      : current.record.table !== def.name
        ? `This page shows a row of “${current.record.table}”, but the form saves to “${def.name}”.`
        : null;
  if (rowProblem) return editable ? <Note>{rowProblem}</Note> : null;
  const row = updating ? current.row : null;

  /** Checks each field's rules; shows messages under the wrong ones and focuses the first. */
  const validate = (formEl: HTMLFormElement, only?: string): boolean => {
    const next: Record<string, string> = only ? { ...errors } : {};
    let first: HTMLElement | null = null;
    for (const f of fields) {
      if (only && f.column !== only) continue;
      const el = formEl.elements.namedItem(f.column) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!el) continue;
      const msg = fieldError(el.validity, f, el.value);
      if (msg) {
        next[f.column] = msg;
        first ??= el;
      } else delete next[f.column];
    }
    setErrors(next);
    first?.focus();
    return !first;
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (editable) return;
    if (!validate(e.currentTarget)) return;
    if (!conn) return setState({ error: "No database is connected." });
    // A preview must never write into the live site's data.
    if (data.env === "prod") return setState({ error: "Preview doesn't send forms to the Prod database. Switch to Dev to test." });
    const values = new FormData(e.currentTarget);
    setState("sending");
    try {
      if (updating) {
        const rec = current.record!;
        if (!row) throw new Error("The row hasn't loaded, so there is nothing to save to.");
        await updateRow(conn, def.name, rec.key, row[rec.key], rowFrom(fields, values, true));
        current.reload();
      } else {
        await insertRow(conn, def.name, rowFrom(fields, values));
        form.current?.reset();
      }
      setState("sent");
      if (action.then) goTo(action.then, row);
    } catch (x) {
      setState({ error: (x as Error).message });
    }
  };
  return (
    // Remounted when another row loads, so the inputs show its values.
    <form
      key={updating ? JSON.stringify(row) : "new"}
      ref={form}
      onSubmit={submit}
      noValidate
      // Once a field shows a message, it is checked again as the visitor fixes it.
      onInput={(e) => {
        const name = (e.target as HTMLInputElement).name;
        if (errors[name] && form.current) validate(form.current, name);
      }}
      style={s.form}
    >
      {fields.map((f) => {
        const err = errors[f.column];
        const errId = `${b.id}-${f.column}-error`;
        const common = {
          name: f.column,
          required: f.required,
          disabled: state === "sending",
          tabIndex: editable ? -1 : undefined,
          ...ruleAttrs(f),
          "aria-invalid": err ? true : undefined,
          "aria-describedby": err ? errId : undefined,
        };
        const note = err ? (
          <small id={errId} style={s.error}>
            {err}
          </small>
        ) : null;
        const v = row?.[f.column];
        return f.input === "checkbox" ? (
          <div key={f.column} style={{ display: "grid", gap: 4 }}>
            <label style={s.check}>
              <input type="checkbox" {...common} defaultChecked={v === true} />
              <span>{f.label}</span>
            </label>
            {note}
          </div>
        ) : (
          <label key={f.column} style={s.label}>
            <span>
              {f.label}
              {f.required ? " *" : ""}
            </span>
            {f.input === "textarea" ? (
              <textarea rows={4} style={{ ...s.input, ...(err ? s.invalid : {}) }} {...common} defaultValue={inputValue(v, f)} />
            ) : (
              <input type={f.input} step={f.input === "number" ? "any" : undefined} style={{ ...s.input, ...(err ? s.invalid : {}) }} {...common} defaultValue={inputValue(v, f)} />
            )}
            {note}
          </label>
        );
      })}
      <button type="submit" disabled={state === "sending"} style={s.button} tabIndex={editable ? -1 : undefined}>
        {state === "sending" ? (updating ? "Saving…" : "Sending…") : String(b.props.submitLabel || (updating ? "Save" : "Send"))}
      </button>
      <p role="status" style={{ ...s.status, display: typeof state === "object" || state === "sent" ? undefined : "none" }}>
        {typeof state === "object" ? state.error : String(b.props.successText || (updating ? "Saved." : "Thanks, we got it."))}
      </p>
    </form>
  );
}

/** `clear`: an emptied input sets the column to null (editing a row), instead of leaving it out (a new row). */
function rowFrom(fields: FormField[], values: FormData, clear = false) {
  const row: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values.get(f.column);
    if (f.input === "checkbox") row[f.column] = v !== null;
    else if (typeof v === "string" && v.trim() !== "") row[f.column] = f.input === "number" ? Number(v) : v;
    else if (clear) row[f.column] = null;
  }
  return row;
}

/** A row's value as an input's starting text. Dates are cut to the day the date input takes. */
function inputValue(v: unknown, f: FormField): string | undefined {
  if (v === null || v === undefined) return undefined;
  if (f.input === "date") return String(v).slice(0, 10);
  return typeof v === "object" ? JSON.stringify(v) : String(v);
}

/**
 * Button whose click deletes the page's row. Asks once more on the button itself before deleting,
 * then goes to the chosen page. Preview never deletes from the Prod database.
 */
export function DeleteButton({ b, label, style, editable }: { b: Block; label: string; style: CSSProperties; editable: boolean }) {
  const data = useSite((p) => p.data);
  const current = useRow();
  const [state, setState] = useState<"idle" | "confirm" | "deleting" | { error: string }>("idle");
  useEffect(() => {
    if (state !== "confirm") return;
    const t = setTimeout(() => setState("idle"), 4000);
    return () => clearTimeout(t);
  }, [state]);
  const action = clickAction(b);
  const then = action.kind === "delete" ? action.then : "";

  const click = async () => {
    if (editable) return;
    if (state !== "confirm") return setState("confirm");
    const conn = data[data.env];
    const rec = current.record;
    if (!rec || !current.row) return setState({ error: rec ? "The row hasn't loaded." : "This button deletes the page's row, but this isn't a detail page." });
    if (!conn) return setState({ error: "No database is connected." });
    if (data.env === "prod") return setState({ error: "Preview doesn't delete from the Prod database. Switch to Dev to test." });
    setState("deleting");
    try {
      await deleteRow(conn, rec.table, rec.key, current.row[rec.key]);
      setState("idle");
      if (then) goTo(then, null);
      else current.reload();
    } catch (x) {
      setState({ error: (x as Error).message });
    }
  };
  return (
    <>
      <button
        type="button"
        className="sb-site-button"
        disabled={state === "deleting"}
        tabIndex={editable ? -1 : undefined}
        onClick={click}
        style={{ border: 0, background: "transparent", cursor: "pointer", ...style }}
      >
        {state === "confirm" ? "Click again to delete" : state === "deleting" ? "Deleting…" : label}
      </button>
      {typeof state === "object" && (
        <span role="alert" style={{ display: "block", marginTop: 6, fontSize: 13, color: "var(--site-text)", fontFamily: "var(--site-font-body)" }}>
          {state.error}
        </span>
      )}
    </>
  );
}

/**
 * Button whose click adds a row to a table, or changes the page's row, then runs its messages and goes to
 * the chosen page. Preview never writes to the Prod database.
 */
export function SaveButton({ b, label, style, editable, onSaved }: { b: Block; label: string; style: CSSProperties; editable: boolean; onSaved: () => void }) {
  const data = useSite((p) => p.data);
  const current = useRow();
  const [state, setState] = useState<"idle" | "saving" | "saved" | { error: string }>("idle");
  useEffect(() => {
    if (state !== "saved") return;
    const t = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(t);
  }, [state]);
  const action = clickAction(b);

  const click = async () => {
    if (editable || action.kind !== "save") return;
    const conn = data[data.env];
    const rec = current.record;
    const updating = action.mode === "update";
    if (updating && !rec) return setState({ error: "This button changes the page's row, but this isn't a detail page." });
    const def = data.tables.find((t) => t.name === (updating ? rec!.table : action.table));
    const fields = current.collection ? current.collection.fields.map((f) => f.id) : (data.tables.find((t) => t.name === rec?.table)?.columns.map((c) => c.name) ?? []);
    const { cells, problems } = planSave(action, def, fields);
    if (problems.length) return setState({ error: `This button can't save: ${problems[0]}.` });
    if ((updating || cells.some((c) => "field" in c)) && (!current.row || current.status !== "ready")) return setState({ error: "The row hasn't loaded." });
    if (!conn) return setState({ error: "No database is connected." });
    if (data.env === "prod") return setState({ error: "Preview doesn't save to the Prod database. Switch to Dev to test." });
    setState("saving");
    try {
      const row = saveRow(cells, current.row);
      if (updating) await updateRow(conn, rec!.table, rec!.key, current.row![rec!.key], row);
      else await insertRow(conn, def!.name, row);
      setState("saved");
      onSaved();
      if (action.then) goTo(action.then, current.row);
      else if (updating) current.reload();
    } catch (x) {
      setState({ error: (x as Error).message });
    }
  };
  return (
    <>
      <button
        type="button"
        className="sb-site-button"
        disabled={state === "saving"}
        tabIndex={editable ? -1 : undefined}
        onClick={click}
        style={{ border: 0, background: "transparent", cursor: "pointer", ...style }}
      >
        {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : label}
      </button>
      {typeof state === "object" && (
        <span role="alert" style={{ display: "block", marginTop: 6, fontSize: 13, color: "var(--site-text)", fontFamily: "var(--site-font-body)" }}>
          {state.error}
        </span>
      )}
    </>
  );
}
