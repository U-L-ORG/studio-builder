import { afterEach, describe, expect, it, vi } from "vitest";
import { pixabay } from "@/lib/stock/pixabay";
import { activeProvider, allowedFile } from "@/lib/stock/providers";

afterEach(() => vi.unstubAllGlobals());

const reply = (body: unknown, status = 200) => vi.fn(async (_url: string) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } }));

describe("stock providers", () => {
  it("uses Pixabay only when a real key is set", () => {
    expect(activeProvider({})).toBeNull();
    expect(activeProvider({ PIXABAY_API_KEY: "your-pixabay-key" })).toBeNull();
    expect(activeProvider({ PIXABAY_API_KEY: " abc " })).toEqual({ provider: pixabay, key: "abc" });
  });

  it("only downloads https files from the providers' hosts", () => {
    expect(allowedFile("https://cdn.pixabay.com/photo/2020/01/01/a.jpg")).toBe(true);
    expect(allowedFile("https://pixabay.com/get/abc.jpg")).toBe(true);
    expect(allowedFile("http://cdn.pixabay.com/a.jpg")).toBe(false);
    expect(allowedFile("https://evil.example/cdn.pixabay.com/a.jpg")).toBe(false);
    expect(allowedFile("https://cdn.pixabay.com.evil.example/a.jpg")).toBe(false);
    expect(allowedFile("https://user:pw@cdn.pixabay.com/a.jpg")).toBe(false);
    expect(allowedFile("http://169.254.169.254/latest")).toBe(false);
    expect(allowedFile("not a url")).toBe(false);
  });

  it("maps photo results and sends the key only to Pixabay", async () => {
    const f = reply({ totalHits: 1, hits: [{ id: 7, tags: "coffee, cup", previewURL: "p", webformatURL: "w", largeImageURL: "https://cdn.pixabay.com/l.jpg", imageWidth: 4000, imageHeight: 3000, user: "ana", pageURL: "https://pixabay.com/photos/7" }] });
    vi.stubGlobal("fetch", f);
    const out = await pixabay.search({ q: "coffee", kind: "image", page: 1, key: "K" });
    expect(String(f.mock.calls[0][0])).toMatch(/^https:\/\/pixabay\.com\/api\/\?key=K&q=coffee/);
    expect(out).toEqual({ total: 1, items: [{ id: "pixabay:7", kind: "image", thumb: "w", file: "https://cdn.pixabay.com/l.jpg", width: 4000, height: 3000, alt: "coffee, cup", author: "ana", pageUrl: "https://pixabay.com/photos/7" }] });
  });

  it("picks the Full HD video file, not 4K", async () => {
    const file = (w: number) => ({ url: `https://cdn.pixabay.com/v${w}.mp4`, width: w, height: w / 2, size: 1, thumbnail: `t${w}` });
    vi.stubGlobal("fetch", reply({ totalHits: 1, hits: [{ id: 9, tags: "sea", pageURL: "u", user: "bo", videos: { large: file(3840), medium: file(1920), small: file(1280), tiny: file(960) } }] }));
    const out = await pixabay.search({ q: "sea", kind: "video", page: 1, key: "K" });
    expect(out.items[0].file).toBe("https://cdn.pixabay.com/v1920.mp4");
    expect(out.items[0].kind).toBe("video");
  });

  it("reports the HTTP status when Pixabay refuses", async () => {
    vi.stubGlobal("fetch", reply({}, 429));
    await expect(pixabay.search({ q: "x", kind: "image", page: 1, key: "K" })).rejects.toMatchObject({ status: 429 });
  });
});

describe("stock filters", () => {
  it("passes known filters to Pixabay and drops anything else", async () => {
    const { cleanFilters } = await import("@/lib/stock/types");
    const f = reply({ totalHits: 0, hits: [] });
    vi.stubGlobal("fetch", f);
    const filters = cleanFilters({ type: "vector", orientation: "vertical", color: "transparent", category: "food&x=1" });
    expect(filters).toEqual({ type: "vector", orientation: "vertical", color: "transparent" });
    await pixabay.search({ q: "leaf", kind: "image", page: 1, key: "K", filters });
    const url = new URL(String(f.mock.calls[0][0]));
    expect(url.searchParams.get("image_type")).toBe("vector");
    expect(url.searchParams.get("orientation")).toBe("vertical");
    expect(url.searchParams.get("colors")).toBe("transparent");
    expect(url.searchParams.has("category")).toBe(false);
  });
});
