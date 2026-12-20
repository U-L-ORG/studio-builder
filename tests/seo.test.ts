import { describe, expect, it } from "vitest";
import { compileSite } from "@/lib/export/compile";
import { inSitemap, pageSeo, siteOrigin } from "@/lib/seo";
import { DEFAULT_PROJECT } from "@/lib/project";
import { blk, page, project } from "./helpers";

const settings = (over: Partial<typeof DEFAULT_PROJECT.settings> = {}) => ({ ...DEFAULT_PROJECT.settings, siteTitle: "Studio", description: "Site text", ...over });
const withSeo = (route: string, props: Record<string, unknown>, name = "") => {
  const p = page(route, [blk("t", "text", { props: { text: "Hi" } })], name);
  return { ...p, root: { ...p.root, props } };
};

describe("siteOrigin", () => {
  it("accepts a domain or a URL and keeps only the origin", () => {
    expect(siteOrigin("example.com")).toBe("https://example.com");
    expect(siteOrigin("https://www.example.rs/about/")).toBe("https://www.example.rs");
    expect(siteOrigin("http://localhost:3000")).toBe("http://localhost:3000");
  });
  it("refuses what isn't a web address", () => {
    for (const s of ["", "  ", "not a domain", "javascript:alert(1)", "ftp://example.com", "intranet"]) expect(siteOrigin(s), s).toBeNull();
  });
});

describe("pageSeo", () => {
  it("falls back to the site's title, description and image", () => {
    const s = settings({ shareImage: "/site.png" });
    expect(pageSeo(withSeo("/", {}), "Home", s)).toEqual({ title: "Studio", description: "Site text", image: "/site.png", noindex: false });
    expect(pageSeo(withSeo("/about", {}, "About"), "About", s).title).toBe("About · Studio");
  });
  it("uses the page's own values", () => {
    const p = withSeo("/about", { seoTitle: " Our team ", seoDescription: "Who we are", shareImage: "/team.png", noindex: true }, "About");
    expect(pageSeo(p, "About", settings())).toEqual({ title: "Our team", description: "Who we are", image: "/team.png", noindex: true });
  });
  it("hides every page when the site is hidden", () => {
    expect(pageSeo(withSeo("/", {}), "Home", settings({ noindex: true })).noindex).toBe(true);
  });
  it("leaves detail and hidden pages out of the sitemap", () => {
    expect(inSitemap(withSeo("/a", {}), settings())).toBe(true);
    expect(inSitemap(withSeo("/posts/:id", {}), settings())).toBe(false);
    expect(inSitemap(withSeo("/a", { noindex: true }), settings())).toBe(false);
  });
});

describe("export", () => {
  const proj = project({ settings: settings({ siteUrl: "https://example.com", shareImage: "/share.png" }) });
  const out = compileSite({
    pages: [withSeo("/", {}), withSeo("/about", { seoTitle: "Team", seoDescription: "Who", noindex: true }, "About"), withSeo("/posts/:id", {}, "Post")],
    project: proj,
    assetPath: () => null,
  });

  it("writes each page's title, description, share card and canonical address", () => {
    const home = out.files["app/page.tsx"];
    expect(home).toContain(`"title": "Studio"`);
    expect(home).toContain(`"description": "Site text"`);
    expect(home).toContain(`"canonical": "/"`);
    expect(home).toContain(`"card": "summary_large_image"`);
    expect(home).toContain(`"/share.png"`);
    const about = out.files["app/about/page.tsx"];
    expect(about).toContain(`"title": "Team"`);
    expect(about).toContain(`"index": false`);
  });

  it("gives detail pages no fixed address", () => {
    expect(out.files["app/posts/[id]/page.tsx"]).not.toContain("canonical");
  });

  it("sets the base URL and writes robots and a sitemap of listed pages", () => {
    expect(out.files["app/layout.tsx"]).toContain(`metadataBase: new URL("https://example.com")`);
    expect(out.files["app/robots.ts"]).toContain(`sitemap: "https://example.com/sitemap.xml"`);
    const map = out.files["app/sitemap.ts"];
    expect(map).toContain(`"https://example.com/"`);
    expect(map).not.toContain("about");
    expect(map).not.toContain("posts");
  });

  it("blocks crawlers for a hidden site, and skips the sitemap without an address", () => {
    const hidden = compileSite({ pages: [withSeo("/", {})], project: project({ settings: settings({ noindex: true }) }), assetPath: () => null });
    expect(hidden.files["app/robots.ts"]).toContain(`disallow: "/"`);
    expect(hidden.files["app/layout.tsx"]).toContain("robots: { index: false");
    expect(hidden.files).not.toHaveProperty(["app/sitemap.ts"]);
  });

  it("warns when a share image can't show without the site address", () => {
    const r = compileSite({ pages: [withSeo("/", { shareImage: "/x.png" })], project: project(), assetPath: () => null });
    expect(r.warnings.some((w) => w.includes("site's address"))).toBe(true);
  });
});
