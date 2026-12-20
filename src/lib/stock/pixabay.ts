import type { StockItem, StockProvider } from "./types";

type ImageHit = { id: number; tags: string; previewURL: string; webformatURL: string; largeImageURL: string; imageWidth: number; imageHeight: number; user: string; pageURL: string };
type VideoFile = { url: string; width: number; height: number; size: number; thumbnail?: string };
type VideoHit = { id: number; tags: string; pageURL: string; user: string; videos: Partial<Record<"large" | "medium" | "small" | "tiny", VideoFile>> };

/** Status errors keep the HTTP code so the route can tell a bad key or a rate limit from an outage. */
export class StockHttpError extends Error {
  constructor(public status: number) {
    super(`Stock search failed (${status})`);
  }
}

/** Pixabay: free for commercial use, no attribution required by the licence (we still credit). Files must be downloaded, not hotlinked. */
export const pixabay: StockProvider = {
  id: "pixabay",
  name: "Pixabay",
  url: "https://pixabay.com",
  envKey: "PIXABAY_API_KEY",
  fileHosts: ["pixabay.com", "cdn.pixabay.com"],
  async search({ q, kind, page, key, filters = {} }) {
    const params = new URLSearchParams({ key, q: q.slice(0, 100), page: String(page), per_page: "24", safesearch: "true" });
    if (kind === "image") {
      params.set("image_type", filters.type || "photo");
      if (filters.orientation && filters.orientation !== "all") params.set("orientation", filters.orientation);
      if (filters.color) params.set("colors", filters.color);
    } else if (filters.videoType && filters.videoType !== "all") params.set("video_type", filters.videoType);
    if (filters.category) params.set("category", filters.category);
    const res = await fetch(`https://pixabay.com/api/${kind === "video" ? "videos/" : ""}?${params}`, { next: { revalidate: 86400 } });
    if (!res.ok) throw new StockHttpError(res.status);
    const data = (await res.json()) as { totalHits: number; hits: (ImageHit | VideoHit)[] };
    const items: StockItem[] = [];
    for (const h of data.hits) {
      if (kind === "image") {
        const i = h as ImageHit;
        items.push({ id: `pixabay:${i.id}`, kind, thumb: i.webformatURL || i.previewURL, file: i.largeImageURL, width: i.imageWidth, height: i.imageHeight, alt: i.tags, author: i.user, pageUrl: i.pageURL });
      } else {
        const v = h as VideoHit;
        // Full HD is plenty for a website; smaller when that's missing. 4K files are too big to keep in the browser.
        const f = v.videos.medium?.url ? v.videos.medium : v.videos.small?.url ? v.videos.small : v.videos.tiny;
        if (!f?.url) continue;
        items.push({ id: `pixabay:${v.id}`, kind, thumb: f.thumbnail || v.videos.tiny?.thumbnail || "", file: f.url, width: f.width, height: f.height, alt: v.tags, author: v.user, pageUrl: v.pageURL });
      }
    }
    return { items, total: data.totalHits };
  },
};
