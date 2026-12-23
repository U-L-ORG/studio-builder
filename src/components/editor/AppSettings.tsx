"use client";

import type { Block } from "@/lib/schema";
import { isDropdown } from "@/lib/dropdown";
import {
  BINDABLE,
  boundColumn,
  clickAction,
  conditionOf,
  isVarName,
  pageCollection,
  pageRecord,
  planSave,
  routeParam,
  submitAction,
  varName,
  withBinding,
  withClickAction,
  withCondition,
  withSubmitAction,
  type ClickAction,
  type Effect,
  type SaveAction,
  type SetValue,
  type Variable,
} from "@/lib/data/app";
import { Icon } from "./icons";
import { humanize, isAutoColumn, type TableDef } from "@/lib/data/types";
import { pageName, type PageMeta } from "@/lib/pages";
import { isRich } from "@/lib/project";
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

/** Shown with nothing selected: make the open page show one row of a table, or one CMS item. */
export function PageRowSettings() {
  const route = useEditor((s) => s.page.route);
  const root = useEditor((s) => s.page.root);
  const readOnly = useEditor((s) => s.readOnly);
  const tables = useProject((s) => s.project.data.tables);
  const collections = useProject((s) => s.project.collections);
  if (!tables.length && !collections.length) return null;
  const param = routeParam(route);
  const col = collections.find((c) => c.id === root.props.rowCollection);
  const table = typeof root.props.rowTable === "string" ? root.props.rowTable : "";
  const def = tables.find((t) => t.name === table);
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">This page</h3>
      {!param ? (
        <p className="sb-hint">To show one CMS item or one row of a table on this page, give it an address with a part that changes, like /blog/:slug or /clients/:id (Pages → Name and address).</p>
      ) : (
        <>
          <label className="sb-field">
            <span>Shows one of</span>
            <select
              value={col ? `cms:${col.id}` : def ? `table:${table}` : ""}
              disabled={readOnly}
              onChange={(e) => {
                const [kind, ...rest] = e.target.value.split(":");
                const id = rest.join(":");
                useEditor.getState().updateProps(root.id, { rowTable: kind === "table" ? id : "", rowCollection: kind === "cms" ? id : "" });
              }}
            >
              <option value="">Choose a collection or table</option>
              {collections.length > 0 && (
                <optgroup label="CMS">
                  {collections.map((c) => (
                    <option key={c.id} value={`cms:${c.id}`}>
                      {c.name}
                    </option>
                  ))}
                </optgroup>
              )}
              {tables.length > 0 && (
                <optgroup label="Database tables">
                  {tables.map((t) => (
                    <option key={t.name} value={`table:${t.name}`}>
                      {humanize(t.name)}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
          <p className="sb-hint">
            {col
              ? "Each published item gets its own page here. Select a heading, text, button or image to show its fields."
              : def && !def.columns.some((c) => c.name === param)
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
  const rowCollection = useEditor((s) => s.page.root.props.rowCollection);
  const collections = useProject((s) => s.project.collections);
  const col = collections.find((c) => c.id === pageCollection(route, rowCollection));
  const record = col ? null : pageRecord(route, rowTable);
  const def = record ? tables.find((t) => t.name === record.table) : undefined;
  /** What the page's row or item offers to its blocks. */
  const fields: RowField[] = col ? col.fields.map((f) => ({ key: f.id, label: f.name, kind: f.type === "image" ? ("image" as const) : isRich(f) ? ("article" as const) : f.type === "date" ? ("date" as const) : undefined })) : (def?.columns ?? []).map((c) => ({ key: c.name, label: humanize(c.name) }));
  const bindable = fields.length ? (BINDABLE[b.type] ?? []).filter((x) => col || !x.cms) : [];
  const detailPages = pages.filter((p) => routeParam(p.route));
  const others = pages.filter((p) => p.id !== pageId);
  const parts: React.ReactNode[] = [];

  if (bindable.length) {
    parts.push(
      <section key="bind" className="sb-section">
        <h3 className="sb-section-title">From this page&apos;s {col ? "item" : "row"}</h3>
        {bindable.map(({ prop, label, only, cms }) => (
          <label key={prop} className="sb-field">
            <span>{label}</span>
            <select value={boundColumn(b, prop) ?? ""} disabled={disabled} onChange={(e) => patch(b.id, { bindings: withBinding(b, prop, e.target.value || null, col ? "cms" : "table") })}>
              <option value="">{cms ? "Don't show" : prop === "src" ? "Chosen above" : "Typed in"}</option>
              {fields
                .filter((f) => !col || (only ? f.kind === only : f.kind !== "image" && f.kind !== "article"))
                .map((f) => (
                  <option key={f.key} value={f.key}>
                    {f.label}
                  </option>
                ))}
            </select>
          </label>
        ))}
      </section>,
    );
  }

  if (b.type === "button" && !isDropdown(b)) {
    const a = clickAction(b);
    const set = (next: ClickAction) => patch(b.id, { actions: withClickAction(b, next) });
    const target = a.kind === "navigate" ? pages.find((p) => p.id === a.page) : undefined;
    parts.push(
      <section key="click" className="sb-section">
        <h3 className="sb-section-title">On click</h3>
        <label className="sb-field">
          <span>Action</span>
          <select
            value={a.kind === "save" ? a.mode : a.kind}
            disabled={disabled}
            onChange={(e) => {
              const v = e.target.value;
              const fx = v !== "delete" && a.effects?.length ? { effects: a.effects } : {};
              if (v === "insert" || v === "update") return set({ kind: "save", mode: v, table: v === "update" ? (record?.table ?? "") : (tables[0]?.name ?? ""), values: [], then: "", ...fx });
              set(v === "navigate" ? { kind: "navigate", page: others[0]?.id ?? "", ...fx } : v === "delete" ? { kind: "delete", then: "" } : v === "none" ? { kind: "none", effects: a.effects ?? [] } : { kind: "link", ...fx });
            }}
          >
            <option value="link">Open the link</option>
            <option value="navigate">Go to a page</option>
            <option value="none">Stay on this page</option>
            <option value="insert">Add a row to a table</option>
            <option value="update">Change this page&apos;s row</option>
            <option value="delete">Delete this page&apos;s row</option>
          </select>
        </label>
        {a.kind !== "delete" && <EffectsEditor effects={a.effects ?? []} disabled={disabled} onChange={(effects) => set({ ...a, effects } as ClickAction)} />}
        {a.kind === "save" && (
          <>
            <SaveSettings a={a} tables={tables} def={a.mode === "update" ? def : tables.find((t) => t.name === a.table)} fields={fields} onDetailPage={!!record} disabled={disabled} onChange={(next) => set({ ...next, ...(a.effects ? { effects: a.effects } : {}) })} />
            <PageSelect label="Then go to" value={a.then} pages={others.filter((p) => !routeParam(p.route))} none="Stay on this page" disabled={disabled} onChange={(id) => set({ ...a, then: id })} />
          </>
        )}
        {a.kind === "navigate" && (
          <PageSelect
            label="Page"
            value={a.page}
            pages={others}
            none="Choose a page"
            disabled={disabled}
            onChange={(id) => set(id ? { kind: "navigate", page: id, effects: a.effects } : { kind: "link", effects: a.effects })}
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

  if (b.type === "collection" && b.props.collectionId) {
    parts.push(
      <section key="items" className="sb-section">
        <h3 className="sb-section-title">Items</h3>
        <PageSelect
          label="Clicking a card opens"
          value={String(b.props.itemPage ?? "")}
          pages={detailPages}
          none={detailPages.length ? "Nothing" : "No item page yet"}
          disabled={disabled}
          onChange={(id) => useEditor.getState().updateProps(b.id, { itemPage: id })}
          hint="Choose the page that shows one item of this collection. Make it in CMS → Create item page."
        />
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

  parts.push(<ShowWhen key="when" b={b} />);

  return parts.length ? <>{parts}</> : null;
}

type RowField = { key: string; label: string; kind?: "image" | "article" | "date" };

/** The table and values a button saves. */
function SaveSettings({ a, tables, def, fields, onDetailPage, disabled, onChange }: { a: SaveAction; tables: TableDef[]; def?: TableDef; fields: RowField[]; onDetailPage: boolean; disabled: boolean; onChange: (a: SaveAction) => void }) {
  const put = (i: number, v: SetValue) => onChange({ ...a, values: a.values.map((x, j) => (j === i ? v : x)) });
  const free = def?.columns.filter((c) => !a.values.some((v) => v.column === c.name)) ?? [];
  const missing = a.mode === "insert" ? (def?.columns.filter((c) => c.required && !isAutoColumn(c.name) && !a.values.some((v) => v.column === c.name)) ?? []) : [];
  const { problems } = planSave(a, def, fields.map((f) => f.key));
  if (a.mode === "update" && !onDetailPage) return <p className="sb-hint">Only works on a detail page: this page has no database row (click the empty canvas to set one up).</p>;
  return (
    <>
      {a.mode === "insert" && (
        <label className="sb-field">
          <span>Table</span>
          <select value={def ? a.table : ""} disabled={disabled} onChange={(e) => onChange({ ...a, table: e.target.value, values: [] })}>
            <option value="">{tables.length ? "Choose a table" : "No tables: connect one in the Data panel"}</option>
            {tables.map((t) => (
              <option key={t.name} value={t.name}>
                {humanize(t.name)}
              </option>
            ))}
          </select>
        </label>
      )}
      {def && (
        <div className="sb-field sb-items">
          <span>Values to save</span>
          {a.values.length > 0 && (
            <div className="sb-item-list">
              {a.values.map((v, i) => (
                <div key={v.column} className="sb-item">
                  <div className="sb-item-top">
                    <span>{humanize(v.column)}</span>
                    <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${humanize(v.column)}`} disabled={disabled} onClick={() => onChange({ ...a, values: a.values.filter((_, j) => j !== i) })}>
                      <Icon name="x" size={14} />
                    </button>
                  </div>
                  <label className="sb-field">
                    <span>Comes from</span>
                    <select value={v.how} disabled={disabled} onChange={(e) => put(i, { ...v, how: e.target.value as SetValue["how"], value: e.target.value === "field" ? (fields[0]?.key ?? "") : "" })}>
                      <option value="value">Typed here</option>
                      <option value="now">Date and time of the click</option>
                      {(fields.length > 0 || v.how === "field") && <option value="field">This page</option>}
                    </select>
                  </label>
                  {v.how === "value" && (
                    <label className="sb-field">
                      <span>Value</span>
                      <input key={v.value} className="sb-input" defaultValue={v.value} disabled={disabled} placeholder="Empty" onBlur={(e) => e.target.value !== v.value && put(i, { ...v, value: e.target.value })} />
                    </label>
                  )}
                  {v.how === "field" && (
                    <label className="sb-field">
                      <span>Field</span>
                      <select value={fields.some((f) => f.key === v.value) ? v.value : ""} disabled={disabled} onChange={(e) => put(i, { ...v, value: e.target.value })}>
                        <option value="">Choose</option>
                        {fields.map((f) => (
                          <option key={f.key} value={f.key}>
                            {f.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              ))}
            </div>
          )}
          {free.length > 0 && (
            <select aria-label="Add a value" value="" disabled={disabled} onChange={(e) => e.target.value && onChange({ ...a, values: [...a.values, { column: e.target.value, how: "value", value: "" }] })}>
              <option value="">Add a column…</option>
              {free.map((c) => (
                <option key={c.name} value={c.name}>
                  {humanize(c.name)}
                </option>
              ))}
            </select>
          )}
          {a.values.length > 0 && problems.length > 0 && <small className="sb-hint">This won&apos;t save yet: {problems[0]}.</small>}
          {missing.length > 0 && <small className="sb-hint">The table also needs: {missing.map((c) => humanize(c.name)).join(", ")}.</small>}
          <small className="sb-hint">Visitors can see and change what a button sends, so your table&apos;s row level security must decide what may be saved.</small>
        </div>
      )}
    </>
  );
}

/** Messages and variable changes a button runs, in order, before it goes anywhere. */
function EffectsEditor({ effects, disabled, onChange }: { effects: Effect[]; disabled: boolean; onChange: (e: Effect[]) => void }) {
  const vars = useProject((s) => s.project.variables);
  const put = (i: number, e: Effect) => onChange(effects.map((x, j) => (j === i ? e : x)));
  return (
    <div className="sb-field sb-items">
      <span>Also</span>
      {effects.length > 0 && (
        <div className="sb-item-list">
          {effects.map((e, i) => (
            <div key={i} className="sb-item">
              <div className="sb-item-top">
                <span>{e.type === "toast" ? "Show a message" : "Change a variable"}</span>
                <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Move up" disabled={disabled || i === 0} onClick={() => onChange([...effects.slice(0, i - 1), e, effects[i - 1], ...effects.slice(i + 1)])}>
                  <Icon name="up" size={14} />
                </button>
                <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Remove" disabled={disabled} onClick={() => onChange(effects.filter((_, j) => j !== i))}>
                  <Icon name="x" size={14} />
                </button>
              </div>
              {e.type === "toast" ? (
                <label className="sb-field">
                  <span>Message</span>
                  <input key={e.text} className="sb-input" defaultValue={e.text} placeholder="Added to your list" disabled={disabled} onBlur={(ev) => ev.target.value !== e.text && put(i, { ...e, text: ev.target.value })} />
                </label>
              ) : (
                <>
                  <label className="sb-field">
                    <span>Variable</span>
                    <select value={e.name} disabled={disabled} onChange={(ev) => put(i, { ...e, name: ev.target.value })}>
                      {!vars.some((v) => v.name === e.name) && <option value={e.name}>{e.name || "Choose"}</option>}
                      {vars.map((v) => (
                        <option key={v.name} value={v.name}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="sb-field">
                    <span>Change</span>
                    <select value={e.op} disabled={disabled} onChange={(ev) => put(i, { ...e, op: ev.target.value as typeof e.op })}>
                      <option value="set">Set to</option>
                      <option value="add">Add (a number)</option>
                      <option value="toggle">Switch true / false</option>
                    </select>
                  </label>
                  {e.op !== "toggle" && (
                    <label className="sb-field">
                      <span>{e.op === "add" ? "Amount" : "Value"}</span>
                      <input key={e.value} className="sb-input" defaultValue={e.value} placeholder={e.op === "add" ? "1 or -1" : ""} disabled={disabled} onBlur={(ev) => ev.target.value !== e.value && put(i, { ...e, value: ev.target.value })} />
                    </label>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
      <div>
        <button className="sb-link" disabled={disabled} onClick={() => onChange([...effects, { type: "toast", text: "Done!" }])}>
          Show a message
        </button>
        <button className="sb-link" disabled={disabled || !vars.length} onClick={() => onChange([...effects, { type: "setState", name: vars[0]?.name ?? "", op: "set", value: "" }])}>
          Change a variable
        </button>
      </div>
      {!vars.length && <small className="sb-hint">To change a variable, add one first: click the empty canvas, then Site variables.</small>}
    </div>
  );
}

/** Show the block only while a site variable has (or hasn't) a value. */
function ShowWhen({ b }: { b: Block }) {
  const vars = useProject((s) => s.project.variables);
  const { patch } = useEditor.getState();
  const c = conditionOf(b);
  if (!vars.length && !c) return null;
  const set = (next: typeof c) => patch(b.id, { visibility: withCondition(b, next) });
  return (
    <section className="sb-section">
      <h3 className="sb-section-title">Show only when</h3>
      <label className="sb-field">
        <span>Variable</span>
        <select value={c?.name ?? ""} disabled={!!b.locked} onChange={(e) => set(e.target.value ? { name: e.target.value, op: c?.op ?? "==", value: c?.value ?? "" } : null)}>
          <option value="">Always show</option>
          {c && !vars.some((v) => v.name === c.name) && <option value={c.name}>{c.name} (deleted)</option>}
          {vars.map((v) => (
            <option key={v.name} value={v.name}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
      {c && (
        <>
          <Segmented
            label="Is"
            value={c.op}
            disabled={!!b.locked}
            options={[
              { value: "==", label: "is" },
              { value: "!=", label: "is not" },
            ]}
            onChange={(op) => set({ ...c, op: op as "==" | "!=" })}
          />
          <label className="sb-field">
            <span>Value</span>
            <input key={c.value} className="sb-input" defaultValue={c.value} disabled={!!b.locked} placeholder="e.g. true" onBlur={(e) => e.target.value !== c.value && set({ ...c, value: e.target.value })} />
          </label>
          <p className="sb-hint">Always shown while editing. Try it in Preview.</p>
        </>
      )}
    </section>
  );
}

/** Shown with nothing selected: the site's variables and their starting values. */
export function SiteVariables() {
  const vars = useProject((s) => s.project.variables);
  const setVariables = useProject((s) => s.setVariables);
  const readOnly = useProject((s) => s.readOnly);
  const put = (i: number, v: Variable) => setVariables(vars.map((x, j) => (j === i ? v : x)));
  const fresh = () => {
    let n = 1;
    while (vars.some((v) => v.name === `variable_${n}`)) n++;
    return `variable_${n}`;
  };
  return (
    <section className="sb-section" style={{ marginTop: 20 }}>
      <h3 className="sb-section-title">Site variables</h3>
      <p className="sb-hint">Values that buttons change, like a counter or a switch. Show one in any text with {"{{name}}"}, or show blocks only for some values. Each visitor starts with these values.</p>
      <div className="sb-item-list">
        {vars.map((v, i) => (
          <div key={i} className="sb-item">
            <div className="sb-item-top">
              <span>{v.name}</span>
              <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${v.name}`} disabled={readOnly} onClick={() => setVariables(vars.filter((_, j) => j !== i))}>
                <Icon name="x" size={14} />
              </button>
            </div>
            <label className="sb-field">
              <span>Name</span>
              <input
                key={v.name}
                className="sb-input"
                defaultValue={v.name}
                disabled={readOnly}
                onBlur={(e) => {
                  const name = varName(e.target.value);
                  if (!name || !isVarName(name) || vars.some((x, j) => j !== i && x.name === name)) e.target.value = v.name;
                  else if (name !== v.name) put(i, { ...v, name });
                }}
              />
            </label>
            <label className="sb-field">
              <span>Starts as</span>
              <input key={v.value} className="sb-input" defaultValue={v.value} disabled={readOnly} placeholder="0, false, a word…" onBlur={(e) => e.target.value !== v.value && put(i, { ...v, value: e.target.value })} />
            </label>
          </div>
        ))}
      </div>
      <button className="sb-link" style={{ marginTop: 8 }} disabled={readOnly} onClick={() => setVariables([...vars, { name: fresh(), value: "0" }])}>
        Add a variable
      </button>
    </section>
  );
}
