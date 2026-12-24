"use client";

import { StockPicker } from "./StockPicker";
import { useRef, useState } from "react";
import { formatBytes, isAssetRef, uploadAsset, useAssets, useMediaSrc } from "@/lib/assets";
import { FONTS, THEME_COLOR_LABELS, colorValue, type ThemeColorKey } from "@/lib/theme";
import { useProject } from "@/store/project";
import { Icon } from "./icons";

/** Font weights a block can have, for a select. */
export function WeightOptions() {
  return (
    <>
      <option value="">Auto</option>
      <option value="400">Regular</option>
      <option value="500">Medium</option>
      <option value="600">Semibold</option>
      <option value="700">Bold</option>
    </>
  );
}

/** Shared inspector controls: colour, font, media, number, segmented. */

export function ColorField({ label, value, onChange, allowNone = true, none }: {
  label: string;
  value: unknown;
  onChange: (v: string) => void;
  allowNone?: boolean;
  /** What applies while no colour is picked, when that isn't "None". */
  none?: { label: string; color: string };
}) {
  const theme = useProject((s) => s.project.theme);
  const [open, setOpen] = useState(false);
  const v = typeof value === "string" ? value : "";
  const resolved = v ? colorValue(v, theme) : none?.color;
  const name = !v
    ? (none?.label ?? "None")
    : v.startsWith("theme:")
      ? THEME_COLOR_LABELS[v.slice(6) as ThemeColorKey] ?? v
      : v.startsWith("swatch:")
        ? (theme.swatches.find((s) => s.id === v.slice(7))?.name ?? "Missing swatch")
        : v;

  return (
    <div className="sb-field">
      <span>{label}</span>
      <div className="sb-color">
        <button className="sb-color-btn" aria-expanded={open} aria-label={`${label}: ${name}. Change`} onClick={() => setOpen(!open)}>
          <span className="sb-swatch" data-none={(!v && !none) || undefined} style={{ background: resolved }} />
          <span className="sb-color-name">{name}</span>
        </button>
        {v && allowNone && (
          <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Clear ${label}`} onClick={() => onChange("")}>
            <Icon name="x" size={14} />
          </button>
        )}
      </div>
      {open && (
        <div className="sb-color-pop">
          <ColorChoices value={v} resolved={resolved} onChange={onChange} onDone={() => setOpen(false)} />
        </div>
      )}
    </div>
  );
}

/** The theme's colours, the saved ones, and any other. `onDone`: a ready-made one was picked. */
export function ColorChoices({ value: v, resolved, onChange, onDone }: { value: string; resolved: string | undefined; onChange: (v: string) => void; onDone?: () => void }) {
  const theme = useProject((s) => s.project.theme);
  const addSwatch = useProject((s) => s.addSwatch);
  const hex = resolved && /^#[0-9a-f]{6}$/i.test(resolved) ? resolved : "#000000";
  return (
    <>
      <div className="sb-color-group">Theme</div>
      <div className="sb-swatches">
        {(Object.keys(theme.colors) as ThemeColorKey[]).map((k) => (
          <button
            key={k}
            className="sb-swatch-btn"
            aria-label={THEME_COLOR_LABELS[k]}
            title={THEME_COLOR_LABELS[k]}
            aria-pressed={v === `theme:${k}`}
            style={{ background: theme.colors[k] }}
            onClick={() => (onChange(`theme:${k}`), onDone?.())}
          />
        ))}
      </div>
      {theme.swatches.length > 0 && (
        <>
          <div className="sb-color-group">Saved</div>
          <div className="sb-swatches">
            {theme.swatches.map((s) => (
              <button
                key={s.id}
                className="sb-swatch-btn"
                aria-label={s.name}
                title={s.name}
                aria-pressed={v === `swatch:${s.id}`}
                style={{ background: s.value }}
                onClick={() => (onChange(`swatch:${s.id}`), onDone?.())}
              />
            ))}
          </div>
        </>
      )}
      <div className="sb-color-group">Custom</div>
      <div className="sb-color-custom">
        <input type="color" aria-label="Pick a custom colour" value={hex} onChange={(e) => onChange(e.target.value)} />
        <HexInput value={v.startsWith("#") ? v : ""} onCommit={onChange} />
        <button className="sb-btn sb-btn--sm" disabled={!resolved} onClick={() => resolved && addSwatch(resolved)} title="Save to the theme's swatches">
          Save
        </button>
      </div>
    </>
  );
}

function HexInput({ value, onCommit }: { value: string; onCommit: (v: string) => void }) {
  return (
    <input
      key={value}
      className="sb-hex"
      aria-label="Hex colour"
      placeholder="#1a2b3c"
      defaultValue={value}
      onBlur={(e) => {
        const t = e.target.value.trim();
        if (/^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(t)) onCommit(t.startsWith("#") ? t : `#${t}`);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}

export function FontField({ label, value, onChange, themeOptions = true }: { label: string; value: unknown; onChange: (v: string) => void; themeOptions?: boolean }) {
  const v = typeof value === "string" ? value : "";
  return (
    <label className="sb-field">
      <span>{label}</span>
      <select value={v} onChange={(e) => onChange(e.target.value)} style={{ fontFamily: v && !v.startsWith("theme:") ? `'${v}'` : undefined }}>
        <FontOptions themeOptions={themeOptions} />
      </select>
    </label>
  );
}

/** Every font a block can have, for a select. `automatic`: the name of having none picked. */
export function FontOptions({ themeOptions = true, automatic = "Inherit" }: { themeOptions?: boolean; automatic?: string }) {
  const theme = useProject((s) => s.project.theme);
  return (
    <>
      {themeOptions && <option value="">{automatic}</option>}
      {themeOptions && <option value="theme:heading">Theme heading ({theme.headingFont})</option>}
      {themeOptions && <option value="theme:body">Theme body ({theme.bodyFont})</option>}
      {(["Sans", "Serif", "Display", "Mono"] as const).map((k) => (
        <optgroup key={k} label={k}>
          {FONTS.filter((f) => f.kind === k).map((f) => (
            <option key={f.name} value={f.name}>
              {f.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  placeholder,
  disabled,
}: {
  label: string;
  value: unknown;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  const v = typeof value === "number" ? value : undefined;
  return (
    <label className="sb-field">
      <span>{label}</span>
      <span className="sb-num">
        <input
          key={String(v)}
          type="number"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          placeholder={placeholder ?? "Auto"}
          defaultValue={v ?? ""}
          onBlur={(e) => {
            if (e.target.value === "") return v !== undefined && onChange(undefined);
            let n = Number(e.target.value);
            if (!Number.isFinite(n)) return;
            if (min !== undefined) n = Math.max(min, n);
            if (max !== undefined) n = Math.min(max, n);
            if (n !== v) onChange(n);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
        />
        {unit && <span className="sb-unit">{unit}</span>}
      </span>
    </label>
  );
}

export function Segmented({ label, hint, value, options, onChange, disabled }: { label: string; hint?: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div className="sb-field">
      <span>{label}</span>
      <div className="sb-segment sb-segment--field" role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.value} aria-pressed={value === o.value} disabled={disabled} onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
      {hint && <small className="sb-hint">{hint}</small>}
    </div>
  );
}

export function Toggle({ label, hint, checked, onChange, disabled }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label className="sb-toggle">
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  );
}

/** Pick media from a file upload, the asset library, or a URL. */
export function MediaField({ label, accept, value, onChange, disabled }: { label: string; accept: "image" | "video"; value: unknown; onChange: (v: string) => void; disabled?: boolean }) {
  const v = typeof value === "string" ? value : "";
  const { url, missing } = useMediaSrc(v);
  const assets = useAssets();
  const file = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [showLib, setShowLib] = useState(false);
  const [showStock, setShowStock] = useState(false);
  const mine = (assets ?? []).filter((a) => a.type.startsWith(`${accept}/`));
  const current = isAssetRef(v) ? assets?.find((a) => `asset:${a.id}` === v) : undefined;

  const upload = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    setError(null);
    try {
      onChange(await uploadAsset(f));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="sb-field">
      <span>{label}</span>
      <div
        className="sb-media"
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files[0]);
        }}
      >
        <div className="sb-media-thumb">
          {url && accept === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" />
          ) : url && accept === "video" && isAssetRef(v) ? (
            <video src={url} muted />
          ) : (
            <Icon name={accept} size={22} />
          )}
        </div>
        <div className="sb-media-meta">
          <strong>{current ? current.name : v && !isAssetRef(v) ? "From a link" : missing ? "File missing" : "Nothing chosen"}</strong>
          <small>{current ? formatBytes(current.size) + (current.width ? ` · ${current.width}×${current.height}` : "") : "Drop a file here"}</small>
        </div>
      </div>
      <div className="sb-media-actions">
        <button className="sb-btn sb-btn--sm" disabled={disabled || busy} onClick={() => file.current?.click()}>
          <Icon name="upload" size={14} /> {busy ? "Uploading…" : "Upload"}
        </button>
        <button className="sb-btn sb-btn--sm" disabled={disabled} aria-expanded={showStock} onClick={() => (setShowStock(!showStock), setShowLib(false))} title={`Free stock ${accept === "video" ? "videos" : "photos"}`}>
          Stock
        </button>
        <button className="sb-btn sb-btn--sm" disabled={disabled || !mine.length} aria-expanded={showLib} onClick={() => (setShowLib(!showLib), setShowStock(false))}>
          Library{mine.length ? ` (${mine.length})` : ""}
        </button>
        {v && (
          <button className="sb-btn sb-btn--sm sb-btn--danger" disabled={disabled} onClick={() => onChange("")}>
            Remove
          </button>
        )}
      </div>
      <input ref={file} type="file" accept={`${accept}/*`} hidden onChange={(e) => upload(e.target.files?.[0])} />
      {showStock && !disabled && (
        <StockPicker
          kind={accept}
          onPick={(ref) => {
            onChange(ref);
            setShowStock(false);
          }}
        />
      )}
      {showLib && (
        <div className="sb-media-lib">
          {mine.map((a) => (
            <AssetPick key={a.id} id={a.id} name={a.name} accept={accept} selected={v === `asset:${a.id}`} onPick={() => onChange(`asset:${a.id}`)} />
          ))}
        </div>
      )}
      <input
        key={isAssetRef(v) ? "" : v}
        type="url"
        className="sb-input"
        disabled={disabled}
        placeholder={accept === "video" ? "Or paste a video, YouTube or Vimeo link" : "Or paste an image URL"}
        defaultValue={isAssetRef(v) ? "" : v}
        onBlur={(e) => {
          const t = e.target.value.trim();
          if (t && t !== v) onChange(t);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {error && (
        <small className="sb-error" role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

function AssetPick({ id, name, accept, selected, onPick }: { id: string; name: string; accept: "image" | "video"; selected: boolean; onPick: () => void }) {
  const { url } = useMediaSrc(`asset:${id}`);
  return (
    <button className="sb-media-pick" aria-pressed={selected} title={name} aria-label={name} onClick={onPick}>
      {url && accept === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" />
      ) : (
        <Icon name={accept} size={18} />
      )}
    </button>
  );
}
