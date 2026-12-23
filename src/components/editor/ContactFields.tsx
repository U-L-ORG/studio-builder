"use client";

import { useState } from "react";
import type { Block } from "@/lib/schema";
import { ADD_FIELDS, CONTACT_SQL, checkContactTable, isOwnField, newField, sqlEditor, standardLabel } from "@/lib/contact-form";
import { formFields } from "@/lib/data/blocks";
import type { FormField } from "@/lib/data/types";
import { useProject } from "@/store/project";
import { useUi } from "@/store/ui";
import { FieldList } from "./Inspector";

/** Inspector fields of the Contact form block: what it asks, and the table its messages are saved in. */

export function ContactFields({ b, disabled, onChange }: { b: Block; disabled: boolean; onChange: (v: FormField[]) => void }) {
  const language = useProject((s) => s.project.settings.language);
  const fields = formFields(b);
  return (
    <FieldList fields={fields} disabled={disabled} onChange={onChange} placeholder={(f) => standardLabel(f.column, language)}>
      <select className="sb-input" aria-label="Add a field" value="" disabled={disabled || fields.length >= 30} onChange={(e) => e.target.value && onChange([...fields, newField(e.target.value, fields)])}>
        <option value="">Add a field…</option>
        {ADD_FIELDS.filter((x) => isOwnField(x.id) || !fields.some((f) => f.column === x.id)).map((x) => (
          <option key={x.id} value={x.id}>
            {x.label}
          </option>
        ))}
      </select>
    </FieldList>
  );
}

const RESULT = {
  ready: "Ready. Messages will be saved here.",
  missing: "Not set up yet. Copy the setup, paste it in Supabase and press Run.",
  open: "The table is there, but visitors might be able to read it. Copy the setup and run it again.",
};

export function ContactSetup() {
  const data = useProject((s) => s.project.data);
  const [note, setNote] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const conn = data[data.env];
  const env = data.env === "dev" ? "Dev" : "Prod";
  if (!conn)
    return (
      <div className="sb-field sb-items">
        <span>Database</span>
        <small className="sb-hint">Messages are saved in the site&apos;s own Supabase database.</small>
        <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => useUi.getState().setPanel("data")}>
          Connect a database
        </button>
      </div>
    );
  const editor = sqlEditor(conn);
  const check = async () => {
    setBusy(true);
    try {
      const found = await checkContactTable(conn);
      setNote({ text: RESULT[found], error: found !== "ready" });
    } catch (e) {
      setNote({ text: (e as Error).message, error: true });
    }
    setBusy(false);
  };
  const copy = () =>
    navigator.clipboard.writeText(CONTACT_SQL).then(
      () => setNote({ text: "Copied. Paste it in Supabase's SQL Editor and press Run." }),
      () => setNote({ text: "The browser didn't allow copying. The setup is also in docs/CONTACT-FORMS.md.", error: true }),
    );
  return (
    <div className="sb-field sb-items">
      <span>Database ({env})</span>
      <small className="sb-hint">Once per database: copy the setup, run it in Supabase, then check. The live site uses Prod, staging uses Dev.</small>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        <button className="sb-btn" onClick={copy}>
          Copy setup
        </button>
        <button className="sb-btn" disabled={busy} onClick={() => void check()}>
          {busy ? "Checking…" : "Check"}
        </button>
      </div>
      {editor && (
        <a className="sb-link" href={editor} target="_blank" rel="noopener noreferrer">
          Open Supabase&apos;s SQL Editor
        </a>
      )}
      {note && (
        <small className={note.error ? "sb-error" : "sb-hint"} role="status">
          {note.text}
        </small>
      )}
    </div>
  );
}
