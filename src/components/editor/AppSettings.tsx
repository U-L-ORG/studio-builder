"use client";

import type { Block } from "@/lib/schema";
import { BINDABLE, boundColumn, clickAction, pageRecord, routeParam, submitAction, withBinding, withClickAction, withSubmitAction, type ClickAction } from "@/lib/data/app";
import { humanize } from "@/lib/data/types";
import { pageName, type PageMeta } from "@/lib/pages";
import { useEditor } from "@/store/editor";
import { usePages } from "@/store/pages";
import { useProject } from "@/store/project";
import { Segmented } from "./controls";

/** Inspector settings for app features: the page's row, bindings, and what buttons, tables and forms do. */

function PageSelect({ label, value, pages, none, onChange, disabled, hint }: { label: string; value: string; pages: PageMeta[]; none: string; onChange: (id: string) => void; disabled?: boolean; hint?: string }) {
  return (
    <label className="sb-field">
      <span>{label}</span>
      <select value={pages.some((p) => p.id === value) ? value : ""} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        <option value="">{none}</option>
        {pages.map((p) => (
          <option key={p.id} value={p.id}>
            {pageName(p)} ({p.route})
          </option>
        ))}
      </select>
      {hint && <small className="sb-hint">{hint}</small>}
    </label>
  );
}

/** Shown with nothing selected: make the open page a detail page of a table. */
export function PageRowSettings() {
  const route = useEditor((s) => s.page.route);
  const root = useEditor((s) => s.page.root);
  const readOnly = useEditor((s) => s.readOnly);
  const tables = useProject((s) => s.project.data.tables);
  if (!tables.length) return null;
  const param = routeParam(route);
  const table = typeof root.props.rowTable === "string" ? root.props.rowTable : "";
  const def = tables.find((t) => t.name === table);
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">This page</h3>
      {!param ? (
        <p className="sb-hint">To show one row of a table on this page, give it an address with a part filled from the row, like /clients/:id (Pages → Name and address).</p>
      ) : (
        <>
          <label className="sb-field">
            <span>Shows a row of</span>
            <select value={table} disabled={readOnly} onChange={(e) => useEditor.getState().updateProps(root.id, { rowTable: e.target.value })}>
              <option value="">Choose a table</option>
              {tables.map((t) => (
                <option key={t.name} value={t.name}>
                  {humanize(t.name)}
                </option>
              ))}
            </select>
          </label>
          <p className="sb-hint">
            {def && !def.columns.some((c) => c.name === param)
              ? `“${def.name}” has no “${param}” column. The address part :${param} must name the column it matches, like :id.`
              : `The row whose “${param}” matches the address. Select a heading, text, button or image to show its values.`}
          </p>
        </>
      )}
    </section>
  );
}

/** Content tab, below the block's own fields. */
export function AppSection({ b }: { b: Block }) {
  const route = useEditor((s) => s.page.route);
  const rowTable = useEditor((s) => s.page.root.props.rowTable);
  const pageId = useEditor((s) => s.page.id);
  const tables = useProject((s) => s.project.data.tables);
  const pages = usePages((s) => s.list);
  const { patch } = useEditor.getState();
  const disabled = !!b.locked;
  const record = pageRecord(route, rowTable);
  const def = record ? tables.find((t) => t.name === record.table) : undefined;
  const bindable = record && def ? (BINDABLE[b.type] ?? []) : [];
  const detailPages = pages.filter((p) => routeParam(p.route));
  const others = pages.filter((p) => p.id !== pageId);
  const parts: React.ReactNode[] = [];

  if (bindable.length) {
    parts.push(
      <section key="bind" className="sb-section">
        <h3 className="sb-section-title">From this page&apos;s row</h3>
        {bindable.map(({ prop, label }) => (
          <label key={prop} className="sb-field">
            <span>{label}</span>
            <select value={boundColumn(b, prop) ?? ""} disabled={disabled} onChange={(e) => patch(b.id, { bindings: withBinding(b, prop, e.target.value || null) })}>
              <option value="">Typed in (not from the row)</option>
              {def!.columns.map((c) => (
                <option key={c.name} value={c.name}>
                  {humanize(c.name)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </section>,
    );
  }

  if (b.type === "button") {
    const a = clickAction(b);
    const set = (next: ClickAction) => patch(b.id, { actions: withClickAction(b, next) });
    const target = a.kind === "navigate" ? pages.find((p) => p.id === a.page) : undefined;
    parts.push(
      <section key="click" className="sb-section">
        <h3 className="sb-section-title">On click</h3>
        <label className="sb-field">
          <span>Action</span>
          <select
            value={a.kind}
            disabled={disabled}
            onChange={(e) => set(e.target.value === "navigate" ? { kind: "navigate", page: others[0]?.id ?? "" } : e.target.value === "delete" ? { kind: "delete", then: "" } : { kind: "link" })}
          >
            <option value="link">Open the link</option>
            <option value="navigate">Go to a page</option>
            <option value="delete">Delete this page&apos;s row</option>
          </select>
        </label>
        {a.kind === "navigate" && (
          <PageSelect
            label="Page"
            value={a.page}
            pages={others}
            none="Choose a page"
            disabled={disabled}
            onChange={(id) => set(id ? { kind: "navigate", page: id } : { kind: "link" })}
            hint={target && routeParam(target.route) ? `A detail page: the button fills :${routeParam(target.route)} from this page's row, so it only works on a detail page of a table with that column.` : undefined}
          />
        )}
        {a.kind === "delete" && (
          <>
            <PageSelect label="Then go to" value={a.then} pages={others.filter((p) => !routeParam(p.route))} none="Stay on this page" disabled={disabled} onChange={(id) => set({ kind: "delete", then: id })} />
            <p className="sb-hint">{record ? "Visitors click twice: the button asks once more before deleting." : "Only works on a detail page: this page has no row (click the empty canvas to set one up)."}</p>
          </>
        )}
      </section>,
    );
  }

  if (b.type === "table" && b.props.table) {
    parts.push(
      <section key="rows" className="sb-section">
        <h3 className="sb-section-title">Rows</h3>
        <PageSelect
          label="Clicking a row opens"
          value={String(b.props.rowLink ?? "")}
          pages={detailPages}
          none={detailPages.length ? "Nothing" : "No detail pages yet"}
          disabled={disabled}
          onChange={(id) => useEditor.getState().updateProps(b.id, { rowLink: id })}
          hint="The first column becomes a link to the page with that row. Detail pages have an address like /clients/:id."
        />
      </section>,
    );
  }

  if (b.type === "form" && b.props.table) {
    const a = submitAction(b);
    parts.push(
      <section key="submit" className="sb-section">
        <h3 className="sb-section-title">On send</h3>
        <Segmented
          label="Saves"
          value={a.mode}
          disabled={disabled}
          options={[
            { value: "insert", label: "A new row" },
            { value: "update", label: "This page's row" },
          ]}
          onChange={(v) => patch(b.id, { actions: withSubmitAction(b, { ...a, mode: v as "insert" | "update" }) })}
        />
        {a.mode === "update" && <p className="sb-hint">Fields start with the row&apos;s values. Works on a detail page of the same table.</p>}
        <PageSelect label="Then go to" value={a.then} pages={others} none="Stay on this page" disabled={disabled} onChange={(id) => patch(b.id, { actions: withSubmitAction(b, { ...a, then: id }) })} />
      </section>,
    );
  }

  return parts.length ? <>{parts}</> : null;
}
