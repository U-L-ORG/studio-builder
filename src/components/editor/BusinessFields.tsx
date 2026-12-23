"use client";

import { useMemo } from "react";
import type { Block } from "@/lib/schema";
import type { Range } from "@/site/hours";
import { DAY_NAMES, hoursOf, wordFields } from "@/lib/business";
import { bookingWordFields } from "@/lib/booking";
import { countdownWordFields } from "@/lib/countdown";
import { useProject } from "@/store/project";
import { Toggle } from "./controls";
import { Icon } from "./icons";
import { DraftText } from "./Inspector";

/** Inspector fields of the business blocks: the week's hours, holidays, time zone and the words visitors read. */

const FIRST: Range = { from: "09:00", to: "17:00" };

function Ranges({ name, value, disabled, onChange }: { name: string; value: Range[]; disabled: boolean; onChange: (v: Range[]) => void }) {
  const put = (i: number, patch: Partial<Range>) => onChange(value.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const time = (i: number, key: keyof Range, label: string) => (
    <input
      type="time"
      className="sb-input"
      aria-label={`${name}, ${label}`}
      // "24:00" is midnight; the time box only knows 00:00, which means the same at the end of a day.
      value={value[i][key] === "24:00" ? "00:00" : value[i][key]}
      disabled={disabled}
      onChange={(e) => e.target.value && put(i, { [key]: e.target.value })}
    />
  );
  return (
    <div className="sb-hours-ranges">
      {value.length === 0 && <span className="sb-hours-closed">Closed</span>}
      {value.map((r, i) => (
        <div key={i} className="sb-hours-range">
          {time(i, "from", "opens")}
          <span aria-hidden="true">–</span>
          {time(i, "to", "closes")}
          <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`${name}: remove ${r.from} to ${r.to}`} title="Remove" disabled={disabled} onClick={() => onChange(value.filter((_, j) => j !== i))}>
            <Icon name="x" size={12} />
          </button>
        </div>
      ))}
      <button className="sb-link" disabled={disabled || value.length >= 4} onClick={() => onChange([...value, value.length ? { from: value[value.length - 1].to, to: "22:00" } : FIRST])}>
        {value.length ? "Add a second shift" : "Set hours"}
      </button>
    </div>
  );
}

export function WeekField({ b, disabled, onChange }: { b: Block; disabled: boolean; onChange: (v: unknown) => void }) {
  const { week } = hoursOf(b);
  const put = (day: number, v: Range[]) => onChange(week.map((r, i) => (i === day ? v : r)));
  return (
    <div className="sb-field sb-items">
      <span>Hours</span>
      <div className="sb-hours">
        {DAY_NAMES.map((d, i) => (
          <div key={d} className="sb-hours-day">
            <span>{d.slice(0, 3)}</span>
            <Ranges name={d} value={week[i]} disabled={disabled} onChange={(v) => put(i, v)} />
          </div>
        ))}
      </div>
      <button className="sb-link" style={{ alignSelf: "flex-start" }} disabled={disabled} onClick={() => onChange(week.map((r, i) => (i < 5 ? structuredClone(week[0]) : r)))}>
        Copy Monday to all weekdays
      </button>
      <small className="sb-hint">Closing after midnight? Type it as it is, like 18:00 – 02:00. The same time twice means 24 hours.</small>
    </div>
  );
}

type Special = { date: string; until?: string; label: string; yearly?: boolean; ranges: Range[] };

export function SpecialDaysField({ b, disabled, onChange }: { b: Block; disabled: boolean; onChange: (v: unknown) => void }) {
  // Entries as saved, so one whose date is still being picked stays in the list.
  const list = (Array.isArray(b.props.special) ? b.props.special : []).filter((x): x is Special => !!x && typeof x === "object");
  const put = (i: number, patch: Partial<Special>) => onChange(list.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="sb-field sb-items">
      <span>Holidays and changes</span>
      {list.length > 0 && (
        <div className="sb-item-list">
          {list.map((s, i) => (
            <div key={i} className="sb-item">
              <div className="sb-item-top">
                <span>{s.label || `Day ${i + 1}`}</span>
                <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Remove ${s.label || `day ${i + 1}`}`} disabled={disabled} onClick={() => onChange(list.filter((_, j) => j !== i))}>
                  <Icon name="x" size={14} />
                </button>
              </div>
              <label className="sb-field">
                <span>Name</span>
                <DraftText kind="text" value={s.label ?? ""} placeholder="Christmas" disabled={disabled} onChange={(v) => put(i, { label: v })} />
              </label>
              <label className="sb-field">
                <span>Day</span>
                <input type="date" value={s.date ?? ""} disabled={disabled} onChange={(e) => put(i, { date: e.target.value })} />
              </label>
              <label className="sb-field">
                <span>Through</span>
                <input type="date" value={s.until ?? ""} min={s.date || undefined} disabled={disabled} onChange={(e) => put(i, { until: e.target.value || undefined })} />
              </label>
              <Ranges name={s.label || `Day ${i + 1}`} value={Array.isArray(s.ranges) ? s.ranges : []} disabled={disabled} onChange={(v) => put(i, { ranges: v })} />
              <Toggle label="Every year" checked={!!s.yearly} disabled={disabled} onChange={(v) => put(i, { yearly: v })} />
            </div>
          ))}
        </div>
      )}
      <button className="sb-link" style={{ alignSelf: "flex-start" }} disabled={disabled || list.length >= 60} onClick={() => onChange([...list, { date: "", label: "", ranges: [] }])}>
        Add a day
      </button>
      <small className="sb-hint">Closed, or with other hours. Visitors see them from 30 days before.</small>
    </div>
  );
}

export function TimeZoneField({ label, hint, value, disabled, onChange }: { label: string; hint?: string; value: unknown; disabled: boolean; onChange: (v: unknown) => void }) {
  const v = String(value ?? "");
  const zones = useMemo(() => {
    const all = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
    return all.includes(v) || !v ? all : [v, ...all];
  }, [v]);
  return (
    <label className="sb-field">
      <span>{label}</span>
      <select value={v} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {zones.map((z) => (
          <option key={z} value={z}>
            {z.replace(/_/g, " ")}
          </option>
        ))}
      </select>
      <small className="sb-hint">{hint ?? "Where the business is. “Open now” follows its clock, not the visitor's."}</small>
    </label>
  );
}

export function WordsField({ b, disabled, onChange }: { b: Block; disabled: boolean; onChange: (v: unknown) => void }) {
  const language = useProject((s) => s.project.settings.language);
  const own = (b.props.words && typeof b.props.words === "object" ? b.props.words : {}) as Record<string, string>;
  const fields = b.type === "countdown" ? countdownWordFields(language) : b.type === "booking" ? bookingWordFields(language) : wordFields(b, language);
  const changed = fields.filter((f) => own[f.key]?.trim()).length;
  return (
    <details className="sb-rules">
      <summary>Words{changed ? ` (${changed} changed)` : ""}</summary>
      <small className="sb-hint">They follow the site&apos;s language (Settings). Type here to change one.{b.type === "openingHours" ? " {time} and {day} are filled in." : ""}{b.type === "booking" ? " {service} is filled in." : ""}{b.type === "countdown" ? " Your own word is used for every number, 1 included." : ""}</small>
      {fields.map((f) => (
        <label key={f.key} className="sb-field">
          <span>{f.label}</span>
          <DraftText kind="text" value={own[f.key] ?? ""} placeholder={f.standard} disabled={disabled} onChange={(v) => onChange({ ...own, [f.key]: v })} />
        </label>
      ))}
    </details>
  );
}
