import { FIELD_MESSAGES } from "../data/types";
/** Source of the exported site's data files. Plain fetch against Supabase's REST API: no added dependency. */

export const DATA_LIB = `/** Reads and writes your Supabase tables with the public key. Row level security decides what visitors can do. */

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\\/$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

async function rest(path: string, init: RequestInit = {}) {
  if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.");
  const res = await fetch(\`\${url}/rest/v1/\${path}\`, { ...init, headers: { apikey: key, ...(init.headers as Record<string, string>) } });
  if (!res.ok) throw new Error(\`The database answered with \${res.status}: \${await res.text()}\`);
  return res;
}

export type Row = Record<string, unknown>;
export type Query = {
  table: string;
  columns: string[];
  sort: string;
  desc: boolean;
  filterColumn: string;
  filterOp: string;
  filterValue: string;
  searchColumns: string[];
  pageSize: number;
};

export async function fetchRows(q: Query, page: number, search: string, signal?: AbortSignal): Promise<{ rows: Row[]; total: number | null }> {
  const p = new URLSearchParams({ select: q.columns.join(",") });
  if (q.sort) p.set("order", \`\${q.sort}.\${q.desc ? "desc" : "asc"}\`);
  if (q.filterColumn && q.filterValue !== "") p.append(q.filterColumn, \`\${q.filterOp}.\${q.filterOp === "ilike" ? \`*\${q.filterValue}*\` : q.filterValue}\`);
  const s = search.trim();
  if (s && q.searchColumns.length) {
    const v = \`"*\${s.replace(/[\\\\"]/g, "\\\\$&")}*"\`;
    p.set("or", \`(\${q.searchColumns.map((c) => \`\${c}.ilike.\${v}\`).join(",")})\`);
  }
  p.set("limit", String(q.pageSize));
  p.set("offset", String(page * q.pageSize));
  const res = await rest(\`\${encodeURIComponent(q.table)}?\${p}\`, { headers: { Prefer: "count=exact" }, signal });
  const total = Number(res.headers.get("content-range")?.split("/")[1]);
  return { rows: await res.json(), total: Number.isFinite(total) ? total : null };
}

export async function insertRow(table: string, row: Row) {
  await rest(encodeURIComponent(table), { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
}

/** \`column=eq.value\`, fully encoded so text from the address can't add conditions. */
const match = (column: string, value: unknown) => \`\${encodeURIComponent(column)}=eq.\${encodeURIComponent(String(value))}\`;

/** One row by its key, or null when there is none (or row level security hides it). */
export async function fetchRow(table: string, column: string, value: unknown, signal?: AbortSignal): Promise<Row | null> {
  const res = await rest(\`\${encodeURIComponent(table)}?select=*&\${match(column, value)}&limit=1\`, { signal });
  const [row] = (await res.json()) as Row[];
  return row ?? null;
}

/** Change one row. Fails when nothing changed: the row is gone, or row level security doesn't allow it. */
export async function updateRow(table: string, column: string, value: unknown, row: Row) {
  const res = await rest(\`\${encodeURIComponent(table)}?\${match(column, value)}\`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(row),
  });
  if (!((await res.json()) as unknown[]).length) throw new Error("No row was changed.");
}

export async function deleteRow(table: string, column: string, value: unknown) {
  const res = await rest(\`\${encodeURIComponent(table)}?\${match(column, value)}\`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!((await res.json()) as unknown[]).length) throw new Error("No row was deleted.");
}

/** A cell as text. */
export function showValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  if (/^\\d{4}-\\d\\d-\\d\\d(T\\d\\d:|$)/.test(s)) {
    const d = new Date(s.length === 10 ? \`\${s}T00:00\` : s);
    if (!Number.isNaN(d.getTime())) return s.length === 10 ? d.toLocaleDateString() : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }
  return s;
}
`;

export const TABLE_COMPONENT = `"use client";

import { useEffect, useState } from "react";
import { fetchRows, showValue, type Query, type Row } from "../lib/data";
import { fillRoute } from "./Row";

/** link: a detail page's address, like /clients/:id; the first column links to it. */
type Props = { title: string; columns: { name: string; label: string }[]; query: Query; search: boolean; emptyText: string; link?: string };

/** Live rows from a table, with search and paging. */
export default function DataTable({ title, columns, query, search, emptyText, link }: Props) {
  const [text, setText] = useState("");
  const [find, setFind] = useState("");
  const [page, setPage] = useState(0);
  const [state, setState] = useState<{ rows: Row[]; total: number | null } | "loading" | "error">("loading");
  const key = JSON.stringify(query);

  useEffect(() => {
    const t = setTimeout(() => {
      setFind(text);
      setPage(0);
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    const stop = new AbortController();
    fetchRows(JSON.parse(key), page, find, stop.signal).then(
      (r) => !stop.signal.aborted && setState(r),
      (e) => {
        if (stop.signal.aborted) return;
        console.error(e);
        setState("error");
      },
    );
    return () => stop.abort();
  }, [key, page, find]);

  const rows = typeof state === "object" ? state.rows : [];
  const total = typeof state === "object" ? state.total : null;
  const size = query.pageSize;
  const message = state === "loading" ? "Loading…" : state === "error" ? "This couldn't be loaded. Try again later." : rows.length ? null : find ? "Nothing matches your search." : emptyText;

  return (
    <>
      {search && <input className="search" type="search" aria-label={\`Search \${title}\`} placeholder="Search" value={text} onChange={(e) => setText(e.target.value)} />}
      <div className="rows">
        <table>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.name} scope="col">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {message ? (
              <tr>
                <td className="none" colSpan={columns.length}>
                  {message}
                </td>
              </tr>
            ) : (
              rows.map((r, i) => (
                <tr key={String(r.id ?? i)}>
                  {columns.map((c, j) => {
                    const href = j === 0 && link ? fillRoute(link, r) : null;
                    return <td key={c.name}>{href ? <a href={href}>{showValue(r[c.name]) || "Open"}</a> : showValue(r[c.name])}</td>;
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {total !== null && total > size && (
        <div className="pager">
          <span>
            {page * size + 1}–{Math.min(total, (page + 1) * size)} of {total}
          </span>
          <span style={{ display: "flex", gap: 8 }}>
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <button type="button" disabled={(page + 1) * size >= total} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </span>
        </div>
      )}
    </>
  );
}
`;

export const FORM_COMPONENT = `"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { insertRow, updateRow, type Row } from "../lib/data";
import { fillRoute, useRow } from "./Row";

type Field = {
  column: string;
  label: string;
  input: string;
  required: boolean;
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  message?: string;
};
/** mode "update": saves changes to the page's row (a detail page). then: the address to go to after saving. */
type Props = { table: string; fields: Field[]; submitLabel: string; successText: string; mode?: "insert" | "update"; then?: string };

const MESSAGES = ${JSON.stringify(FIELD_MESSAGES)};

/** A cell as an input's starting text. Dates are cut to the day the date input takes. */
const start = (v: unknown, input: string) => (v === null || v === undefined ? undefined : input === "date" ? String(v).slice(0, 10) : typeof v === "object" ? JSON.stringify(v) : String(v));

/** What to tell the visitor about a field, or null when it is right. */
function problem(el: HTMLInputElement | HTMLTextAreaElement, f: Field): string | null {
  const v = el.validity;
  const n = el.value.length;
  const short = !v.valueMissing && f.minLength !== undefined && n > 0 && n < f.minLength;
  const long = f.maxLength !== undefined && n > f.maxLength;
  if (v.valid && !short && !long) return null;
  if (f.message) return f.message;
  if (v.valueMissing) return MESSAGES.missing;
  if (v.badInput) return MESSAGES.number;
  if (v.typeMismatch) return f.input === "email" ? MESSAGES.email : f.input === "url" ? MESSAGES.url : MESSAGES.wrong;
  if (v.tooShort || short) return MESSAGES.short.replace("{n}", String(f.minLength));
  if (v.tooLong || long) return MESSAGES.long.replace("{n}", String(f.maxLength));
  if (v.rangeUnderflow) return MESSAGES.low.replace("{n}", String(f.min));
  if (v.rangeOverflow) return MESSAGES.high.replace("{n}", String(f.max));
  return MESSAGES.wrong;
}

/** Saves what the visitor enters as a new row, or as changes to the page's row. Each field's rules are checked first. */
export default function DataForm({ table, fields, submitLabel, successText, mode = "insert", then }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const current = useRow();
  const row = mode === "update" ? (current?.row ?? null) : null;

  /** Shows a message under each wrong field (or just \`only\`) and focuses the first. */
  const validate = (form: HTMLFormElement, only?: string) => {
    const next: Record<string, string> = only ? { ...errors } : {};
    let first: HTMLElement | null = null;
    for (const f of fields) {
      if (only && f.column !== only) continue;
      const el = form.elements.namedItem(f.column) as HTMLInputElement | HTMLTextAreaElement | null;
      if (!el) continue;
      const msg = problem(el, f);
      if (msg) {
        next[f.column] = msg;
        first ??= el;
      } else delete next[f.column];
    }
    setErrors(next);
    if (!only) first?.focus();
    return !first;
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!validate(form)) return;
    const values = new FormData(form);
    const row: Row = {};
    for (const f of fields) {
      const v = values.get(f.column);
      if (f.input === "checkbox") row[f.column] = v !== null;
      else if (typeof v === "string" && v.trim() !== "") row[f.column] = f.input === "number" ? Number(v) : v;
      // Editing: an emptied input clears the value.
      else if (mode === "update") row[f.column] = null;
    }
    setState("sending");
    try {
      if (mode === "update") {
        if (!current?.row) throw new Error("The row hasn't loaded.");
        await updateRow(table, current.column, current.row[current.column], row);
        current.reload();
      } else {
        await insertRow(table, row);
        form.reset();
      }
      setState("sent");
      const to = then ? fillRoute(then, current?.row ?? null) : null;
      if (to) router.push(to);
    } catch (x) {
      console.error(x);
      setState("error");
    }
  };

  const attrs = (f: Field) => {
    const err = errors[f.column];
    return {
      name: f.column,
      required: f.required,
      minLength: f.minLength,
      maxLength: f.maxLength,
      min: f.min,
      max: f.max,
      pattern: f.pattern,
      "aria-invalid": err ? true : undefined,
      "aria-describedby": err ? \`\${f.column}-error\` : undefined,
    };
  };
  const note = (f: Field) =>
    errors[f.column] ? (
      <small className="err" id={\`\${f.column}-error\`}>
        {errors[f.column]}
      </small>
    ) : null;

  return (
    <form
      key={mode === "update" ? JSON.stringify(row) : "new"}
      ref={formRef}
      onSubmit={submit}
      noValidate
      onInput={(e) => {
        const name = (e.target as HTMLInputElement).name;
        if (errors[name] && formRef.current) validate(formRef.current, name);
      }}
    >
      {fields.map((f) =>
        f.input === "checkbox" ? (
          <div key={f.column} className="field">
            <label className="check">
              <input type="checkbox" {...attrs(f)} defaultChecked={row?.[f.column] === true} />
              <span>{f.label}</span>
            </label>
            {note(f)}
          </div>
        ) : (
          <label key={f.column}>
            <span>
              {f.label}
              {f.required ? " *" : ""}
            </span>
            {f.input === "textarea" ? (
              <textarea rows={4} {...attrs(f)} defaultValue={start(row?.[f.column], f.input)} />
            ) : (
              <input type={f.input} step={f.input === "number" ? "any" : undefined} {...attrs(f)} defaultValue={start(row?.[f.column], f.input)} />
            )}
            {note(f)}
          </label>
        ),
      )}
      <button type="submit" disabled={state === "sending"}>
        {state === "sending" ? (mode === "update" ? "Saving…" : "Sending…") : submitLabel}
      </button>
      <p role="status">{state === "sent" ? successText : state === "error" ? (mode === "update" ? "That couldn't be saved. Please try again." : "That couldn't be sent. Please try again.") : ""}</p>
    </form>
  );
}
`;

export const ROW_COMPONENT = `"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteRow, fetchRow, showValue, type Row } from "../lib/data";

/** Detail pages: the row whose column matches the address, for the blocks on the page. */

type RowState = { table: string; column: string; row: Row | null; status: "loading" | "ready" | "missing" | "error"; reload: () => void };
const RowContext = createContext<RowState | null>(null);

export const useRow = () => useContext(RowContext);

/** "/clients/:id" with a row → "/clients/42". A fixed address is returned as it is; null when the row has no value for it. */
export function fillRoute(route: string, row: Row | null): string | null {
  const m = /:([a-zA-Z][a-zA-Z0-9_]*)/.exec(route);
  if (!m) return route;
  const v = row?.[m[1]];
  return v === undefined || v === null || v === "" ? null : route.replace(m[0], encodeURIComponent(String(v)));
}

export default function RowPage({ table, column, value, children }: { table: string; column: string; value: string; children: React.ReactNode }) {
  const [state, setState] = useState<{ row: Row | null; status: RowState["status"] }>({ row: null, status: "loading" });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    let key = value;
    try {
      key = decodeURIComponent(value);
    } catch {
      // Already plain text.
    }
    fetchRow(table, column, key, stop.signal).then(
      (row) => !stop.signal.aborted && setState(row ? { row, status: "ready" } : { row: null, status: "missing" }),
      (e) => {
        if (stop.signal.aborted) return;
        console.error(e);
        setState({ row: null, status: "error" });
      },
    );
    return () => stop.abort();
  }, [table, column, value, tick]);

  if (state.status === "missing" || state.status === "error")
    return <p className="row-note">{state.status === "missing" ? "This record couldn't be found." : "This couldn't be loaded. Try again later."}</p>;
  return <RowContext.Provider value={{ table, column, ...state, reload: () => setTick((t) => t + 1) }}>{children}</RowContext.Provider>;
}

/** A value of the page's row as text. */
export function Field({ name }: { name: string }) {
  const row = useRow()?.row;
  return <>{row ? showValue(row[name]) : ""}</>;
}

export function RowImage({ className, column, alt, altColumn }: { className: string; column: string; alt: string; altColumn?: string }) {
  const row = useRow()?.row;
  const src = row?.[column];
  const text = altColumn && row ? showValue(row[altColumn]) : alt;
  if (typeof src !== "string" || !src) return <div className={className} role="img" aria-label={text || "Image"} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} src={src} alt={text} />;
}

/** Link to a detail page, with this page's row filled into its address. */
export function RowLink({ className, href, children }: { className: string; href: string; children: React.ReactNode }) {
  const to = fillRoute(href, useRow()?.row ?? null);
  return (
    <a className={className} href={to ?? undefined} aria-disabled={!to || undefined}>
      {children}
    </a>
  );
}

/** Deletes the page's row. Asks once more on the button itself, then goes to the then address (or reloads). */
export function DeleteButton({ className, then, children }: { className: string; then?: string; children: React.ReactNode }) {
  const current = useRow();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "confirm" | "deleting" | "error">("idle");
  useEffect(() => {
    if (state !== "confirm") return;
    const t = setTimeout(() => setState("idle"), 4000);
    return () => clearTimeout(t);
  }, [state]);

  const click = async () => {
    if (state !== "confirm") return setState("confirm");
    if (!current?.row) return;
    setState("deleting");
    try {
      await deleteRow(current.table, current.column, current.row[current.column]);
      if (then) router.push(then);
      else current.reload();
    } catch (e) {
      console.error(e);
      setState("error");
    }
  };
  return (
    <>
      <button type="button" className={className} disabled={state === "deleting" || !current?.row} onClick={click}>
        {state === "confirm" ? "Click again to delete" : state === "deleting" ? "Deleting…" : children}
      </button>
      {state === "error" && <span role="alert" className="row-note">That couldn't be deleted. Please try again.</span>}
    </>
  );
}
`;
