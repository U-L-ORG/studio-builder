"use client";

import { isFilterOption, isFiltered } from "@/lib/filter";
import { CategoryFields, OwnCategory } from "./CategoryFields";
import { useEffect, useRef, useState } from "react";
import type { Block, Breakpoint } from "@/lib/schema";
import { CELL_COLS, MOBILE_COLS, frameFor, isCellParent, layoutCells } from "@/lib/cells";
import { START_OPTIONS, blockDef, labelsFor, usesCells, type PropField } from "@/lib/blocks";
import { FIELD_TYPE_LABELS, isRich, type SavedStyle } from "@/lib/project";
import { findBlock, findParent, flatten, hiddenAt, spanAt } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { canCrop, useCrop } from "@/store/crop";
import { useProject } from "@/store/project";
import { INPUT_TYPES, PATTERNS, humanize, inputFor, type FormField } from "@/lib/data/types";
import { fieldsFor, formFields, tableColumns } from "@/lib/data/blocks";
import { useUi } from "@/store/ui";
import { ColorField, FontField, MediaField, NumberField, Segmented, Toggle, WeightOptions } from "./controls";
import { Icon } from "./icons";
import { MotionTab } from "./MotionTab";
import { useBlockStyle } from "./block-style";
import { styleOf } from "./Renderer";
import { AppSection, PageRowSettings, SiteVariables } from "./AppSettings";
import { EffectSettings } from "./EffectsPanel";
import { PageTransitionSettings, TextEffectSettings } from "./MotionSettings";
import { PageSeoSettings } from "./SeoSettings";
import { PageBackgroundSettings } from "./PageBackground";
import { PageAccessSettings } from "./AccessSettings";
import { AnchorField, LinkOptions, LinkPicker, keepAnchor } from "./LinkPicker";
import { HoverSettings } from "./HoverSettings";
import { MenuFromHeader } from "./MobileMenu";
import { SpecialDaysField, TimeZoneField, WeekField, WordsField } from "./BusinessFields";
import { PhotosField } from "./PhotosField";
import { clickAction } from "@/lib/data/app";
import { ContactFields, ContactSetup } from "./ContactFields";
import { bookingButton, bookingShow, isCalendly } from "@/lib/booking";
import { searchLook } from "@/lib/site-search";
import { SearchSources } from "./SiteSearch";
import { isDropdown } from "@/lib/dropdown";

const BPS: { bp: Breakpoint; label: string }[] = [
  { bp: "desktop", label: "Desktop" },
  { bp: "tablet", label: "Tablet" },
  { bp: "mobile", label: "Mobile" },
];
type Tab = "content" | "style" | "layout" | "motion";

export function Inspector() {
  const selection = useEditor((s) => s.selection);
  const root = useEditor((s) => s.page.root);
  const [tab, setTab] = useState<Tab>("content");
  const motionMode = useUi((s) => s.mode === "motion");
  useEffect(() => setTab((t) => (motionMode ? "motion" : t === "motion" ? "content" : t)), [motionMode]);
  const blocks = selection.map((id) => findBlock(root, id)).filter((b): b is Block => !!b);
  const single = blocks.length === 1 ? blocks[0] : null;

  return (
    <div className="sb-panel">
      {single ? (
        <div className="sb-tabs" role="tablist" aria-label="Settings">
          {(["content", "style", "layout", "motion"] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
              {t === "content" ? "Content" : t === "style" ? "Style" : t === "layout" ? "Layout" : "Motion"}
            </button>
          ))}
        </div>
      ) : (
        <div className="sb-panel-head">
          <h2 className="sb-panel-title">{blocks.length ? "All settings" : "Page settings"}</h2>
        </div>
      )}
      <div className="sb-panel-body" style={{ padding: 16 }}>
        {blocks.length === 0 && (
          <>
            <p className="sb-hint">Select a block on the canvas or in Layers to see its own settings here.</p>
            <PageBackgroundSettings />
            <PageRowSettings />
            <PageAccessSettings />
            <PageSeoSettings />
            <EffectSettings b={root} />
            <PageTransitionSettings />
            <SiteVariables />
          </>
        )}
        {blocks.length > 1 && <Multi count={blocks.length} />}
        {single && <Single key={single.id} block={single} tab={tab} />}
      </div>
    </div>
  );
}

function Multi({ count }: { count: number }) {
  const { duplicateSelected, removeSelected, alignSelected } = useEditor.getState();
  const aligns: { to: Parameters<typeof alignSelected>[0]; label: string }[] = [
    { to: "left", label: "Left" },
    { to: "center", label: "Centre" },
    { to: "right", label: "Right" },
    { to: "top", label: "Top" },
    { to: "middle", label: "Middle" },
    { to: "bottom", label: "Bottom" },
  ];
  return (
    <div className="sb-stack">
      <div className="sb-title">{count} blocks selected</div>
      <div style={{ display: "flex", gap: 8 }}>
        <button className="sb-btn" onClick={duplicateSelected}>Duplicate</button>
        <button className="sb-btn sb-btn--danger" onClick={removeSelected}>Delete</button>
      </div>
      <div className="sb-section-title">Align</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
        {aligns.map((a) => (
          <button key={a.to} className="sb-btn" onClick={() => alignSelected(a.to)}>
            {a.label}
          </button>
        ))}
      </div>
      <p className="sb-hint">
        Drag any of them to move them together, or use the arrow keys (Shift for three squares). Shift-click adds or removes a block; drag a box on empty
        squares (or hold Shift and drag anywhere) to select several.
      </p>
    </div>
  );
}

function Single({ block: b, tab }: { block: Block; tab: Tab }) {
  const label = useEditor((s) => labelsFor(s.page.root).get(b.id) ?? b.type);
  const def = blockDef(b.type);
  return (
    <div className="sb-stack" style={{ gap: 20 }}>
      <div className="sb-block-head">
        <span className="sb-layer-icon" data-container={def?.container || undefined}>
          <Icon name={b.type} size={16} />
        </span>
        <div style={{ minWidth: 0 }}>
          <div className="sb-title">{label}</div>
          <div className="sb-hint">
            {def?.label ?? b.type}
            {b.locked ? " · locked" : ""}
          </div>
        </div>
      </div>
      {tab === "content" && <ContentTab b={b} />}
      {tab === "style" && <StyleTab b={b} />}
      {tab === "layout" && <LayoutTab b={b} />}
      {tab === "motion" && (
        <>
          <EffectSettings b={b} />
          <TextEffectSettings b={b} />
          <MotionTab b={b} />
        </>
      )}
    </div>
  );
}

function ContentTab({ b }: { b: Block }) {
  const updateProps = useEditor((s) => s.updateProps);
  const def = blockDef(b.type);
  // A button with an action doesn't use its link.
  const fields = (def?.fields ?? []).filter((f) => !(b.type === "button" && (f.key === "href" || f.key === "newTab") && clickAction(b).kind !== "link") && !hiddenField(b, f.key));
  const filteredGrid = useEditor((s) => {
    const parent = findParent(s.page.root, b.id)?.parent;
    return parent && isFiltered(parent) ? parent : null;
  });
  if (!fields.length && !filteredGrid) return <p className="sb-hint">This block has no content settings. Use the Style and Layout tabs.</p>;
  return (
    <div className="sb-stack">
      {b.type === "mobileMenu" && <MenuFromHeader b={b} />}
      {fields.map((f) => (
        <Field
          key={f.key}
          b={b}
          field={f}
          disabled={!!b.locked}
          onChange={(v) =>
            updateProps(b.id, {
              [f.key]: v,
              ...(b.type === "image" && f.key === "focus" ? { crop: undefined } : {}),
              ...(f.key === "dropdown" && v && !b.props.options ? { options: structuredClone(START_OPTIONS) } : {}),
            })
          }
        />
      ))}
      {filteredGrid && <OwnCategory b={b} grid={filteredGrid} />}
      {b.type === "image" && <MovePicture b={b} />}
      {b.type === "section" && <AnchorField b={b} />}
      <AppSection b={b} />
    </div>
  );
}

/** Starts moving the picture on the canvas. */
function MovePicture({ b }: { b: Block }) {
  const on = useCrop((s) => s.id === b.id);
  if (!canCrop(b)) return null;
  return (
    <div>
      <button className="sb-btn" aria-pressed={on} onClick={() => (on ? useCrop.getState().stop() : useCrop.getState().start(b.id))}>
        {on ? "Done moving" : "Move or zoom the picture"}
      </button>
    </div>
  );
}

function Field({ b, field: f, disabled, onChange }: { b: Block; field: PropField; disabled: boolean; onChange: (v: unknown) => void }) {
  const value = b.props[f.key];
  const onSquares = useEditor((s) => isCellParent(findParent(s.page.root, b.id)?.parent));
  const collections = useProject((s) => s.project.collections);
  const tables = useProject((s) => s.project.data.tables);
  const updateProps = useEditor((s) => s.updateProps);
  const table = tables.find((t) => t.name === b.props.table);
  // The condition only matters once a column is chosen.
  if (b.type === "table" && (f.key === "filterOp" || f.key === "filterValue") && !b.props.filterColumn) return null;
  switch (f.kind) {
    case "table":
      return (
        <div className="sb-field">
          <label className="sb-field">
            <span>{f.label}</span>
            <select
              value={String(value ?? "")}
              disabled={disabled}
              onChange={(e) => {
                const t = tables.find((x) => x.name === e.target.value);
                // Settings that name columns of the old table don't carry over.
                updateProps(b.id, b.type === "form" ? { table: e.target.value, fields: t ? fieldsFor(t) : [] } : { table: e.target.value, columns: [], sort: "", filterColumn: "", filterValue: "" });
              }}
            >
              <option value="">{tables.length ? "Choose a table" : "No tables yet"}</option>
              {tables.map((t) => (
                <option key={t.name} value={t.name}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          {!tables.length && (
            <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => useUi.getState().setPanel("data")}>
              Connect a database
            </button>
          )}
        </div>
      );
    case "tableColumn":
      return table ? (
        <label className="sb-field">
          <span>{f.label}</span>
          <select value={String(value ?? "")} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
            <option value="">{f.none}</option>
            {table.columns.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      ) : null;
    case "tableColumns": {
      if (!table) return null;
      const shown = tableColumns(b, table);
      return (
        <fieldset className="sb-field sb-plain-fieldset" disabled={disabled}>
          <legend>{f.label}</legend>
          {table.columns.map((c) => (
            <label key={c.name} className="sb-check">
              <input
                type="checkbox"
                checked={shown.includes(c.name)}
                onChange={(e) => onChange(e.target.checked ? [...shown, c.name] : shown.length > 1 ? shown.filter((x) => x !== c.name) : shown)}
              />
              {c.name}
            </label>
          ))}
        </fieldset>
      );
    }
    case "items":
      return <ItemsField key={b.id} field={f} value={value} disabled={disabled} onChange={onChange} />;
    case "photos":
      return <PhotosField key={b.id} b={b} disabled={disabled} />;
    case "categories":
      return <CategoryFields key={b.id} grid={b} disabled={disabled} />;
    case "week":
      return <WeekField b={b} disabled={disabled} onChange={onChange} />;
    case "specialDays":
      return <SpecialDaysField b={b} disabled={disabled} onChange={onChange} />;
    case "timeZone":
      return <TimeZoneField label={f.label} hint={b.type === "countdown" ? "The clock the date and time are on. It ends at the same moment for every visitor." : undefined} value={value} disabled={disabled} onChange={onChange} />;
    case "dateTime":
      return (
        <label className="sb-field">
          <span>{f.label}</span>
          <input className="sb-input" type="datetime-local" value={typeof value === "string" ? value : ""} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
          {f.hint && <small className="sb-hint">{f.hint}</small>}
        </label>
      );
    case "words":
      return <WordsField key={b.id} b={b} disabled={disabled} onChange={onChange} />;
    case "contactFields":
      return <ContactFields key={b.id} b={b} disabled={disabled} onChange={onChange} />;
    case "searchSources":
      return <SearchSources key={b.id} b={b} disabled={disabled} onChange={onChange} />;
    case "contactSetup":
      return <ContactSetup key={b.id} />;
    case "formFields":
      return table ? <FormFields key={b.id} b={b} disabled={disabled} onChange={onChange} /> : null;
    case "toggle": {
      const hint = b.type === "image" && f.key === "fit" && onSquares ? "On: the whole picture fits inside the block. Off: it fills the block and crops the edges." : f.hint;
      return <Toggle label={f.label} hint={hint} checked={!!value} disabled={disabled} onChange={onChange} />;
    }
    case "media":
      return <MediaField label={f.label} accept={f.accept} value={value} disabled={disabled} onChange={onChange} />;
    case "number":
      // On squares an image's height is its block's height, set by resizing.
      if (b.type === "image" && f.key === "height" && (onSquares || b.props.fit !== false)) return null;
      if (b.type === "image" && f.key === "focus") return null;
      // Carousels and charts on squares take their block's height.
      if ((b.type === "carousel" || b.type === "chart" || b.type === "embed" || b.type === "mapEmbed" || b.type === "booking" || b.type === "compare") && f.key === "height" && onSquares) return null;
      return <NumberField label={f.label} value={value} min={f.min} max={f.max} step={f.step} unit={f.unit} disabled={disabled} onChange={(v) => v !== undefined && onChange(v)} />;
    case "select":
      if (f.options.length <= 4) {
        return <Segmented label={f.label} hint={f.hint} value={String(value ?? f.options[0])} disabled={disabled} options={f.options.map((o, i) => ({ value: o, label: f.labels?.[i] ?? cap(o) }))} onChange={onChange} />;
      }
      if (b.type === "image" && f.key === "focus" && b.props.fit !== false) return null;
      const byHand = b.type === "image" && f.key === "focus" && !!b.props.crop;
      return (
        <label className="sb-field">
          <span>{f.label}</span>
          <select value={byHand ? "" : String(value ?? f.options[0])} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
            {byHand && <option value="" disabled>Placed by hand</option>}
            {f.options.map((o, i) => (
              <option key={o} value={o}>
                {f.labels?.[i] ?? cap(o)}
              </option>
            ))}
          </select>
        </label>
      );
    case "collection":
      return (
        <label className="sb-field">
          <span>{f.label}</span>
          <select value={String(value ?? "")} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
            <option value="">{collections.length ? "Choose a collection" : "No collections yet: create one in CMS"}</option>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.items.length})
              </option>
            ))}
          </select>
        </label>
      );
    case "collectionField": {
      const col = collections.find((c) => c.id === b.props.collectionId);
      if (!col) return null;
      const opts = col.fields.filter((fl) => !isRich(fl) && (!f.fieldTypes || f.fieldTypes.includes(fl.type)));
      return (
        <label className="sb-field">
          <span>{f.label}</span>
          <select value={String(value ?? "")} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
            <option value="">{f.none ?? "Don't show"}</option>
            {opts.map((fl) => (
              <option key={fl.id} value={fl.id}>
                {fl.name} · {FIELD_TYPE_LABELS[fl.type]}
              </option>
            ))}
          </select>
          {f.hint && <small className="sb-hint">{f.hint}</small>}
        </label>
      );
    }
    default: {
      const text = (
        <label className="sb-field">
          <span>{f.label}</span>
          <DraftText
            key={b.id}
            kind={f.kind === "textarea" || f.kind === "code" ? f.kind : "text"}
            value={typeof value === "string" ? value : ""}
            placeholder={"placeholder" in f ? f.placeholder : undefined}
            disabled={disabled}
            onChange={
              f.kind === "url"
                ? (v) => {
                    keepAnchor(v);
                    onChange(v);
                  }
                : onChange
            }
            list={f.kind === "url" ? "sb-inspector-pages" : undefined}
          />
          {f.kind === "url" && <LinkOptions id="sb-inspector-pages" />}
          {"hint" in f && f.hint && <small className="sb-hint">{f.hint}</small>}
          {f.kind === "textarea" && (b.type === "text" || b.type === "heading") && (
            <small className="sb-hint">
              {b.type === "text" ? "**bold**, " : ""}_italic_, [link](/page), {"{{variable}}"}. Or double-click the text on the canvas.
            </small>
          )}
        </label>
      );
      if (f.kind !== "url") return text;
      return (
        <div className="sb-field">
          {text}
          <LinkPicker label={f.label} value={typeof value === "string" ? value : ""} disabled={disabled} onPick={onChange} />
        </div>
      );
    }
  }
}

/** Settings that only matter for some choices of the others. */
function hiddenField(b: Block, key: string): boolean {
  if (isFilterOption(key)) return !isFiltered(b);
  if (b.type === "button") return isDropdown(b) ? key === "href" || key === "newTab" : ["options", "listAlign", "listLook", "showInEditor"].includes(key);
  if (b.type === "popup") {
    const byClick = b.props.opens !== "load";
    return byClick ? key === "delay" || key === "once" : key === "label" || key === "variant";
  }
  if (b.type === "photoGallery") return (key === "shape" && b.props.layout === "masonry") || (key === "zoom" && b.props.opens === false);
  if (b.type === "openingHours") return key === "group" && b.props.show === "status";
  if (b.type === "countdown") return key === "message" && b.props.after !== "message";
  if (b.type === "booking") {
    if (key === "siteColors") return bookingShow(b) === "tab" || !isCalendly(b);
    if (key === "openLink") return bookingShow(b) === "tab";
    if (key === "load" || key === "height") return bookingButton(b);
    if (key === "words") return bookingShow(b) === "tab";
    return ["label", "variant", "fullWidth"].includes(key) && !bookingButton(b);
  }
  if (b.type === "siteSearch") return (key === "align" && searchLook(b) === "field") || (key === "label" && searchLook(b) !== "word");
  if (b.type === "contactButton") {
    const channel = b.props.channel;
    const corner = b.props.position === "left" || b.props.position === "right";
    if (key === "phone") return channel === "email";
    if (key === "message") return channel === "viber" || channel === "call" || channel === "email";
    if (key === "email" || key === "subject") return channel !== "email";
    if (key === "colors") return channel === "call" || channel === "email";
    if (key === "iconOnly") return !corner;
    if (key === "icon") return corner && b.props.iconOnly !== false;
    return corner && (key === "variant" || key === "fullWidth");
  }
  if (b.type === "mobileMenu") return key === "ctaHref" && !b.props.ctaLabel;
  if (b.type === "carousel") return key === "interval" && !b.props.autoplay;
  if (b.type === "section" && (key === "pinShadow" || key === "pinHide")) return b.props.pin !== "top";
  if (b.type === "story") return key === "side" && b.props.kind === "side";
  if (b.type === "embed") return b.props.mode === "html" ? key === "url" : key === "code" || key === "isolated";
  return false;
}

/** A list of entries (tabs, questions, slides, chart rows), each with the same few fields. */
function ItemsField({ field: f, value, disabled, onChange }: { field: Extract<PropField, { kind: "items" }>; value: unknown; disabled: boolean; onChange: (v: unknown) => void }) {
  const items = (Array.isArray(value) ? value : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
  const put = (i: number, patch: Record<string, unknown>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const min = f.min ?? 0;
  const max = f.max ?? 50;
  return (
    <div className="sb-field sb-items">
      <span>{f.label}</span>
      {f.fields.some((sf) => sf.kind === "url") && <LinkOptions id="sb-item-pages" />}
      <div className="sb-item-list">
        {items.map((it, i) => (
          <div key={i} className="sb-item">
            <div className="sb-item-top">
              <span>
                {f.item} {i + 1}
              </span>
              <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Move ${f.item.toLowerCase()} ${i + 1} up`} disabled={disabled || i === 0} onClick={() => onChange([...items.slice(0, i - 1), it, items[i - 1], ...items.slice(i + 1)])}>
                <Icon name="up" size={14} />
              </button>
              <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${f.item.toLowerCase()} ${i + 1}`} disabled={disabled || items.length <= min} onClick={() => onChange(items.filter((_, j) => j !== i))}>
                <Icon name="x" size={14} />
              </button>
            </div>
            {f.fields.map((sf) =>
              sf.kind === "media" ? (
                <MediaField key={sf.key} label={sf.label} accept="image" value={it[sf.key]} disabled={disabled} onChange={(v) => put(i, { [sf.key]: v })} />
              ) : sf.kind === "number" ? (
                <NumberField key={sf.key} label={sf.label} value={it[sf.key]} disabled={disabled} onChange={(v) => v !== undefined && put(i, { [sf.key]: v })} />
              ) : sf.kind === "toggle" ? (
                <Toggle key={sf.key} label={sf.label} checked={!!it[sf.key]} disabled={disabled} onChange={(v) => put(i, { [sf.key]: v })} />
              ) : sf.kind === "url" ? (
                <div key={sf.key} className="sb-field">
                  <label className="sb-field">
                    <span>{sf.label}</span>
                    <DraftText
                      kind="text"
                      value={typeof it[sf.key] === "string" ? (it[sf.key] as string) : ""}
                      placeholder={sf.placeholder}
                      disabled={disabled}
                      list="sb-item-pages"
                      onChange={(v) => {
                        keepAnchor(v);
                        put(i, { [sf.key]: v });
                      }}
                    />
                  </label>
                  <LinkPicker label={`${f.item} ${i + 1}`} value={typeof it[sf.key] === "string" ? (it[sf.key] as string) : ""} disabled={disabled} onPick={(v) => put(i, { [sf.key]: v })} />
                </div>
              ) : (
                <label key={sf.key} className="sb-field">
                  <span>{sf.label}</span>
                  <DraftText kind={sf.kind} value={typeof it[sf.key] === "string" ? (it[sf.key] as string) : ""} placeholder={sf.placeholder} disabled={disabled} onChange={(v) => put(i, { [sf.key]: v })} />
                </label>
              ),
            )}
          </div>
        ))}
      </div>
      <button className="sb-link" style={{ alignSelf: "flex-start" }} disabled={disabled || items.length >= max} onClick={() => onChange([...items, structuredClone(f.blank)])}>
        Add {f.item.toLowerCase()}
      </button>
    </div>
  );
}

/** Text that applies shortly after typing stops (one undo step per pause), and at once on blur or when it closes. */
export function DraftText({
  kind,
  value,
  placeholder,
  disabled,
  onChange,
  list,
}: {
  list?: string;
  kind: "textarea" | "text" | "code";
  value: string;
  placeholder?: string;
  disabled?: boolean;
  onChange: (v: string) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; apply: () => void } | null>(null);
  const apply = () => {
    const p = pending.current;
    if (!p) return;
    clearTimeout(p.timer);
    pending.current = null;
    p.apply();
  };
  useEffect(() => apply, []);
  const common = {
    disabled,
    placeholder,
    value: draft ?? value,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const next = e.target.value;
      setDraft(next);
      if (pending.current) clearTimeout(pending.current.timer);
      pending.current = { timer: setTimeout(apply, 500), apply: () => onChange(next) };
    },
    onBlur: () => {
      apply();
      setDraft(null);
    },
  };
  if (kind === "code") return <textarea className="sb-code" rows={8} spellCheck={false} autoCapitalize="off" autoCorrect="off" {...common} />;
  return kind === "textarea" ? <textarea rows={3} {...common} /> : <input type={kind} list={list} {...common} />;
}

/** The inputs of a Form block, one per table column it fills. */
function FormFields({ b, disabled, onChange }: { b: Block; disabled: boolean; onChange: (v: FormField[]) => void }) {
  const table = useProject((s) => s.project.data.tables.find((t) => t.name === b.props.table));
  const fields = formFields(b);
  const left = (table?.columns ?? []).filter((c) => !fields.some((f) => f.column === c.name));
  return (
    <FieldList fields={fields} disabled={disabled} onChange={onChange}>
      {left.length > 0 && (
        <select
          className="sb-input"
          aria-label="Add a field"
          value=""
          disabled={disabled}
          onChange={(e) => {
            const c = left.find((x) => x.name === e.target.value);
            if (c) onChange([...fields, { column: c.name, label: humanize(c.name), input: inputFor(c), required: !!c.required }]);
          }}
        >
          <option value="">Add a field…</option>
          {left.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      )}
    </FieldList>
  );
}

/** A form's fields with their settings. `placeholder`: the label a field has when none is typed. `children`: the way to add one. */
export function FieldList({ fields, disabled, onChange, placeholder, children }: { fields: FormField[]; disabled: boolean; onChange: (v: FormField[]) => void; placeholder?: (f: FormField) => string; children: React.ReactNode }) {
  const put = (i: number, patch: Partial<FormField>) => onChange(fields.map((f, j) => (j === i ? { ...f, ...patch } : f)));
  const named = (f: FormField) => f.label || placeholder?.(f) || f.column;
  return (
    <div className="sb-field sb-items">
      <span>Fields</span>
      {fields.map((f, i) => (
        <div key={f.column} className="sb-form-field">
          <div className="sb-form-field-top">
            <input key={f.label} className="sb-input" aria-label={`Label for ${f.column}`} defaultValue={f.label} placeholder={placeholder?.(f)} disabled={disabled} onBlur={(e) => e.target.value !== f.label && put(i, { label: e.target.value })} />
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Move ${named(f)} up`} disabled={disabled || i === 0} onClick={() => onChange([...fields.slice(0, i - 1), f, fields[i - 1], ...fields.slice(i + 1)])}>
              <Icon name="up" size={14} />
            </button>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${named(f)}`} disabled={disabled} onClick={() => onChange(fields.filter((_, j) => j !== i))}>
              <Icon name="x" size={14} />
            </button>
          </div>
          <div className="sb-form-field-top">
            <select className="sb-input" aria-label={`Type of ${f.column}`} value={f.input} disabled={disabled} onChange={(e) => put(i, { input: e.target.value as FormField["input"] })}>
              {INPUT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {{ text: "Short text", textarea: "Long text", email: "Email", tel: "Phone", url: "Link", number: "Number", date: "Date", checkbox: "Checkbox" }[t]}
                </option>
              ))}
            </select>
            <label className="sb-check">
              <input type="checkbox" checked={f.required} disabled={disabled} onChange={(e) => put(i, { required: e.target.checked })} />
              Required
            </label>
          </div>
          {f.input !== "checkbox" && <FieldRules f={f} disabled={disabled} onChange={(patch) => put(i, patch)} />}
        </div>
      ))}
      {children}
    </div>
  );
}

/** Validation rules for one form field: lengths, number range, allowed characters, own message. */
function FieldRules({ f, disabled, onChange }: { f: FormField; disabled: boolean; onChange: (patch: Partial<FormField>) => void }) {
  const lengths = f.input !== "number" && f.input !== "date";
  const patterned = f.input === "text" || f.input === "tel";
  const preset = !f.pattern ? "" : (PATTERNS.find((p) => p.re === f.pattern)?.id ?? "custom");
  const count = [f.minLength, f.maxLength, f.min, f.max, f.pattern, f.message].filter((x) => x !== undefined && x !== "").length;
  const numberIn = (label: string, key: "minLength" | "maxLength" | "min" | "max") => (
    <label className="sb-field">
      <span>{label}</span>
      <input
        key={String(f[key] ?? "")}
        className="sb-input"
        type="number"
        min={key.endsWith("Length") ? 0 : undefined}
        defaultValue={f[key] ?? ""}
        disabled={disabled}
        onBlur={(e) => {
          const v = e.target.value.trim() === "" ? undefined : Number(e.target.value);
          if (v !== f[key] && (v === undefined || Number.isFinite(v))) onChange({ [key]: v });
        }}
      />
    </label>
  );
  return (
    <details className="sb-rules">
      <summary>Rules{count ? ` (${count})` : ""}</summary>
      {lengths && numberIn("Min characters", "minLength")}
      {lengths && numberIn("Max characters", "maxLength")}
      {f.input === "number" && numberIn("Smallest", "min")}
      {f.input === "number" && numberIn("Largest", "max")}
      {patterned && (
        <label className="sb-field">
          <span>Allowed</span>
          <select value={preset} disabled={disabled} onChange={(e) => onChange({ pattern: e.target.value === "custom" ? (f.pattern ?? ".*") : (PATTERNS.find((p) => p.id === e.target.value)?.re ?? undefined) })}>
            <option value="">Anything</option>
            {PATTERNS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            <option value="custom">Pattern (regular expression)</option>
          </select>
        </label>
      )}
      {patterned && preset === "custom" && (
        <label className="sb-field">
          <span>Pattern</span>
          <input key={f.pattern} className="sb-input" defaultValue={f.pattern} disabled={disabled} placeholder="[A-Z]{2}[0-9]{4}" onBlur={(e) => e.target.value !== f.pattern && onChange({ pattern: e.target.value || undefined })} />
        </label>
      )}
      <label className="sb-field">
        <span>Message</span>
        <input key={f.message ?? ""} className="sb-input" defaultValue={f.message ?? ""} disabled={disabled} placeholder="Shown when it isn't right" onBlur={(e) => e.target.value !== (f.message ?? "") && onChange({ message: e.target.value || undefined })} />
      </label>
    </details>
  );
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function StyleTab({ b }: { b: Block }) {
  const updateProps = useEditor((s) => s.updateProps);
  const { style: s, set, linked } = useBlockStyle(b);
  const def = blockDef(b.type);
  const groups = def?.style ?? [];
  const container = !!def?.container;
  const disabled = !!b.locked;
  if (!groups.length) return <p className="sb-hint">This block has no style options.</p>;
  const hasStyle = Object.keys(s).length > 0;

  return (
    <div className="sb-stack" style={{ gap: 22 }}>
      <SavedStyleBar b={b} linked={linked} disabled={disabled} />
      {groups.includes("text") && (
        <section className="sb-section">
          <h3 className="sb-section-title">{container ? "Text inside" : "Text"}</h3>
          <FontField label="Font" value={s.font} onChange={(v) => set({ font: v })} />
          <ColorField label="Text colour" value={s.color} onChange={(v) => set({ color: v })} />
          {!container && (
            <>
              <div className="sb-row2">
                <NumberField label="Size" unit="px" min={8} max={200} value={s.size} disabled={disabled} onChange={(v) => set({ size: v })} />
                <label className="sb-field">
                  <span>Weight</span>
                  <select value={String(s.weight ?? "")} disabled={disabled} onChange={(e) => set({ weight: e.target.value ? Number(e.target.value) : undefined })}>
                    <WeightOptions />
                  </select>
                </label>
              </div>
              <div className="sb-row2">
                <NumberField label="Line height" min={0.8} max={3} step={0.05} value={s.lineHeight} disabled={disabled} onChange={(v) => set({ lineHeight: v })} />
                <NumberField label="Letter spacing" unit="em" min={-0.1} max={0.5} step={0.01} value={s.letterSpacing} disabled={disabled} onChange={(v) => set({ letterSpacing: v })} />
              </div>
              <div style={{ display: "flex", gap: 16 }}>
                <Toggle label="Uppercase" checked={s.transform === "uppercase"} disabled={disabled} onChange={(v) => set({ transform: v ? "uppercase" : undefined })} />
                <Toggle label="Italic" checked={!!s.italic} disabled={disabled} onChange={(v) => set({ italic: v })} />
              </div>
            </>
          )}
        </section>
      )}
      {groups.includes("box") && (
        <section className="sb-section">
          <h3 className="sb-section-title">{b.type === "divider" ? "Line" : "Background and border"}</h3>
          {b.type !== "image" && b.type !== "video" && <ColorField label={b.type === "divider" ? "Line colour" : "Background"} value={s.bg} onChange={(v) => set({ bg: v })} />}
          {b.type === "section" && <MediaField label="Background picture" accept="image" value={s.bgImage} disabled={disabled} onChange={(v) => set({ bgImage: v || undefined })} />}
          {b.type === "section" && <MovePicture b={b} />}
          {b.type === "section" && typeof s.bgImage === "string" && s.bgImage && <NumberField label="Darken picture" unit="%" min={0} max={90} step={5} value={s.bgDim} placeholder="0" disabled={disabled} onChange={(v) => set({ bgDim: v })} />}
          {b.type !== "divider" && (
            <>
              <div className="sb-row2">
                <NumberField label="Corner radius" unit="px" min={0} max={200} value={s.radius} placeholder="Theme" disabled={disabled} onChange={(v) => set({ radius: v })} />
                <NumberField label="Border" unit="px" min={0} max={20} value={s.borderWidth} placeholder="0" disabled={disabled} onChange={(v) => set({ borderWidth: v })} />
              </div>
              {typeof s.borderWidth === "number" && s.borderWidth > 0 && <ColorField label="Border colour" value={s.borderColor} onChange={(v) => set({ borderColor: v })} />}
              <Segmented
                label="Shadow"
                value={String(s.shadow ?? "")}
                disabled={disabled}
                options={[
                  { value: "", label: "None" },
                  { value: "sm", label: "S" },
                  { value: "md", label: "M" },
                  { value: "lg", label: "L" },
                ]}
                onChange={(v) => set({ shadow: v || undefined })}
              />
              <NumberField label="Opacity" unit="%" min={0} max={100} step={5} value={s.opacity} placeholder="100" disabled={disabled} onChange={(v) => set({ opacity: v })} />
            </>
          )}
        </section>
      )}
      <HoverSettings b={b} box={groups.includes("box")} />
      {hasStyle && !disabled && !linked && (
        <button className="sb-link" style={{ alignSelf: "flex-start" }} onClick={() => updateProps(b.id, { style: {}, surface: undefined })}>
          Reset style
        </button>
      )}
    </div>
  );
}

/**
 * Saved styles: link this block to a named look ("Primary button") shared by blocks of its type,
 * or save its current look as one. Editing a linked block's style changes the saved style everywhere.
 */
function SavedStyleBar({ b, linked, disabled }: { b: Block; linked: SavedStyle | undefined; disabled: boolean }) {
  const all = useProject((p) => p.project.styles);
  const users = useEditor((s) => (linked ? flatten(s.page.root).filter((x) => x.props.styleRef === linked.id).length : 0));
  const updateProps = useEditor((s) => s.updateProps);
  const { addStyle, updateStyle, removeStyle } = useProject.getState();
  const [naming, setNaming] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const mine = all.filter((x) => x.type === b.type);
  const label = blockDef(b.type)?.label ?? "block";
  // Leaving a style keeps its look as the block's own, so nothing jumps.
  const detach = () => linked && updateProps(b.id, { styleRef: undefined, style: structuredClone(linked.style) });

  return (
    <section className="sb-section sb-saved-style" data-linked={linked ? "" : undefined}>
      <h3 className="sb-section-title">Saved style</h3>
      <label className="sb-field">
        <span className="sb-visually-hidden">Saved style</span>
        <select
          value={linked?.id ?? ""}
          disabled={disabled}
          onChange={(e) => {
            const id = e.target.value;
            if (!id) detach();
            else updateProps(b.id, { styleRef: id });
          }}
        >
          <option value="">None (this block's own look)</option>
          {mine.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {linked ? (
        <>
          <p className="sb-hint">
            Editing below changes “{linked.name}” for every {label.toLowerCase()} that uses it ({users} on this page{users === 1 ? "" : ", and any on other pages"}).
          </p>
          <div className="sb-saved-style-actions">
            <input
              key={linked.id + linked.name}
              className="sb-input"
              aria-label="Style name"
              defaultValue={linked.name}
              disabled={disabled}
              onBlur={(e) => e.target.value.trim() && e.target.value.trim() !== linked.name && updateStyle(linked.id, { name: e.target.value.trim() })}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
            />
            <button className="sb-btn sb-btn--sm" disabled={disabled} onClick={detach} title="Keep this look, but stop following the saved style">
              Detach
            </button>
          </div>
          {confirmDelete ? (
            <div className="sb-saved-style-actions">
              <span className="sb-hint" style={{ flex: 1 }}>Blocks using it go back to their own look.</span>
              <button
                className="sb-btn sb-btn--sm sb-btn--danger"
                onClick={() => {
                  detach();
                  removeStyle(linked.id);
                  setConfirmDelete(false);
                }}
              >
                Delete
              </button>
              <button className="sb-btn sb-btn--sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="sb-link" style={{ alignSelf: "flex-start" }} disabled={disabled} onClick={() => setConfirmDelete(true)}>
              Delete this style
            </button>
          )}
        </>
      ) : naming !== null ? (
        <form
          className="sb-saved-style-actions"
          onSubmit={(e) => {
            e.preventDefault();
            const id = addStyle(naming || `${label} style`, b.type, styleOf(b));
            updateProps(b.id, { styleRef: id });
            setNaming(null);
          }}
        >
          <input className="sb-input" autoFocus aria-label="Style name" placeholder={`e.g. Primary ${label.toLowerCase()}`} value={naming} onChange={(e) => setNaming(e.target.value)} />
          <button className="sb-btn sb-btn--sm sb-btn--primary" type="submit">
            Save
          </button>
          <button className="sb-btn sb-btn--sm" type="button" onClick={() => setNaming(null)}>
            Cancel
          </button>
        </form>
      ) : (
        <button className="sb-btn sb-btn--sm" style={{ alignSelf: "flex-start" }} disabled={disabled} onClick={() => setNaming("")}>
          <Icon name="plus" size={14} /> Save this look as a style
        </button>
      )}
    </section>
  );
}

function LayoutTab({ b }: { b: Block }) {
  const bp = useEditor((s) => s.breakpoint);
  const live = useEditor((s) => (s.resizing?.id === b.id ? (s.resizing.span ?? null) : null));
  const parent = useEditor((s) => findParent(s.page.root, b.id)?.parent ?? null);
  const { setSpan, replaceSpan, patch, duplicateSelected, removeSelected, nudgeSelected, setBreakpoint, setCell } = useEditor.getState();
  const locked = !!b.locked;
  const inCells = usesCells(parent);
  const onSquares = isCellParent(parent);
  const liveCell = useEditor((s) => (s.resizing?.id === b.id ? (s.resizing.cell ?? null) : null));
  const cell = onSquares && parent ? (liveCell ?? layoutCells(parent, bp).get(b.id) ?? null) : null;
  const frame = frameFor(onSquares ? parent : null, bp);
  const resetCell = useEditor((s) => s.resetCell);

  const inherits = (k: Breakpoint) => (k === "tablet" ? b.span.tablet === undefined : k === "mobile" ? b.span.mobile === undefined : false);
  const clearSpan = (k: "tablet" | "mobile") => {
    const next = { ...b.span };
    delete next[k];
    replaceSpan(b.id, next);
  };

  return (
    <div className="sb-stack" style={{ gap: 22 }}>
      <label className="sb-field">
        <span>Layer name</span>
        <input
          key={b.name ?? ""}
          defaultValue={b.name ?? ""}
          placeholder="Automatic (numbered)"
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v !== (b.name ?? "")) patch(b.id, { name: v || undefined });
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
      </label>

      {onSquares ? (
        <section className="sb-section" aria-labelledby="pos-h">
          <h3 id="pos-h" className="sb-section-title">Position on the squares</h3>
          {cell ? (
            <>
              <div className="sb-row2">
                <NumberField label="Column" min={frame.col} max={frame.col + frame.w - 1} step={1} value={cell.col} disabled={locked} onChange={(v) => v && setCell(b.id, bp, { ...cell, col: v })} />
                <NumberField label="Row" min={1} max={300} step={1} value={cell.row} disabled={locked} onChange={(v) => v && setCell(b.id, bp, { ...cell, row: v })} />
                <NumberField label="Width" unit="squares" min={1} max={frame.w} step={1} value={cell.w} disabled={locked} onChange={(v) => v && setCell(b.id, bp, { ...cell, w: v })} />
                <NumberField label="Height" unit="squares" min={1} max={150} step={1} value={cell.h} disabled={locked} onChange={(v) => v && setCell(b.id, bp, { ...cell, h: v })} />
              </div>
              <p className="sb-hint">
                {bp === "mobile" ? `${MOBILE_COLS} squares across on mobile.` : frame.w < CELL_COLS ? `This section covers columns ${frame.col} to ${frame.col + frame.w - 1} of ${CELL_COLS}.` : `${CELL_COLS} squares across.`} Drag the block to move it, or its corner to stretch it over more squares. Blocks never share a square.
                {bp === "tablet" && !b.place?.tablet ? " Tablet follows desktop until you move it here." : ""}
                {bp === "mobile" && !b.place?.mobile ? " On mobile, blocks restack on their own until you move or resize one here." : ""}
                {bp !== "desktop" && b.place?.[bp] && !locked && (
                  <>
                    {" "}
                    <button className="sb-link" onClick={() => resetCell(b.id, bp)}>
                      {bp === "mobile" ? "Restack automatically" : "Follow desktop"}
                    </button>
                  </>
                )}
              </p>
            </>
          ) : null}
        </section>
      ) : (
      <section className="sb-section" aria-labelledby="span-h">
        <h3 id="span-h" className="sb-section-title">Width (columns of 12)</h3>
        {inCells ? (
          <p className="sb-hint">This block is inside a Grid, so it fills one cell. Change the column count on the Grid.</p>
        ) : (
          <>
            {BPS.map(({ bp: k, label }) => {
              const n = k === bp && live !== null ? live : spanAt(b, k);
              return (
                <div key={k} className="sb-span-row" data-current={k === bp || undefined}>
                  <button className="sb-span-label" onClick={() => setBreakpoint(k)} aria-label={`Show ${label} preview`}>
                    {label}
                  </button>
                  <div className="sb-span-cells" role="group" aria-label={`${label} span`}>
                    {Array.from({ length: 12 }, (_, i) => (
                      <button
                        key={i}
                        className="sb-span-cell"
                        data-on={i < n || undefined}
                        data-inherit={inherits(k) || undefined}
                        disabled={locked}
                        aria-label={`${label} span ${i + 1}`}
                        aria-pressed={i + 1 === n}
                        onClick={() => setSpan(b.id, k, i + 1)}
                      />
                    ))}
                  </div>
                  <span className="sb-span-n">{n}</span>
                </div>
              );
            })}
            <p className="sb-hint">
              {b.span.tablet === undefined && b.span.mobile === undefined ? (
                "Lighter cells follow the size above them: tablet copies desktop, mobile is full width."
              ) : (
                <>
                  {b.span.tablet !== undefined && !locked && (
                    <button className="sb-link" onClick={() => clearSpan("tablet")}>Reset tablet</button>
                  )}
                  {b.span.mobile !== undefined && !locked && (
                    <button className="sb-link" onClick={() => clearSpan("mobile")}>Reset mobile</button>
                  )}
                </>
              )}
            </p>
          </>
        )}
      </section>
      )}

      <ShowOn b={b} />

      <ReuseSection key={b.id} b={b} />

      <section className="sb-section" aria-labelledby="arrange-h">
        <h3 id="arrange-h" className="sb-section-title">Arrange</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <button className="sb-btn" disabled={locked} onClick={() => nudgeSelected(-1)}>{onSquares ? "Up one row" : "Move up"}</button>
          <button className="sb-btn" disabled={locked} onClick={() => nudgeSelected(1)}>{onSquares ? "Down one row" : "Move down"}</button>
          <button className="sb-btn" disabled={locked} onClick={duplicateSelected}>Duplicate</button>
          <button className="sb-btn sb-btn--danger" disabled={locked} onClick={removeSelected}>Delete</button>
        </div>
        <Toggle label="Lock block" hint="Stops moving, resizing and editing" checked={locked} onChange={(v) => patch(b.id, { locked: v || undefined })} />
        <Toggle label="Hide everywhere" hint="On the canvas and on the site" checked={!!b.hidden} onChange={(v) => patch(b.id, { hidden: v || undefined })} />
      </section>
    </div>
  );
}

/** Which devices show the block. Hidden ones stay in Layers, where they can be selected and shown again. */
function ShowOn({ b }: { b: Block }) {
  const patch = useEditor((s) => s.patch);
  const bp = useEditor((s) => s.breakpoint);
  const off = BPS.filter((x) => hiddenAt(b, x.bp)).map((x) => x.bp);
  const toggle = (k: Breakpoint) => {
    const next = off.includes(k) ? off.filter((x) => x !== k) : [...off, k];
    const { hiddenOn: _, ...rest } = b.visibility ?? {};
    const visibility = next.length ? { ...rest, hiddenOn: next } : rest;
    patch(b.id, { visibility: Object.keys(visibility).length ? visibility : undefined });
  };
  return (
    <section className="sb-section" aria-labelledby="show-h">
      <h3 id="show-h" className="sb-section-title">Show on</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
        {BPS.map(({ bp: k, label }) => (
          <button key={k} className="sb-btn" style={{ padding: "0 6px" }} aria-pressed={!off.includes(k)} title={off.includes(k) ? `Hidden on ${label.toLowerCase()}. Click to show it.` : `Shown on ${label.toLowerCase()}. Click to hide it.`} onClick={() => toggle(k)}>
            <Icon name={k} size={14} />
            {label}
          </button>
        ))}
      </div>
      <p className="sb-hint">
        {off.length === BPS.length
          ? "Hidden on every device, so visitors never see it."
          : off.includes(bp)
            ? "Not on the canvas now, because it is hidden on this device. Click the device above to show it again."
            : "Click a device to hide this block there. On the site, mobile is up to 640 px wide and tablet up to 1100 px."}
      </p>
    </section>
  );
}

/** Save the block as a preset, make it reusable, or manage a reusable copy. */
function ReuseSection({ b }: { b: Block }) {
  const label = useEditor((s) => labelsFor(s.page.root).get(b.id) ?? b.type);
  const copies = useEditor((s) => (b.component ? flatten(s.page.root).filter((x) => x.component === b.component).length : 0));
  const saved = useProject((s) => (b.component ? s.project.components.find((c) => c.id === b.component) : undefined));
  const { saveBlock, updateComponent, addVariant, removeVariant } = useProject.getState();
  const { patch, syncComponent, setVariant } = useEditor.getState();
  const [name, setName] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const nameOr = () => name.trim() || label;

  if (b.component) {
    return (
      <section className="sb-section" aria-labelledby="reuse-h">
        <h3 id="reuse-h" className="sb-section-title">Reusable block</h3>
        {saved ? (
          <>
            <p className="sb-hint">
              <strong style={{ color: "var(--ink)" }}>{saved.name}</strong> · {copies} {copies === 1 ? "copy" : "copies"} on this page. Edit this copy, then update the
              others to match, on every page. Each copy keeps its own position.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <button
                className="sb-btn sb-btn--primary"
                onClick={() => {
                  const cur = useProject.getState().project.components.find((c) => c.id === saved.id);
                  if (!cur) return;
                  // The page first (one undo step), then the definition other pages read.
                  const next = updateComponent(saved.id, b);
                  if (next) syncComponent(b.id, next);
                  setDone("Updated. Copies on other pages change when they open, and in the next export.");
                }}
              >
                Update all copies
              </button>
              <button className="sb-btn" onClick={() => patch(b.id, { component: undefined, componentRev: undefined, variant: undefined })}>
                Detach
              </button>
            </div>
            <label className="sb-field">
              <span>Variant</span>
              <select value={saved.variants.some((v) => v.id === b.variant) ? b.variant : ""} disabled={!!b.locked} onChange={(e) => setVariant(b.id, saved, e.target.value || undefined)}>
                <option value="">Default</option>
                {saved.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="sb-inline-form">
              <input className="sb-input" aria-label="New variant name" placeholder="e.g. Dark" value={name} onChange={(e) => setName(e.target.value)} />
              <button
                className="sb-btn"
                disabled={!name.trim()}
                title="Keeps this copy's current look as another choice"
                onClick={() => {
                  const made = addVariant(saved.id, name.trim(), b);
                  if (!made) return;
                  setVariant(b.id, made.saved, made.variant);
                  setDone(`“${name.trim()}” added. Any copy can switch to it.`);
                  setName("");
                }}
              >
                Add variant
              </button>
            </div>
            {saved.variants.some((v) => v.id === b.variant) && (
              <button
                className="sb-link"
                style={{ alignSelf: "flex-start" }}
                onClick={() => {
                  const v = saved.variants.find((x) => x.id === b.variant)!;
                  if (confirm(`Delete the “${v.name}” variant? Copies using it go back to the default look.`)) removeVariant(saved.id, v.id);
                }}
              >
                Delete this variant
              </button>
            )}
          </>
        ) : (
          <>
            <p className="sb-hint">Its saved definition was deleted, so this copy is no longer linked to anything.</p>
            <button className="sb-btn" onClick={() => patch(b.id, { component: undefined, componentRev: undefined, variant: undefined })}>
              Detach
            </button>
          </>
        )}
        {done && (
          <p className="sb-hint" role="status">
            {done}
          </p>
        )}
      </section>
    );
  }

  return (
    <section className="sb-section" aria-labelledby="reuse-h">
      <h3 id="reuse-h" className="sb-section-title">Reuse</h3>
      <label className="sb-field">
        <span>Name</span>
        <input value={name} placeholder={label} onChange={(e) => setName(e.target.value)} />
      </label>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <button
          className="sb-btn"
          title="A starting point in the library. Copies are independent."
          onClick={() => {
            saveBlock("presets", nameOr(), b);
            setDone(`Saved “${nameOr()}” as a preset in Add → Saved.`);
            setName("");
          }}
        >
          Save as preset
        </button>
        <button
          className="sb-btn"
          title="Copies stay linked: change one, then update them all."
          onClick={() => {
            const id = saveBlock("components", nameOr(), b);
            patch(b.id, { component: id, componentRev: 1 });
            setDone(`“${nameOr()}” is now reusable. Add copies from Add → Saved.`);
            setName("");
          }}
        >
          Make reusable
        </button>
      </div>
      {done && (
        <p className="sb-hint" role="status">
          {done}
        </p>
      )}
    </section>
  );
}
