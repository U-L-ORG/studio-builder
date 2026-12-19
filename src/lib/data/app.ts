import type { Block } from "../schema";

/**
 * App features on the page tree: detail pages, bindings and actions.
 * The canvas, the inspector and the export all read them through these helpers,
 * so the stored shape (schema.ts Binding and Action) is decided in one place.
 *
 * Stored as:
 * - Detail page: a route with one `:param` segment (`/clients/:id`) and `root.props.rowTable`.
 *   The param's name is the column matched: `/clients/:id` shows the row whose `id` is the address part,
 *   `/posts/:slug` the row whose `slug` is. Links to it only need its address.
 * - Binding: `{ prop: "text", source: "table", path: "row.<column>" }` on the block.
 * - Button click: `{ trigger: "click", steps: [{ type: "navigate", args: { page } }] }`
 *   or `[{ type: "delete", args: {} }, { type: "navigate", args: { page } }?]`.
 * - Form submit: `{ trigger: "submit", steps: [{ type: "insert" | "update", args: {} }, { type: "navigate", args: { page } }?] }`.
 *   A form without one inserts, as before.
 * Pages are referred to by id, so renaming a page or changing its address keeps the action working.
 */

// ---------- Routes with a row in them ----------

const PARAM = /^:[a-z][a-z0-9_]*$/i;

/** The name of the route's `:param` segment, or null for a fixed address. Only one is supported. */
export function routeParam(route: string): string | null {
  const seg = route.split("/").find((s) => PARAM.test(s));
  return seg ? seg.slice(1) : null;
}

/** "/clients/:id" → "/clients/42". */
export const fillRoute = (route: string, value: unknown) => route.replace(/:[a-z][a-z0-9_]*/i, encodeURIComponent(String(value ?? "")));

/** The address part a visited path puts in the route's param, or null when the path isn't this route. */
export function matchRoute(route: string, path: string): string | null {
  const a = route.split("/");
  const b = path.replace(/[?#].*$/, "").replace(/(.)\/$/, "$1").split("/");
  if (a.length !== b.length) return null;
  let value: string | null = null;
  for (let i = 0; i < a.length; i++) {
    if (PARAM.test(a[i])) {
      if (!b[i]) return null;
      value = decodeURIComponent(b[i]);
    } else if (a[i] !== b[i]) return null;
  }
  return value;
}

/** Folder for the exported Next.js app: "/clients/:id" → "clients/[id]". */
export const routeFolder = (route: string) =>
  route
    .split("/")
    .filter(Boolean)
    .map((s) => (PARAM.test(s) ? `[${s.slice(1)}]` : s))
    .join("/");

// ---------- Detail pages ----------

export type PageRecord = { table: string; key: string };

const s = (v: unknown) => (typeof v === "string" ? v : "");

/** The row a detail page shows: its table, and the column matched against the address. */
export function pageRecord(route: string, rowTable: unknown): PageRecord | null {
  const key = routeParam(route);
  const table = s(rowTable);
  return key && table ? { table, key } : null;
}

// ---------- Bindings ----------

/** Props that can show a value from the page's row, per block type. */
export const BINDABLE: Record<string, { prop: string; label: string }[]> = {
  heading: [{ prop: "text", label: "Text" }],
  text: [{ prop: "text", label: "Text" }],
  button: [{ prop: "label", label: "Label" }],
  image: [
    { prop: "src", label: "Image" },
    { prop: "alt", label: "Description" },
  ],
};

/** The row column bound to this prop, or null. */
export function boundColumn(b: Block, prop: string): string | null {
  const x = b.bindings.find((x) => x.prop === prop && x.source === "table" && x.path.startsWith("row."));
  return x ? x.path.slice(4) : null;
}

export function withBinding(b: Block, prop: string, column: string | null): Block["bindings"] {
  const rest = b.bindings.filter((x) => x.prop !== prop);
  return column ? [...rest, { prop, source: "table", path: `row.${column}` }] : rest;
}

/** The value a bound prop shows: the row's value, or `{column}` as a stand-in while there is no row. */
export function boundValue(b: Block, prop: string, row: Record<string, unknown> | null): { column: string; value: unknown } | null {
  const column = boundColumn(b, prop);
  if (!column) return null;
  return { column, value: row ? row[column] : `{${column}}` };
}

// ---------- Actions ----------

export type ClickAction = { kind: "link" } | { kind: "navigate"; page: string } | { kind: "delete"; then: string };
export type SubmitAction = { mode: "insert" | "update"; then: string };

const steps = (b: Block, trigger: "click" | "submit") => b.actions.find((a) => a.trigger === trigger)?.steps ?? [];
const pageArg = (step: { args: Record<string, unknown> } | undefined) => s(step?.args.page);

export function clickAction(b: Block): ClickAction {
  const [first, second] = steps(b, "click");
  if (first?.type === "navigate" && pageArg(first)) return { kind: "navigate", page: pageArg(first) };
  if (first?.type === "delete") return { kind: "delete", then: second?.type === "navigate" ? pageArg(second) : "" };
  return { kind: "link" };
}

export function withClickAction(b: Block, a: ClickAction): Block["actions"] {
  const rest = b.actions.filter((x) => x.trigger !== "click");
  if (a.kind === "navigate") return [...rest, { trigger: "click", steps: [{ type: "navigate", args: { page: a.page } }] }];
  if (a.kind === "delete")
    return [...rest, { trigger: "click", steps: [{ type: "delete", args: {} }, ...(a.then ? [{ type: "navigate" as const, args: { page: a.then } }] : [])] }];
  return rest;
}

export function submitAction(b: Block): SubmitAction {
  const [first, second] = steps(b, "submit");
  return { mode: first?.type === "update" ? "update" : "insert", then: second?.type === "navigate" ? pageArg(second) : "" };
}

export function withSubmitAction(b: Block, a: SubmitAction): Block["actions"] {
  const rest = b.actions.filter((x) => x.trigger !== "submit");
  if (a.mode === "insert" && !a.then) return rest;
  return [...rest, { trigger: "submit", steps: [{ type: a.mode, args: {} }, ...(a.then ? [{ type: "navigate" as const, args: { page: a.then } }] : [])] }];
}

/** Where a button or row link goes: a page's address with the row's key filled in, or null if it can't be built. */
export function hrefTo(route: string | undefined, row: Record<string, unknown> | null): string | null {
  if (!route) return null;
  const key = routeParam(route);
  if (!key) return route;
  const v = row?.[key];
  return v === undefined || v === null || v === "" ? null : fillRoute(route, v);
}
