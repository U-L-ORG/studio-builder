/** The site's own database, as the builder sees it: a connection per environment and the tables blocks use. */

export const COLUMN_TYPES = ["text", "number", "boolean", "date", "datetime", "json"] as const;
export type ColumnType = (typeof COLUMN_TYPES)[number];
export const COLUMN_TYPE_LABELS: Record<ColumnType, string> = {
  text: "Text",
  number: "Number",
  boolean: "Yes / no",
  date: "Date",
  datetime: "Date and time",
  json: "JSON",
};

export type Column = { name: string; type: ColumnType; required?: boolean };
export type TableDef = { name: string; columns: Column[] };

/** url + publishable key. Both are public by design (they ship to visitors' browsers); secret keys are refused. */
export type Connection = { url: string; key: string };
export type DataEnv = "dev" | "prod";
export type ProjectData = { env: DataEnv; dev: Connection | null; prod: Connection | null; tables: TableDef[] };

export const EMPTY_DATA: ProjectData = { env: "dev", dev: null, prod: null, tables: [] };

/** One input of a Form block. `column` is the table column it fills. */
export const INPUT_TYPES = ["text", "textarea", "email", "tel", "url", "number", "date", "checkbox"] as const;
export type InputType = (typeof INPUT_TYPES)[number];
export type FormField = { column: string; label: string; input: InputType; required: boolean };

export function inputFor(c: Column): InputType {
  if (c.type === "number") return "number";
  if (c.type === "boolean") return "checkbox";
  if (c.type === "date" || c.type === "datetime") return "date";
  if (/e-?mail/i.test(c.name)) return "email";
  if (/phone|tel/i.test(c.name)) return "tel";
  if (/url|website|link/i.test(c.name)) return "url";
  if (/message|description|notes?|body|bio/i.test(c.name)) return "textarea";
  return "text";
}

/** "created_at" → "Created at" */
export const humanize = (s: string) => {
  const t = s.replace(/[_-]+/g, " ").trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Columns the database fills in itself, left out of generated forms. */
export const isAutoColumn = (name: string) => /^(id|created_at|updated_at)$/.test(name);
