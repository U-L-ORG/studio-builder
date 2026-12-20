/** Stock photos and videos, shared by the server route and the picker. No API keys here: they stay on the server. */

export type StockKind = "image" | "video";

export type StockItem = {
  /** Provider-scoped id, e.g. "pixabay:123". */
  id: string;
  kind: StockKind;
  /** Small picture for the results grid (shown only while browsing). */
  thumb: string;
  /** The file to download into the project's assets. */
  file: string;
  width: number;
  height: number;
  /** Suggested alt text (the provider's tags). */
  alt: string;
  author: string;
  /** The item's page on the provider's site, for credit. */
  pageUrl: string;
};

/** Optional search filters. Values outside these lists are ignored by the server. */
export const STOCK_FILTERS = {
  /** Images only: what kind of picture. */
  type: ["photo", "illustration", "vector", "all"],
  /** Videos only: filmed or animated. */
  videoType: ["all", "film", "animation"],
  orientation: ["all", "horizontal", "vertical"],
  color: ["", "transparent", "grayscale", "red", "orange", "yellow", "green", "turquoise", "blue", "lilac", "pink", "white", "gray", "black", "brown"],
  category: ["", "backgrounds", "business", "buildings", "computer", "education", "fashion", "feelings", "food", "health", "industry", "animals", "music", "nature", "people", "places", "religion", "science", "sports", "transportation", "travel"],
} as const;

export type StockFilters = { type?: string; videoType?: string; orientation?: string; color?: string; category?: string };

/** Keep only known filter values, so nothing else reaches the provider. */
export function cleanFilters(f: StockFilters): StockFilters {
  const out: StockFilters = {};
  for (const k of Object.keys(STOCK_FILTERS) as (keyof typeof STOCK_FILTERS)[]) {
    const v = f[k];
    if (v && (STOCK_FILTERS[k] as readonly string[]).includes(v)) out[k] = v;
  }
  return out;
}

export type StockResult = { provider: string; providerName: string; providerUrl: string; items: StockItem[]; total: number; page: number };

export type StockError = { error: "missing_key" | "rate_limited" | "failed" | "bad_request"; message: string };

/** One stock library. Search runs on the server with the key from the environment. */
export type StockProvider = {
  id: string;
  name: string;
  url: string;
  /** The .env.local variable that holds the key. */
  envKey: string;
  /** Hosts its files are served from; downloads are only fetched from these. */
  fileHosts: string[];
  search: (opts: { q: string; kind: StockKind; page: number; key: string; filters?: StockFilters }) => Promise<{ items: StockItem[]; total: number }>;
};
