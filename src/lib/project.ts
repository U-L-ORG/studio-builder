import { z } from "zod";
import { BlockSchema, Motion, type Block } from "./schema";
import { DEFAULT_THEME, type SiteTheme } from "./theme";
import { COLUMN_TYPES, EMPTY_DATA, type ProjectData } from "./data/types";
import type { Variable } from "./data/app";

/** Project-level data: settings, site theme and CMS collections. Pages live in the editor store. */

export const FIELD_TYPES = ["text", "textarea", "number", "image", "url", "date", "toggle"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];

export const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: "Text",
  textarea: "Long text",
  number: "Number",
  image: "Image",
  url: "Link",
  date: "Date",
  toggle: "Toggle",
};

export type CmsField = { id: string; name: string; type: FieldType };
export type CmsItem = { id: string; status: "draft" | "published"; data: Record<string, unknown>; updatedAt: number };
export type CmsCollection = { id: string; name: string; slug: string; fields: CmsField[]; items: CmsItem[] };

export type ProjectSettings = {
  name: string;
  siteTitle: string;
  description: string;
  language: string;
  favicon: string;
};

/** A block kept for reuse: a preset (a starting point, copies are independent) or a reusable block (copies stay linked). */
export type SavedBlock = {
  id: string;
  name: string;
  block: Block;
  createdAt: number;
  /** Goes up each time the definition changes, so linked copies on every page know to refresh. */
  rev: number;
  /** Other looks of a reusable block. A copy picks one; `block` is the default. */
  variants: { id: string; name: string; block: Block }[];
};

export type SavedMotion = { id: string; name: string; motion: z.infer<typeof Motion> };

export type Project = {
  settings: ProjectSettings;
  theme: SiteTheme;
  collections: CmsCollection[];
  presets: SavedBlock[];
  components: SavedBlock[];
  /** Animations saved as presets. */
  motions: SavedMotion[];
  /** The site's own database: connections and the tables blocks can use. */
  data: ProjectData;
  /** Site variables with their starting values (see lib/data/app.ts). */
  variables: Variable[];
};

export const DEFAULT_PROJECT: Project = {
  settings: { name: "Untitled project", siteTitle: "", description: "", language: "en", favicon: "" },
  theme: DEFAULT_THEME,
  collections: [],
  presets: [],
  components: [],
  motions: [],
  data: EMPTY_DATA,
  variables: [],
};

const SavedBlockSchema = z.object({
  id: z.string(),
  name: z.string(),
  block: BlockSchema,
  createdAt: z.number(),
  rev: z.number().default(1),
  variants: z.array(z.object({ id: z.string(), name: z.string(), block: BlockSchema })).default([]),
});

const ConnectionSchema = z.object({ url: z.string(), key: z.string() }).nullable().default(null);
const DataSchema = z.object({
  env: z.enum(["dev", "prod"]).default("dev"),
  dev: ConnectionSchema,
  prod: ConnectionSchema,
  tables: z
    .array(z.object({ name: z.string(), columns: z.array(z.object({ name: z.string(), type: z.enum(COLUMN_TYPES), required: z.boolean().optional() })) }))
    .default([]),
});

const ThemeSchema = z.object({
  colors: z.record(z.string()),
  swatches: z.array(z.object({ id: z.string(), name: z.string(), value: z.string() })),
  headingFont: z.string(),
  bodyFont: z.string(),
  baseSize: z.number(),
  radius: z.number(),
});

export const ProjectSchema = z.object({
  settings: z.object({
    name: z.string(),
    siteTitle: z.string(),
    description: z.string(),
    language: z.string(),
    favicon: z.string().default(""),
  }),
  theme: ThemeSchema,
  collections: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      slug: z.string(),
      fields: z.array(z.object({ id: z.string(), name: z.string(), type: z.enum(FIELD_TYPES) })),
      items: z.array(
        z.object({
          id: z.string(),
          status: z.enum(["draft", "published"]),
          data: z.record(z.unknown()),
          updatedAt: z.number(),
        }),
      ),
    }),
  ),
  presets: z.array(SavedBlockSchema).default([]),
  components: z.array(SavedBlockSchema).default([]),
  motions: z.array(z.object({ id: z.string(), name: z.string(), motion: Motion })).default([]),
  data: DataSchema.default({}),
  variables: z.array(z.object({ name: z.string(), value: z.string() })).default([]),
});

/** Read a stored project, filling any keys a newer version added. */
export function parseProject(raw: unknown): Project {
  const p = ProjectSchema.parse(raw);
  return {
    settings: { ...DEFAULT_PROJECT.settings, ...p.settings },
    theme: { ...DEFAULT_THEME, ...p.theme, colors: { ...DEFAULT_THEME.colors, ...p.theme.colors } } as SiteTheme,
    collections: p.collections,
    presets: p.presets,
    components: p.components,
    motions: p.motions,
    data: p.data,
    variables: p.variables,
  };
}

export function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "collection";
}
