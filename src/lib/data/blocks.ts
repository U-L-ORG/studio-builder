import type { Block } from "../schema";
import { makeBlock } from "../blocks";
import { humanize, inputFor, isAutoColumn, type FormField, type TableDef } from "./types";
import type { RowQuery } from "./client";
import { withBinding, withClickAction, withSubmitAction } from "./app";
import { isRich, slugify, type CmsCollection } from "../project";
import { titleField } from "../cms-pages";

/** How Table and Form blocks read their settings, shared by the canvas and the export. */

const s = (v: unknown) => (typeof v === "string" ? v : "");
const names = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** The columns a Table shows: the chosen ones that still exist, else the first few. */
export function tableColumns(b: Block, def: TableDef): string[] {
  const all = def.columns.map((c) => c.name);
  const chosen = names(b.props.columns).filter((c) => all.includes(c));
  return chosen.length ? chosen : all.filter((c) => c !== "id").slice(0, 5);
}

/** `extra`: columns read but not shown, like the key a row link puts in the address. */
export function tableQuery(b: Block, def: TableDef, extra: string[] = []): Omit<RowQuery, "page" | "search"> {
  const has = (c: string) => def.columns.some((x) => x.name === c);
  const shown = tableColumns(b, def);
  const columns = [...shown, ...extra.filter((c) => has(c) && !shown.includes(c))];
  const size = Number(b.props.pageSize);
  return {
    table: def.name,
    // The id keeps rows apart on screen; it is only shown when chosen.
    columns: has("id") && !columns.includes("id") ? ["id", ...columns] : columns,
    sort: has(s(b.props.sort)) ? s(b.props.sort) : "",
    desc: !!b.props.desc,
    filterColumn: has(s(b.props.filterColumn)) ? s(b.props.filterColumn) : "",
    filterOp: ["eq", "neq", "gt", "lt", "ilike"].includes(s(b.props.filterOp)) ? s(b.props.filterOp) : "eq",
    filterValue: s(b.props.filterValue),
    searchColumns: b.props.search ? def.columns.filter((c) => c.type === "text" && shown.includes(c.name)).map((c) => c.name) : [],
    pageSize: Number.isFinite(size) ? Math.max(1, Math.min(100, Math.round(size))) : 10,
  };
}

export const formFields = (b: Block): FormField[] => (Array.isArray(b.props.fields) ? (b.props.fields as FormField[]).filter((f) => f && typeof f.column === "string") : []);

export const fieldsFor = (def: TableDef): FormField[] =>
  def.columns.filter((c) => !isAutoColumn(c.name) && c.type !== "json").map((c) => ({ column: c.name, label: humanize(c.name), input: inputFor(c), required: !!c.required }));

const place = (type: string, props: Record<string, unknown>, row: number, w: number, h: number, col = 1) => {
  const b = makeBlock(type, { place: { desktop: { col, row, w, h } } });
  return { ...b, props: { ...b.props, ...props } };
};

/** Addresses the generated pages get: /clients for the list, /clients/:id for one row. */
export const listRoute = (def: TableDef) => `/${slugify(def.name) || "rows"}`;
export const detailKey = (def: TableDef) => (def.columns.some((c) => c.name === "id") ? "id" : (def.columns[0]?.name ?? "id"));
export const detailRoute = (def: TableDef) => `${listRoute(def)}/:${detailKey(def)}`;

/**
 * A detail page for one row: its values (bound to the row), a form that saves changes to it,
 * and a delete button. `listPage`: the list page to go back to, if there is one.
 */
export function generateDetail(def: TableDef, listPage: string | null): { rowTable: string; children: Block[] } {
  const key = detailKey(def);
  const titleCol = def.columns.find((c) => c.type === "text" && c.name !== key)?.name ?? key;
  const shown = def.columns.filter((c) => c.name !== titleCol && c.type !== "json").slice(0, 10);
  const heading = place("heading", { text: humanize(def.name).replace(/s$/, ""), level: "h1" }, 1, 18, 1);
  const values: Block[] = [{ ...heading, bindings: withBinding(heading, "text", titleCol) }];
  shown.forEach((c, i) => {
    const value = place("text", { text: "" }, 2 + i, 12, 1, 7);
    values.push(place("text", { text: `**${humanize(c.name)}**` }, 2 + i, 6, 1), { ...value, bindings: withBinding(value, "text", c.name) });
  });
  if (listPage) {
    const back = place("button", { label: "Back to the list", variant: "secondary" }, 2 + shown.length, 4, 1);
    values.push({ ...back, actions: withClickAction(back, { kind: "navigate", page: listPage }) });
  }
  const fields = fieldsFor(def);
  const formRows = Math.max(4, fields.length + 2);
  const form = place("form", { table: def.name, fields, submitLabel: "Save changes", successText: "Saved." }, 2, 9, formRows);
  const del = place("button", { label: "Delete", variant: "secondary" }, 2 + formRows, 3, 1);
  return {
    rowTable: def.name,
    children: [
      makeBlock("section", { children: values }),
      makeBlock("section", {
        children: [
          place("heading", { text: "Edit", level: "h2" }, 1, 18, 1),
          { ...form, actions: withSubmitAction(form, { mode: "update", then: "" }) },
          { ...del, actions: withClickAction(del, { kind: "delete", then: listPage ?? "" }) },
        ],
      }),
    ],
  };
}

/** A page for one CMS item: its title, pictures and the rest of its fields in order, each bound to the item. */
export function generateItemPage(col: CmsCollection): { rowCollection: string; children: Block[] } {
  const title = titleField(col);
  const blocks: Block[] = [];
  let row = 1;
  const heading = place("heading", { text: col.name, level: "h1" }, row++, 18, 1);
  blocks.push(title ? { ...heading, bindings: withBinding(heading, "text", title.id, "cms") } : heading);
  for (const f of col.fields) {
    if (f.id === title?.id || f.type === "toggle") continue;
    if (f.type === "image") {
      const image = place("image", { alt: "" }, row, 18, 7);
      const bound = { ...image, bindings: withBinding(image, "src", f.id, "cms") };
      blocks.push(title ? { ...bound, bindings: withBinding(bound, "alt", title.id, "cms") } : bound);
      row += 7;
    } else if (isRich(f)) {
      const article = place("article", {}, row, 18, 4);
      blocks.push({ ...article, bindings: withBinding(article, "text", f.id, "cms") });
      row += 4;
    } else {
      const h = f.type === "textarea" ? 3 : 1;
      const text = place("text", { text: "" }, row, 18, h);
      blocks.push({ ...text, bindings: withBinding(text, "text", f.id, "cms") });
      row += h;
    }
  }
  return { rowCollection: col.id, children: [makeBlock("section", { children: blocks })] };
}

/** A page's blocks generated from a table: a heading with a live list, or a form. `detailPage`: rows of the list open it. */
export function generate(kind: "list" | "form", def: TableDef, detailPage: string | null = null): Block[] {
  const title = humanize(def.name);
  const fields = fieldsFor(def);
  const body =
    kind === "list"
      ? place("table", { table: def.name, search: def.columns.some((c) => c.type === "text"), ...(detailPage ? { rowLink: detailPage } : {}) }, 2, 18, 6)
      : place("form", { table: def.name, fields }, 2, 9, Math.max(4, fields.length + 2));
  return [makeBlock("section", { children: [place("heading", { text: kind === "list" ? title : `Add to ${title.toLowerCase()}`, level: "h1" }, 1, 18, 1), body] })];
}
