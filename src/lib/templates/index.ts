import type { SiteTemplate } from "./kit";

export type { SiteTemplate, TemplatePage } from "./kit";

/**
 * Starter templates: whole sites (theme plus pages) to begin a client project from, grouped by the type of
 * business. Each page is built fresh on every use, so blocks get new ids and copies are independent.
 * Images are left empty (the placeholder shows) so each client's own photos go in; their alt text
 * describes the shot the layout was designed for.
 *
 * A type's templates are downloaded only when somebody looks at that type, so the builder opens as fast
 * with hundreds of them. `count` is written by hand to show it without loading (a test checks it).
 */
export type TemplateType = { id: string; label: string; count: number; load: () => Promise<SiteTemplate[]> };

export const TEMPLATE_TYPES: TemplateType[] = [
  { id: "ecommerce", label: "E-Commerce", count: 21, load: async () => (await import("./ecommerce")).TEMPLATES },
  { id: "fitness", label: "Fitness", count: 21, load: async () => (await import("./fitness-sites")).TEMPLATES },
  { id: "law", label: "Law", count: 21, load: async () => (await import("./law-sites")).TEMPLATES },
  { id: "portfolio", label: "Portfolio", count: 21, load: async () => (await import("./portfolio-sites")).TEMPLATES },
  { id: "restaurants", label: "Restaurants and cafés", count: 21, load: async () => (await import("./restaurant-sites")).TEMPLATES },
  { id: "hotels", label: "Hotels and travel", count: 21, load: async () => (await import("./hotel-sites")).TEMPLATES },
  { id: "health", label: "Health and beauty", count: 21, load: async () => (await import("./clinic-sites")).TEMPLATES },
  { id: "property", label: "Architecture and property", count: 1, load: async () => [(await import("./architecture")).architecture] },
  { id: "agencies", label: "Agencies and studios", count: 2, load: async () => [(await import("./agency")).agency, (await import("./film")).film] },
  { id: "technology", label: "Technology", count: 1, load: async () => [(await import("./saas")).saas] },
  { id: "events", label: "Events", count: 1, load: async () => [(await import("./conference")).conference] },
];

export const allTemplates = async (): Promise<SiteTemplate[]> => (await Promise.all(TEMPLATE_TYPES.map((t) => t.load()))).flat();

/** The templates there were before a project remembered which pages came from one (Dec 2026). */
const FIRST = new Set(["restaurant", "portfolio", "agency", "architecture", "saas", "shop", "film", "hotel", "fitness", "law", "clinic", "conference"]);
export const firstTemplates = async () => (await allTemplates()).filter((t) => FIRST.has(t.id));
