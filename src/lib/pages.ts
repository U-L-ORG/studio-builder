import type { Block, Page } from "./schema";
import { cloneWithNewIds } from "./tree";
import { slugify } from "./project";

/** A page in the project's page list, without its blocks. */
export type PageMeta = { id: string; name: string; route: string };

/** Where pages are kept: this browser, or the database. */
export type PageBackend = {
  list: () => Promise<PageMeta[]>;
  load: (id: string) => Promise<{ page: Page; warning: string | null }>;
  create: (page: Omit<Page, "id">) => Promise<Page>;
  update: (id: string, patch: { name: string; route: string }) => Promise<void>;
  remove: (id: string) => Promise<void>;
};

export const pageName = (p: { name: string; route: string }) => p.name || (p.route === "/" ? "Home" : p.route.slice(1));

/** Home first, then by address. */
export const sortPages = (list: PageMeta[]) => [...list].sort((a, b) => (a.route === "/" ? -1 : b.route === "/" ? 1 : a.route.localeCompare(b.route)));

/**
 * Clean up a typed address: "About us" → "/about-us", "/work/client one" → "/work/client-one".
 * A part starting with ":" or written as [name] is filled from a database row: "/clients/[id]" → "/clients/:id".
 */
export function cleanRoute(input: string): string {
  const parts = input.split("/").map((p) => p.trim()).filter(Boolean);
  const clean = (p: string) => {
    const param = /^(?::(.+)|\[(.+)\])$/.exec(p);
    if (param) {
      const name = (param[1] ?? param[2]).replace(/[^a-zA-Z0-9_]/g, "_").replace(/^[^a-zA-Z]+/, "");
      return name ? `:${name}` : "";
    }
    return slugify(p.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  };
  return `/${parts.map(clean).filter(Boolean).join("/")}`;
}

/** What stops this address from being used, or null. */
export function routeProblem(route: string, taken: PageMeta[], selfId?: string): string | null {
  if (route === "/") return "The address needs a name after the slash.";
  // Folders the exported site uses itself.
  if (/^\/(assets|api|_next)(\/|$)/.test(route)) return `${route} is reserved. Choose another address.`;
  if ((route.match(/\/:/g) ?? []).length > 1) return "An address can take one value from a row, like /clients/:id.";
  if (/^\/:/.test(route)) return "Put a fixed part before the row's value, like /clients/:id.";
  const other = taken.find((p) => p.route === route && p.id !== selfId);
  return other ? `“${pageName(other)}” already uses ${route}.` : null;
}

export function freeRoute(base: string, taken: PageMeta[]): string {
  const clean = base === "/" ? "/page" : base;
  let route = clean;
  for (let i = 2; routeProblem(route, taken); i++) route = `${clean}-${i}`;
  return route;
}

/** Copy of a page's blocks with new ids (the root keeps its fixed id). */
export const copyRoot = (root: Block): Block => ({ ...root, children: root.children.map(cloneWithNewIds) });
