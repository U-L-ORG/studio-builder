/**
 * components/SaveButton.tsx: a button that adds a row to a table or changes the page's row.
 * `effects`: some button also shows a message or changes a variable, which needs components/Site.
 */
export const saveButtonComponent = (effects: boolean) => `"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { insertRow, updateRow, type Row } from "../lib/data";
import { useRow } from "./Row";${effects ? `\nimport { run, type Effect } from "./Site";` : ""}

/** A value to save: known now, read from the page's row, or the time of the click. */
type Cell = { column: string } & ({ is: unknown } | { field: string } | { now: true });
/** Without a table the button changes the page's row (a detail page). then: the address to go to after saving. */
type Props = { className: string; table?: string; values: Cell[]; then?: string;${effects ? " effects?: Effect[];" : ""} children: React.ReactNode };

export default function SaveButton({ className, table, values, then,${effects ? " effects = []," : ""} children }: Props) {
  const current = useRow();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  useEffect(() => {
    if (state !== "saved") return;
    const t = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(t);
  }, [state]);

  const needsRow = !table || values.some((v) => "field" in v);
  const click = async () => {
    if (needsRow && !current?.row) return;
    const row: Row = {};
    for (const v of values) row[v.column] = "now" in v ? new Date().toISOString() : "field" in v ? (current?.row?.[v.field] ?? null) : v.is;
    setState("saving");
    try {
      if (table) await insertRow(table, row);
      else await updateRow(current!.table, current!.column, current!.row![current!.column], row);
      setState("saved");${effects ? "\n      run(effects);" : ""}
      if (then) router.push(then);
      else if (!table) current!.reload();
    } catch (e) {
      console.error(e);
      setState("error");
    }
  };
  return (
    <>
      <button type="button" className={className} disabled={state === "saving" || (needsRow && !current?.row)} onClick={click}>
        {state === "saving" ? "Saving…" : state === "saved" ? "Saved" : children}
      </button>
      {state === "error" && <span role="alert" className="row-note">That couldn't be saved. Please try again.</span>}
    </>
  );
}
`;
