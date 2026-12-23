import type { Block } from "../schema";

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
export type FormField = {
  column: string;
  label: string;
  input: InputType;
  required: boolean;
  /** Validation rules, checked in the visitor's browser before the form is sent. */
  minLength?: number;
  maxLength?: number;
  /** Numbers only. */
  min?: number;
  max?: number;
  /** A regular expression the whole value must match (HTML pattern), e.g. one of PATTERNS. */
  pattern?: string;
  /** Shown instead of the standard messages when the field isn't right. */
  message?: string;
};

/** The fields of a Form or Contact form block. */
export const formFields = (b: Block): FormField[] => (Array.isArray(b.props.fields) ? (b.props.fields as FormField[]).filter((f) => f && typeof f.column === "string") : []);

export const contactField = (column: string, input: InputType, required = false): FormField => ({ column, label: "", input, required });
/** What a new Contact form asks. Labels are empty, so they follow the site's language. */
export const START_FIELDS: FormField[] = [contactField("name", "text", true), contactField("email", "email", true), contactField("phone", "tel"), contactField("message", "textarea", true)];

/** Ready-made patterns for "Allowed". Written for the browser's `v` regex mode (escaped punctuation). */
export const PATTERNS: { id: string; label: string; re: string }[] = [
  { id: "letters", label: "Letters only", re: "[\\p{L} '\\-]+" },
  { id: "digits", label: "Digits only", re: "[0-9]+" },
  { id: "phone", label: "Phone number", re: "[0-9 +\\(\\)\\-]{6,20}" },
];

/** Standard messages, so the editor's Preview and the exported form say the same thing. */
export const FIELD_MESSAGES = {
  missing: "Please fill this in.",
  email: "Enter an email address, like name@example.com.",
  url: "Enter a full link, starting with https://.",
  short: "Use at least {n} characters.",
  long: "Use at most {n} characters.",
  low: "Enter {n} or more.",
  high: "Enter {n} or less.",
  number: "Enter a number.",
  wrong: "This doesn't look right.",
};

type Validity = Pick<ValidityState, "valid" | "valueMissing" | "typeMismatch" | "tooShort" | "tooLong" | "rangeUnderflow" | "rangeOverflow" | "patternMismatch" | "badInput">;

/** What to tell the visitor about a field the browser found wrong, or null when it is fine. */
export function fieldError(v: Validity, f: FormField, value = ""): string | null {
  const m = FIELD_MESSAGES;
  // The browser only checks lengths on typed values, so check them here too.
  const r = ruleAttrs(f);
  const short = !v.valueMissing && r.minLength !== undefined && value.length > 0 && value.length < r.minLength;
  const long = r.maxLength !== undefined && value.length > r.maxLength;
  if (v.valid && !short && !long) return null;
  if (f.message) return f.message;
  if (v.valueMissing) return m.missing;
  if (v.badInput) return m.number;
  if (v.typeMismatch) return f.input === "email" ? m.email : f.input === "url" ? m.url : m.wrong;
  if (v.tooShort || short) return m.short.replace("{n}", String(f.minLength));
  if (v.tooLong || long) return m.long.replace("{n}", String(f.maxLength));
  if (v.rangeUnderflow) return m.low.replace("{n}", String(f.min));
  if (v.rangeOverflow) return m.high.replace("{n}", String(f.max));
  return m.wrong;
}

/** The input attributes a field's rules become. */
export function ruleAttrs(f: FormField): { minLength?: number; maxLength?: number; min?: number; max?: number; pattern?: string } {
  const out: ReturnType<typeof ruleAttrs> = {};
  const lengths = f.input !== "number" && f.input !== "checkbox" && f.input !== "date";
  if (lengths && typeof f.minLength === "number") out.minLength = f.minLength;
  if (lengths && typeof f.maxLength === "number") out.maxLength = f.maxLength;
  if (f.input === "number" && typeof f.min === "number") out.min = f.min;
  if (f.input === "number" && typeof f.max === "number") out.max = f.max;
  if ((f.input === "text" || f.input === "tel") && f.pattern) out.pattern = f.pattern;
  return out;
}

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
