import type { Block } from "../schema";
import type { Column, TableDef } from "./types";

/**
 * App features on the page tree: detail pages, bindings and actions.
 * The canvas, the inspector and the export all read them through these helpers,
 * so the stored shape (schema.ts Binding and Action) is decided in one place.
 *
 * Stored as:
 * - Detail page: a route with one `:param` segment (`/clients/:id`) and `root.props.rowTable`.
 *   The param's name is the column matched: `/clients/:id` shows the row whose `id` is the address part,
 *   `/posts/:slug` the row whose `slug` is. Links to it only need its address.
 * - CMS item page: the same kind of route and `root.props.rowCollection` (a collection's id). The address part is the
 *   item's own address (lib/cms-pages.ts), whatever the param is called.
 * - Binding: `{ prop: "text", source: "table", path: "row.<column>" }` on the block. On a CMS item page the source is
 *   "cms" and the path holds the field's id.
 * - Button click: `{ trigger: "click", steps: [{ type: "navigate", args: { page } }] }`
 *   or `[{ type: "delete", args: {} }, { type: "navigate", args: { page } }?]`,
 *   or `[{ type: "insert" | "update", args: { table, values } }, { type: "navigate", args: { page } }?]`.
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

/** The CMS collection an item page shows one item of, or null. */
export function pageCollection(route: string, rowCollection: unknown): string | null {
  return (routeParam(route) && s(rowCollection)) || null;
}

// ---------- Bindings ----------

/** Props that can show a value from the page's row, per block type. */
export const BINDABLE: Record<string, { prop: string; label: string; /** The kind of field it takes; any but images and articles otherwise. */ only?: "image" | "article" | "date"; /** Only for CMS items. */ cms?: boolean }[]> = {
  heading: [{ prop: "text", label: "Text" }],
  text: [{ prop: "text", label: "Text" }],
  button: [{ prop: "label", label: "Label" }],
  image: [
    { prop: "src", label: "Image", only: "image" },
    { prop: "alt", label: "Description" },
  ],
  article: [
    { prop: "text", label: "Article", only: "article", cms: true },
    { prop: "cover", label: "Picture on top", only: "image", cms: true },
  ],
  postInfo: [
    { prop: "date", label: "Date", only: "date", cms: true },
    { prop: "author", label: "Author", cms: true },
    { prop: "category", label: "Category", cms: true },
    { prop: "minutes", label: "Reading time of", only: "article", cms: true },
  ],
};

/** The row column (or CMS field id) bound to this prop, or null. */
export function boundColumn(b: Block, prop: string): string | null {
  const x = b.bindings.find((x) => x.prop === prop && (x.source === "table" || x.source === "cms") && x.path.startsWith("row."));
  return x ? x.path.slice(4) : null;
}

export function withBinding(b: Block, prop: string, column: string | null, source: "table" | "cms" = "table"): Block["bindings"] {
  const rest = b.bindings.filter((x) => x.prop !== prop);
  return column ? [...rest, { prop, source, path: `row.${column}` }] : rest;
}

/** The value a bound prop shows: the row's value, or `{column}` as a stand-in while there is no row. */
export function boundValue(b: Block, prop: string, row: Record<string, unknown> | null): { column: string; value: unknown } | null {
  const column = boundColumn(b, prop);
  if (!column) return null;
  return { column, value: row ? row[column] : `{${column}}` };
}

// ---------- Actions ----------

/**
 * Things a button does before (or instead of) going somewhere: show a message, change a variable.
 * Stored as steps ahead of the navigate/delete step: `{ type: "toast", args: { text } }`,
 * `{ type: "setState", args: { name, op, value } }`.
 */
export type VarOp = "set" | "add" | "toggle";
export type Effect = { type: "toast"; text: string } | { type: "setState"; name: string; op: VarOp; value: string };

/** A column a button saves, and where its value comes from: typed, a field of the page's row or item, or the moment of the click. */
export type SetValue = { column: string; how: "value" | "field" | "now"; value: string };
/** Adds a row to a table, or changes the page's own row (`table` is then the page's). */
export type SaveAction = { kind: "save"; mode: "insert" | "update"; table: string; values: SetValue[]; then: string };

/**
 * What a button does on click. `link` follows its own link (the default); `none` only runs its effects.
 * `effects` is left out when there are none. A save runs them once the row is saved.
 */
export type ClickAction = ({ kind: "link" } | { kind: "none" } | { kind: "navigate"; page: string } | { kind: "delete"; then: string } | SaveAction) & { effects?: Effect[] };
export type SubmitAction = { mode: "insert" | "update"; then: string };

const steps = (b: Block, trigger: "click" | "submit") => b.actions.find((a) => a.trigger === trigger)?.steps ?? [];
const pageArg = (step: { args: Record<string, unknown> } | undefined) => s(step?.args.page);
const OPS: VarOp[] = ["set", "add", "toggle"];

function effectOf(step: { type: string; args: Record<string, unknown> }): Effect | null {
  if (step.type === "toast") return { type: "toast", text: s(step.args.text) };
  if (step.type === "setState" && s(step.args.name))
    return { type: "setState", name: s(step.args.name), op: OPS.includes(step.args.op as VarOp) ? (step.args.op as VarOp) : "set", value: s(step.args.value) };
  return null;
}
const effectStep = (e: Effect) => (e.type === "toast" ? { type: "toast" as const, args: { text: e.text } } : { type: "setState" as const, args: { name: e.name, op: e.op, value: e.value } });

export function clickAction(b: Block): ClickAction {
  const all = steps(b, "click");
  const effects = all.map(effectOf).filter((e): e is Effect => !!e);
  const rest = all.filter((x) => x.type !== "toast" && x.type !== "setState");
  const [first, second] = rest;
  const fx = effects.length ? { effects } : {};
  if (first?.type === "navigate" && pageArg(first)) return { kind: "navigate", page: pageArg(first), ...fx };
  if (first?.type === "navigate" && first.args.link) return { kind: "link", ...fx };
  if (first?.type === "delete") return { kind: "delete", then: second?.type === "navigate" ? pageArg(second) : "", ...fx };
  if (first?.type === "insert" || first?.type === "update")
    return { kind: "save", mode: first.type, table: s(first.args.table), values: setValues(first.args.values), then: second?.type === "navigate" ? pageArg(second) : "", ...fx };
  return effects.length ? { kind: "none", effects } : { kind: "link" };
}

const setValues = (v: unknown): SetValue[] =>
  (Array.isArray(v) ? v : [])
    .filter((x) => x && typeof x.column === "string")
    .map((x) => ({ column: x.column, how: x.how === "field" || x.how === "now" ? x.how : "value", value: s(x.value) }));

/** Typed text as its column's type; empty is null. Undefined when it doesn't fit (a word in a number column). */
export function typedValue(text: string, c: Column): unknown {
  const t = text.trim();
  if (!t) return null;
  if (c.type === "number") return Number.isFinite(Number(t)) ? Number(t) : undefined;
  if (c.type === "boolean") return /^(true|yes|1)$/i.test(t) ? true : /^(false|no|0)$/i.test(t) ? false : undefined;
  if (c.type === "json") {
    try {
      return JSON.parse(t);
    } catch {
      return undefined;
    }
  }
  return text;
}

/** One value to save: known now, read from the page's row or item, or the time of the click. */
export type SaveCell = { column: string } & ({ is: unknown } | { field: string } | { now: true });

/**
 * A save's values checked against its table and the page's fields, with what is wrong in words.
 * `fields`: column names or CMS field ids of the page's row; empty on an ordinary page.
 */
export function planSave(a: SaveAction, def: TableDef | undefined, fields: string[]): { cells: SaveCell[]; problems: string[] } {
  if (!def) return { cells: [], problems: ["it has no table to save to"] };
  const cells: SaveCell[] = [];
  const problems: string[] = [];
  for (const v of a.values) {
    const c = def.columns.find((x) => x.name === v.column);
    if (!c) problems.push(`“${def.name}” has no “${v.column}” column`);
    else if (v.how === "now") cells.push({ column: c.name, now: true });
    else if (v.how === "field") {
      if (fields.includes(v.value)) cells.push({ column: c.name, field: v.value });
      else problems.push(`the page has no field to fill “${c.name}” from`);
    } else {
      const is = typedValue(v.value, c);
      if (is === undefined) problems.push(`“${v.value}” doesn't fit the “${c.name}” column`);
      else cells.push({ column: c.name, is });
    }
  }
  if (!a.values.length) problems.push("it has no values to save");
  return { cells, problems };
}

export const saveRow = (cells: SaveCell[], row: Record<string, unknown> | null): Record<string, unknown> =>
  Object.fromEntries(cells.map((c) => [c.column, "now" in c ? new Date().toISOString() : "field" in c ? (row?.[c.field] ?? null) : c.is]));

export function withClickAction(b: Block, a: ClickAction): Block["actions"] {
  const rest = b.actions.filter((x) => x.trigger !== "click");
  const effects = (a.effects ?? []).map(effectStep);
  let main: Block["actions"][number]["steps"] = [];
  if (a.kind === "navigate") main = [{ type: "navigate", args: { page: a.page } }];
  else if (a.kind === "delete") main = [{ type: "delete", args: {} }, ...(a.then ? [{ type: "navigate" as const, args: { page: a.then } }] : [])];
  else if (a.kind === "save") main = [{ type: a.mode, args: { table: a.table, values: a.values } }, ...(a.then ? [{ type: "navigate" as const, args: { page: a.then } }] : [])];
  // With effects, "follow the link" has to be said, or it would read as "do nothing else".
  else if (a.kind === "link" && effects.length) main = [{ type: "navigate", args: { link: true } }];
  const all = [...effects, ...main];
  return all.length ? [...rest, { trigger: "click", steps: all }] : rest;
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

// ---------- Variables ----------

/**
 * Site variables: named values a visitor's clicks change, shown in text with {{name}} and used to show or
 * hide blocks. Defined in the project (Project.variables) with a starting value; in the exported site each
 * visitor's values last for their browser tab (sessionStorage), across pages.
 */
export type Variable = { name: string; value: string };

const VAR_NAME = /^[a-z_][a-z0-9_]*$/i;
export const isVarName = (n: string) => VAR_NAME.test(n);
/** "Cart items" → "cart_items". */
export const varName = (n: string) => n.trim().replace(/[^a-z0-9_]+/gi, "_").replace(/^_+|_+$/g, "").replace(/^(\d)/, "v$1").toLowerCase();

/** A variable's next value after an effect. Numbers add; toggle flips "true"/"false". */
export function applyOp(current: string, op: VarOp, value: string): string {
  if (op === "toggle") return current === "true" ? "false" : "true";
  if (op === "add") {
    const n = (Number(current) || 0) + (Number(value) || 0);
    return String(Math.round(n * 1e9) / 1e9);
  }
  return value;
}

/** Splits text on {{name}} so each name can show its value. Odd entries are names. */
export function splitVars(text: string): string[] {
  return text.split(/\{\{\s*([a-z_][a-z0-9_]*)\s*\}\}/i);
}
export const hasVars = (text: string) => splitVars(text).length > 1;

/** Fills {{name}} from the values; unknown names stay as they are. */
export const fillVars = (text: string, values: Record<string, string>) => splitVars(text).map((p, i) => (i % 2 ? (values[p] ?? `{{${p}}}`) : p)).join("");

/** "Show only when": a variable compared with a value. Stored in block.visibility.when as `name==value` or `name!=value`. */
export type Condition = { name: string; op: "==" | "!="; value: string };

export function conditionOf(b: Block): Condition | null {
  const m = /^([a-z_][a-z0-9_]*)\s*(==|!=)\s*(.*)$/i.exec(b.visibility?.when ?? "");
  return m ? { name: m[1], op: m[2] as Condition["op"], value: m[3] } : null;
}

export function withCondition(b: Block, c: Condition | null): Block["visibility"] {
  const { when: _drop, ...rest } = b.visibility ?? {};
  const v = c ? { ...rest, when: `${c.name}${c.op}${c.value}` } : rest;
  return Object.keys(v).length ? v : undefined;
}

export const passes = (c: Condition, values: Record<string, string>) => ((values[c.name] ?? "") === c.value) === (c.op === "==");
