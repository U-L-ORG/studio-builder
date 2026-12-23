"use client";

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";

export type ContactField = {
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
export type ContactWords = {
  sending: string;
  error: string;
  busy: string;
  missing: string;
  email: string;
  short: string;
  long: string;
  wrong: string;
};

type Props = {
  className?: string;
  style?: CSSProperties;
  /** Which form this is, for app/api/contact. */
  id: string;
  fields: ContactField[];
  button: string;
  thanks: string;
  note?: string;
  noteLink?: { href: string; label: string };
  wide?: boolean;
  words: ContactWords;
  /** The builder: "edit" does nothing, "preview" checks the fields but sends nothing. */
  demo?: "edit" | "preview";
};

type Input = HTMLInputElement | HTMLTextAreaElement;
/** People don't see this one, so only programs fill it in. */
const TRAP = "hp_note";

/** What to tell the visitor about a field, or null when it is right. */
function problem(el: Input, f: ContactField, w: ContactWords): string | null {
  const v = el.validity;
  const n = el.value.trim().length;
  // Spaces alone don't count as an answer.
  const missing = v.valueMissing || (f.required && f.input !== "checkbox" && !n && !v.badInput);
  const short = f.minLength !== undefined && n > 0 && n < f.minLength;
  const long = f.maxLength !== undefined && n > f.maxLength;
  if (v.valid && !missing && !short && !long) return null;
  if (f.message) return f.message;
  if (missing) return w.missing;
  if (v.typeMismatch && f.input === "email") return w.email;
  if (short || v.tooShort) return w.short.replace("{n}", String(f.minLength));
  if (long || v.tooLong) return w.long.replace("{n}", String(f.maxLength));
  return w.wrong;
}

/** A contact form. What visitors send goes to app/api/contact, which saves it and emails it. */
export default function ContactForm({ className, style, id, fields, button, thanks, note, noteLink, wide, words, demo }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error" | "busy">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const opened = useRef(0);
  useEffect(() => {
    opened.current = performance.now();
  }, []);

  const validate = (form: HTMLFormElement, only?: string) => {
    const next: Record<string, string> = only ? { ...errors } : {};
    let first: Input | null = null;
    for (const f of fields) {
      if (only && f.column !== only) continue;
      const el = form.elements.namedItem(f.column) as Input | null;
      if (!el) continue;
      const msg = problem(el, f, words);
      if (msg) {
        next[f.column] = msg;
        first ??= el;
      } else delete next[f.column];
    }
    setErrors(next);
    if (!only) first?.focus();
    return !first;
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (demo === "edit" || state === "sending" || !validate(form)) return;
    if (demo) return setState("sent");
    const data = new FormData(form);
    const answers: Record<string, string | boolean> = {};
    for (const f of fields) answers[f.column] = f.input === "checkbox" ? data.has(f.column) : String(data.get(f.column) ?? "");
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ form: id, answers, trap: data.get(TRAP), ms: Math.round(performance.now() - opened.current), page: location.pathname }),
      });
      if (res.ok) form.reset();
      setState(res.ok ? "sent" : res.status === 429 ? "busy" : "error");
    } catch {
      setState("error");
    }
  };

  const attrs = (f: ContactField) => ({
    name: f.column,
    required: f.required,
    minLength: f.minLength,
    maxLength: f.maxLength ?? (f.input === "textarea" ? 5000 : 300),
    pattern: f.pattern,
    tabIndex: demo === "edit" ? -1 : undefined,
    "aria-invalid": errors[f.column] ? true : undefined,
    "aria-describedby": errors[f.column] ? `${id}-${f.column}-error` : undefined,
  });
  const fill: Record<string, string> = { name: "name", email: "email", tel: "tel", url: "url", company: "organization" };
  const wrong = (f: ContactField) =>
    errors[f.column] ? (
      <small className="cf-error" id={`${id}-${f.column}-error`}>
        {errors[f.column]}
      </small>
    ) : null;

  return (
    <form
      className={className}
      style={style}
      data-contact-form=""
      onSubmit={submit}
      noValidate
      onInput={(e) => {
        const { name } = e.target as Input;
        if (errors[name]) validate(e.currentTarget, name);
        if (state !== "idle" && state !== "sending") setState("idle");
      }}
    >
      <div className="cf-fields" data-wide={wide ? "" : undefined}>
        {fields.map((f) =>
          f.input === "checkbox" ? (
            <div key={f.column} className="cf-full">
              <label className="cf-check">
                <input type="checkbox" name={f.column} required={f.required} tabIndex={demo === "edit" ? -1 : undefined} aria-invalid={errors[f.column] ? true : undefined} aria-describedby={errors[f.column] ? `${id}-${f.column}-error` : undefined} />
                <span>
                  {f.label}
                  {f.required ? " *" : ""}
                </span>
              </label>
              {wrong(f)}
            </div>
          ) : (
            <label key={f.column} className={f.input === "textarea" ? "cf-full" : undefined}>
              <span>
                {f.label}
                {f.required ? " *" : ""}
              </span>
              {f.input === "textarea" ? (
                <textarea rows={5} {...attrs(f)} />
              ) : (
                <input type={f.input} step={f.input === "number" ? "any" : undefined} min={f.min} max={f.max} autoComplete={fill[f.column] ?? fill[f.input]} {...attrs(f)} />
              )}
              {wrong(f)}
            </label>
          ),
        )}
      </div>
      <div className="cf-trap" aria-hidden="true">
        <input type="text" name={TRAP} tabIndex={-1} autoComplete="off" aria-label="Leave this empty" />
      </div>
      <button type="submit" disabled={state === "sending"} tabIndex={demo === "edit" ? -1 : undefined}>
        {state === "sending" ? words.sending : button}
      </button>
      {note || noteLink ? (
        <p className="cf-note">
          {note}
          {note && noteLink ? " " : ""}
          {noteLink ? (
            <a href={noteLink.href} tabIndex={demo === "edit" ? -1 : undefined}>
              {noteLink.label}
            </a>
          ) : null}
        </p>
      ) : null}
      <p className="cf-status" role="status" data-state={state}>
        {state === "sent" ? thanks : state === "error" ? words.error : state === "busy" ? words.busy : ""}
      </p>
    </form>
  );
}
