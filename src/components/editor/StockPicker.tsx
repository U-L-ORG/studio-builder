"use client";

import { useRef, useState } from "react";
import { uploadAsset } from "@/lib/assets";
import { STOCK_FILTERS, type StockError, type StockFilters, type StockItem, type StockKind, type StockResult } from "@/lib/stock/types";
import { Icon } from "./icons";

const FILTER_LABEL = { type: "Kind", videoType: "Kind", orientation: "Orientation", color: "Colour", category: "Category" } as const;
const KIND_NAMES: Record<string, string> = { photo: "Photos", illustration: "Illustrations", vector: "Vectors", all: "Everything", film: "Filmed", animation: "Animated" };

function optionLabel(k: keyof typeof FILTER_LABEL, v: string): string {
  if (k === "type" || k === "videoType") return v === "all" && k === "videoType" ? "All videos" : KIND_NAMES[v];
  if (k === "orientation") return v === "all" ? "Any shape" : v === "horizontal" ? "Landscape" : "Portrait";
  if (!v) return k === "color" ? "Any colour" : "Any category";
  if (v === "transparent") return "Transparent background";
  return v[0].toUpperCase() + v.slice(1);
}

/**
 * Search free stock photos or videos (Pixabay, through our own server route so the key stays private).
 * A picked file is downloaded and saved with the project's assets, so the site never links to the stock library.
 */
export function StockPicker({ kind, onPick }: { kind: StockKind; onPick: (ref: string, item: StockItem) => void }) {
  const [q, setQ] = useState("");
  const [result, setResult] = useState<StockResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [filters, setFilters] = useState<StockFilters>({});
  const asked = useRef("");

  const search = async (page: number, f: StockFilters = filters) => {
    const term = q.trim();
    if (!term) return;
    asked.current = term;
    setLoading(true);
    setError(null);
    try {
      const extra = Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as Record<string, string>;
      const res = await fetch(`/api/stock?${new URLSearchParams({ q: term, kind, page: String(page), ...extra })}`);
      const body = (await res.json().catch(() => null)) as StockResult | StockError | null;
      if (!res.ok || !body || "error" in body) throw new Error(body && "message" in body ? body.message : "Stock search isn't available right now.");
      // A newer search was started meanwhile.
      if (asked.current !== term) return;
      setResult((prev) => (page > 1 && prev ? { ...body, items: [...prev.items, ...body.items] } : body));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const pick = async (item: StockItem) => {
    setSaving(item.id);
    setError(null);
    try {
      const res = await fetch(`/api/stock/file?${new URLSearchParams({ url: item.file })}`);
      if (!res.ok) throw new Error(((await res.json().catch(() => null)) as { message?: string } | null)?.message ?? "The file couldn't be downloaded.");
      const blob = await res.blob();
      const ext = blob.type.split("/")[1]?.replace("jpeg", "jpg") || (kind === "video" ? "mp4" : "jpg");
      const name = `${item.alt.split(",")[0]?.trim() || kind} by ${item.author}`.replace(/[^\w .-]+/g, "").slice(0, 60);
      onPick(await uploadAsset(new File([blob], `${name}.${ext}`, { type: blob.type })), item);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const noun = kind === "video" ? "videos" : filters.type === "illustration" ? "illustrations" : filters.type === "vector" ? "vectors" : filters.type === "all" ? "images" : "photos";
  return (
    <div className="sb-stock">
      <form
        className="sb-stock-search"
        onSubmit={(e) => {
          e.preventDefault();
          void search(1);
        }}
      >
        <input className="sb-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Search free ${noun}, e.g. coffee shop`} aria-label={`Search stock ${noun}`} autoFocus />
        <button className="sb-btn sb-btn--sm sb-btn--primary" type="submit" disabled={loading || !q.trim()}>
          <Icon name="search" size={14} />
          <span className="sb-visually-hidden">Search</span>
        </button>
      </form>
      <div className="sb-stock-filters">
        {(kind === "image" ? (["type", "orientation", "color", "category"] as const) : (["videoType", "category"] as const)).map((k) => (
          <select
            key={k}
            aria-label={FILTER_LABEL[k]}
            value={filters[k] ?? (k === "type" ? "photo" : k === "videoType" || k === "orientation" ? "all" : "")}
            onChange={(e) => {
              const next = { ...filters, [k]: e.target.value };
              setFilters(next);
              if (q.trim()) void search(1, next);
            }}
          >
            {STOCK_FILTERS[k].map((v) => (
              <option key={v} value={v}>
                {optionLabel(k, v)}
              </option>
            ))}
          </select>
        ))}
      </div>
      {error && (
        <p className="sb-hint sb-stock-error" role="alert">
          {error}
        </p>
      )}
      {result && !result.items.length && !loading && <p className="sb-hint">No {noun} found for “{asked.current}”. Try other words.</p>}
      {result && result.items.length > 0 && (
        <div className="sb-stock-grid" aria-busy={loading || undefined}>
          {result.items.map((it) => (
            <button
              key={it.id}
              type="button"
              className="sb-stock-item"
              disabled={!!saving}
              data-saving={saving === it.id || undefined}
              title={`By ${it.author} on ${result.providerName}`}
              aria-label={`Use ${it.alt || noun} by ${it.author}`}
              onClick={() => void pick(it)}
            >
              {/* Shown only while browsing; the picked file is saved with the project. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={it.thumb} alt="" loading="lazy" />
              {kind === "video" && <span className="sb-stock-badge">Video</span>}
              <span className="sb-stock-by">{saving === it.id ? "Saving…" : it.author}</span>
            </button>
          ))}
        </div>
      )}
      {result && result.items.length < result.total && result.items.length > 0 && (
        <button className="sb-btn sb-btn--sm" style={{ alignSelf: "center" }} disabled={loading} onClick={() => void search(result.page + 1)}>
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
      {loading && !result && <p className="sb-hint">Searching…</p>}
      <p className="sb-stock-credit">
        Free {noun} from{" "}
        <a href="https://pixabay.com" target="_blank" rel="noopener noreferrer">
          Pixabay
        </a>
        . Hover one to see who made it.
      </p>
    </div>
  );
}
