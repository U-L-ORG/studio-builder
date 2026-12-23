import { z } from "zod";
import { AnnouncementSchema, DEFAULT_ANNOUNCEMENT, type Announcement } from "./announcement";
import { ChatSchema, DEFAULT_CHAT, type Chat } from "./chat";
import { ConsentSchema, DEFAULT_CONSENT, type ConsentSettings } from "./consent";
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

/** `rich`: a long text written as an article, with headings, lists and pictures (lib/article.ts). A mark on the field, not a type of its own, so an older copy of the builder can still open the project. */
export type CmsField = { id: string; name: string; type: FieldType; rich?: boolean };
export const isRich = (f: Pick<CmsField, "type" | "rich">) => f.type === "textarea" && !!f.rich;
export type CmsItem = {
  id: string;
  status: "draft" | "published";
  data: Record<string, unknown>;
  updatedAt: number;
  /** Last part of its page's address. Unset: made from its title (see lib/cms-pages.ts). */
  slug?: string;
};
export type CmsCollection = { id: string; name: string; slug: string; fields: CmsField[]; items: CmsItem[] };

export type ProjectSettings = {
  name: string;
  siteTitle: string;
  description: string;
  language: string;
  favicon: string;
  /** Default image for link previews (asset: or URL). */
  shareImage: string;
  /** The published address, such as https://example.com; used for share links, the sitemap and canonical URLs. */
  siteUrl: string;
  /** Ask search engines not to list any page (for a site that isn't ready). */
  noindex: boolean;
  /** Pages the last starter template filled, so the next template replaces them instead of mixing in. */
  templatePages?: string[];
  /** The light/dark switch for visitors (see lib/looks.ts): the look a first visit starts with. */
  look?: { start: "site" | "device" };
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

/** A named look (the Style tab's values) shared by blocks of one type. Blocks link to it with props.styleRef. */
export type SavedStyle = { id: string; name: string; type: string; style: Record<string, unknown> };

export type Project = {
  settings: ProjectSettings;
  theme: SiteTheme;
  collections: CmsCollection[];
  presets: SavedBlock[];
  components: SavedBlock[];
  /** Animations saved as presets. */
  motions: SavedMotion[];
  /** Reusable named styles ("Primary button"); changing one restyles every linked block. */
  styles: SavedStyle[];
  /** The site's own database: connections and the tables blocks can use. */
  data: ProjectData;
  /** Site variables with their starting values (see lib/data/app.ts). */
  variables: Variable[];
  /** Cookie banner and the scripts that wait for consent (see lib/consent.ts). */
  consent: ConsentSettings;
  /** The bar above every page (see lib/announcement.ts). */
  announcement: Announcement;
  /** The WhatsApp or Viber bubble in the corner of every page (see lib/chat.ts). */
  chat: Chat;
};

export const DEFAULT_PROJECT: Project = {
  settings: { name: "Untitled project", siteTitle: "", description: "", language: "en", favicon: "", shareImage: "", siteUrl: "", noindex: false },
  theme: DEFAULT_THEME,
  collections: [],
  presets: [],
  components: [],
  motions: [],
  styles: [],
  data: EMPTY_DATA,
  variables: [],
  consent: DEFAULT_CONSENT,
  announcement: DEFAULT_ANNOUNCEMENT,
  chat: DEFAULT_CHAT,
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
  brandName: z.string().default(""),
  logo: z.string().default(""),
  logoDark: z.string().default(""),
  autoText: z.boolean().optional(),
  otherColors: z.record(z.string()).optional(),
});

export const ProjectSchema = z.object({
  settings: z.object({
    name: z.string(),
    siteTitle: z.string(),
    description: z.string(),
    language: z.string(),
    favicon: z.string().default(""),
    shareImage: z.string().default(""),
    siteUrl: z.string().default(""),
    noindex: z.boolean().default(false),
    templatePages: z.array(z.string()).optional(),
    look: z.object({ start: z.enum(["site", "device"]).default("site") }).optional(),
  }),
  theme: ThemeSchema,
  collections: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      slug: z.string(),
      fields: z.array(z.object({ id: z.string(), name: z.string(), type: z.enum(FIELD_TYPES), rich: z.boolean().optional() })),
      items: z.array(
        z.object({
          id: z.string(),
          status: z.enum(["draft", "published"]),
          data: z.record(z.unknown()),
          updatedAt: z.number(),
          slug: z.string().optional(),
        }),
      ),
    }),
  ),
  presets: z.array(SavedBlockSchema).default([]),
  components: z.array(SavedBlockSchema).default([]),
  motions: z.array(z.object({ id: z.string(), name: z.string(), motion: Motion })).default([]),
  styles: z.array(z.object({ id: z.string(), name: z.string(), type: z.string(), style: z.record(z.unknown()) })).default([]),
  data: DataSchema.default({}),
  variables: z.array(z.object({ name: z.string(), value: z.string() })).default([]),
  consent: ConsentSchema.default(DEFAULT_CONSENT),
  announcement: AnnouncementSchema.default(DEFAULT_ANNOUNCEMENT),
  chat: ChatSchema.default(DEFAULT_CHAT),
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
    styles: p.styles,
    data: p.data,
    variables: p.variables,
    consent: p.consent,
    announcement: p.announcement,
    chat: p.chat,
  };
}

export function slugify(s: string): string {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "collection";
}
