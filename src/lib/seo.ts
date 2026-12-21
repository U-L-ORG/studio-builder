import type { Page } from "./schema";
import type { ProjectSettings } from "./project";
import { isLocked } from "./access";

/** Lengths search engines show before cutting text off. */
export const SEO_LIMITS = { title: 60, description: 160 } as const;

/** What a page tells search engines and link previews, after falling back to the site's settings. */
export type PageSeo = {
  title: string;
  description: string;
  /** Share image (asset: or URL), or "" for none. */
  image: string;
  /** Ask search engines not to list it. */
  noindex: boolean;
};

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** The page's own SEO fields, kept on its root block's props (no schema change). */
export function pageSeoFields(root: Page["root"]) {
  return {
    title: text(root.props.seoTitle),
    description: text(root.props.seoDescription),
    image: text(root.props.shareImage),
    noindex: root.props.noindex === true,
  };
}

/** The site's name for titles: its site title, else the project name. */
export function siteName(settings: Pick<ProjectSettings, "siteTitle" | "name">): string {
  return settings.siteTitle.trim() || settings.name.trim();
}

/** The title a page gets when it has none of its own: the site name on the home page, "Page · Site" elsewhere. */
export function defaultTitle(route: string, pageName: string, settings: Pick<ProjectSettings, "siteTitle" | "name">): string {
  const site = siteName(settings);
  if (route === "/" || !pageName) return site;
  return site ? `${pageName} · ${site}` : pageName;
}

export function pageSeo(page: Pick<Page, "route" | "root">, pageName: string, settings: ProjectSettings): PageSeo {
  const own = pageSeoFields(page.root);
  return {
    title: own.title || defaultTitle(page.route, pageName, settings),
    description: own.description || settings.description.trim(),
    image: own.image || text(settings.shareImage),
    noindex: own.noindex || settings.noindex === true,
  };
}

/**
 * The site's public address as an origin ("https://example.com"), or null when it is empty or not a web address.
 * A bare domain gets https:// in front.
 */
export function siteOrigin(raw: unknown): string | null {
  let s = text(raw);
  if (!s) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s.replace(/^\/+/, "")}`;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    if (!u.hostname.includes(".") && u.hostname !== "localhost") return null;
    return u.origin;
  } catch {
    return null;
  }
}

/** A page can be listed in the sitemap: a fixed address that search engines may index. */
export function inSitemap(page: Pick<Page, "route" | "root">, settings: ProjectSettings): boolean {
  return !page.route.includes(":") && !isLocked(page) && !pageSeo(page, "", settings).noindex;
}
