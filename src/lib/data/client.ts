import type { Column, ColumnType, Connection, TableDef } from "./types";

/**
 * Reads and writes the site's own Supabase tables through its REST API with the publishable key,
 * exactly as the exported site does. What it can see is decided by that project's row level security.
 */

/** Explains what is wrong with a connection, or null if it can be used. Secret keys never enter the project. */
export function connectionProblem(url: string, key: string): string | null {
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return "Enter the project URL, like https://abcd.supabase.co.";
  }
  const local = ["localhost", "127.0.0.1"].includes(u.hostname);
  if (u.protocol !== "https:" && !local) return "The project URL must start with https://.";
  const k = key.trim();
  if (!k) return "Enter the publishable key.";
  if (k.startsWith("sb_secret_")) return SECRET;
  const part = k.split(".")[1];
  if (part) {
    try {
      const role = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))).role;
      if (role !== "anon") return SECRET;
    } catch {
      return "That key can't be read. Copy the publishable key again.";
    }
  } else if (!k.startsWith("sb_publishable_") && !local) {
    return "That doesn't look like a publishable key. It starts with sb_publishable_ (or is the older anon key).";
  }
  return null;
}
const SECRET = "That is a secret key. It would give visitors full access to your data, so it wasn't saved. Use the publishable key instead.";

export const cleanUrl = (url: string) => new URL(url.trim()).origin;

async function rest(c: Connection, path: string, init: RequestInit = {}): Promise<Response> {
  let res: Response;
  try {
    res = await fetch(`${c.url}/rest/v1/${path}`, { ...init, headers: { apikey: c.key, ...(init.headers as Record<string, string>) } });
  } catch {
    throw new Error("The database couldn't be reached. Check the project URL and your connection.");
  }
  if (res.ok) return res;
  const body = (await res.json().catch(() => ({}))) as { message?: string; code?: string };
  if (body.code === "42501" || res.status === 401 || res.status === 403)
    throw new Error("The database refused this. Check the key, then that the table allows it for the public (anon) role: a grant and a row level security policy.");
  if (body.code === "42P01" || body.code === "PGRST205" || res.status === 404) throw new Error("There is no table with that name in this database.");
  throw new Error(body.message || `The database answered with an error (${res.status}).`);
}

const typeOf = (p: { type?: string; format?: string }): ColumnType => {
  if (p.format === "date") return "date";
  if (p.format?.startsWith("timestamp")) return "datetime";
  if (p.type === "integer" || p.type === "number") return "number";
  if (p.type === "boolean") return "boolean";
  if (p.type === "array" || p.type === "object" || p.format?.startsWith("json")) return "json";
  return "text";
};

/** Every table the key can see, or null when the project doesn't list its tables to this key (then add them by name). */
export async function listTables(c: Connection): Promise<TableDef[] | null> {
  let res: Response;
  try {
    res = await fetch(`${c.url}/rest/v1/`, { headers: { apikey: c.key, Accept: "application/openapi+json" } });
  } catch {
    throw new Error("The database couldn't be reached. Check the project URL and your connection.");
  }
  if (!res.ok) return null;
  const doc = (await res.json().catch(() => null)) as {
    definitions?: Record<string, { required?: string[]; properties?: Record<string, { type?: string; format?: string; default?: unknown }> }>;
  } | null;
  if (!doc?.definitions) return null;
  return Object.entries(doc.definitions).map(([name, d]) => ({
    name,
    columns: Object.entries(d.properties ?? {}).map(([col, p]): Column => ({
      name: col,
      type: typeOf(p),
      ...(d.required?.includes(col) && p.default === undefined ? { required: true } : {}),
    })),
  }));
}

const guess = (v: unknown): ColumnType => {
  if (typeof v === "number") return "number";
  if (typeof v === "boolean") return "boolean";
  if (v && typeof v === "object") return "json";
  if (typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v)) return "date";
  if (typeof v === "string" && /^\d{4}-\d\d-\d\dT\d\d:/.test(v)) return "datetime";
  return "text";
};

/** Look at one table by name. Columns come from its first visible row, so an empty table returns none. */
export async function readTable(c: Connection, name: string): Promise<TableDef> {
  const res = await rest(c, `${encodeURIComponent(name)}?select=*&limit=1`);
  const [row] = (await res.json()) as Record<string, unknown>[];
  return { name, columns: Object.entries(row ?? {}).map(([n, v]) => ({ name: n, type: guess(v) })) };
}

export type RowQuery = {
  table: string;
  columns: string[];
  sort: string;
  desc: boolean;
  filterColumn: string;
  filterOp: string;
  filterValue: string;
  search: string;
  /** Text columns the search box looks in. */
  searchColumns: string[];
  page: number;
  pageSize: number;
};

/** PostgREST query string. Values are quoted inside or=(…), so typed text can't add conditions. */
export function rowQuery(q: RowQuery): string {
  const p = new URLSearchParams();
  p.set("select", q.columns.length ? q.columns.join(",") : "*");
  if (q.sort) p.set("order", `${q.sort}.${q.desc ? "desc" : "asc"}`);
  if (q.filterColumn && q.filterValue !== "") p.append(q.filterColumn, `${q.filterOp}.${q.filterOp === "ilike" ? `*${q.filterValue}*` : q.filterValue}`);
  const s = q.search.trim();
  if (s && q.searchColumns.length) {
    const v = `"*${s.replace(/[\\"]/g, "\\$&")}*"`;
    p.set("or", `(${q.searchColumns.map((c) => `${c}.ilike.${v}`).join(",")})`);
  }
  p.set("limit", String(q.pageSize));
  p.set("offset", String(q.page * q.pageSize));
  return `${encodeURIComponent(q.table)}?${p}`;
}

export async function fetchRows(c: Connection, q: RowQuery, signal?: AbortSignal): Promise<{ rows: Record<string, unknown>[]; total: number | null }> {
  const res = await rest(c, rowQuery(q), { headers: { Prefer: "count=exact" }, signal });
  const total = Number(res.headers.get("content-range")?.split("/")[1]);
  return { rows: await res.json(), total: Number.isFinite(total) ? total : null };
}

export async function insertRow(c: Connection, table: string, row: Record<string, unknown>) {
  await rest(c, encodeURIComponent(table), { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(row) });
}

/** `column=eq.value`. The whole value is encoded, so text from an address can't add conditions or parameters. */
const match = (column: string, value: unknown) => `${encodeURIComponent(column)}=eq.${encodeURIComponent(String(value))}`;

/** One row by its key, or null when there is none (or row level security hides it). */
export async function fetchRow(c: Connection, table: string, column: string, value: unknown, signal?: AbortSignal): Promise<Record<string, unknown> | null> {
  const res = await rest(c, `${encodeURIComponent(table)}?select=*&${match(column, value)}&limit=1`, { signal });
  const [row] = (await res.json()) as Record<string, unknown>[];
  return row ?? null;
}

/** The first row, to show a detail page while editing it. */
export async function firstRow(c: Connection, table: string, signal?: AbortSignal): Promise<Record<string, unknown> | null> {
  const res = await rest(c, `${encodeURIComponent(table)}?select=*&limit=1`, { signal });
  const [row] = (await res.json()) as Record<string, unknown>[];
  return row ?? null;
}

/** Change one row. Fails when nothing was changed: the row is gone, or row level security doesn't allow it. */
export async function updateRow(c: Connection, table: string, column: string, value: unknown, row: Record<string, unknown>) {
  const res = await rest(c, `${encodeURIComponent(table)}?${match(column, value)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(row),
  });
  if (!((await res.json()) as unknown[]).length) throw new Error("Nothing was saved: the row is gone, or the table doesn't allow changes for the public (anon) role.");
}

export async function deleteRow(c: Connection, table: string, column: string, value: unknown) {
  const res = await rest(c, `${encodeURIComponent(table)}?${match(column, value)}`, { method: "DELETE", headers: { Prefer: "return=representation" } });
  if (!((await res.json()) as unknown[]).length) throw new Error("Nothing was deleted: the row is gone, or the table doesn't allow deleting for the public (anon) role.");
}

/** A cell as text. */
export function showValue(v: unknown): string {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "object") return JSON.stringify(v);
  const s = String(v);
  if (/^\d{4}-\d\d-\d\d(T\d\d:|$)/.test(s)) {
    const d = new Date(s.length === 10 ? `${s}T00:00` : s);
    if (!Number.isNaN(d.getTime())) return s.length === 10 ? d.toLocaleDateString() : d.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  }
  return s;
}
