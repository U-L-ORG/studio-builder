import { z } from "zod";

/**
 * A page is a tree of blocks. The same tree is rendered in the editor,
 * in preview, and compiled to exported Next.js code.
 * Every block carries props, bindings, actions and visibility from day one,
 * so app features (data, auth, logic) need no format change later.
 */

export const Breakpoint = z.enum(["desktop", "tablet", "mobile"]);
export type Breakpoint = z.infer<typeof Breakpoint>;

/** Column span (1-12) per breakpoint. Drives drag, resize and re-grid. */
export const Span = z.object({
  desktop: z.number().int().min(1).max(12),
  tablet: z.number().int().min(1).max(12).optional(),
  mobile: z.number().int().min(1).max(12).optional(),
});

/**
 * Position on a section's grid of square cells (24 across, so 2 cells = 1 of the 12 columns).
 * col and row start at 1; w and h count cells.
 */
export const Cell = z.object({
  col: z.number().int().min(1).max(24),
  row: z.number().int().min(1).max(400),
  w: z.number().int().min(1).max(24),
  h: z.number().int().min(1).max(200),
});
export type Cell = z.infer<typeof Cell>;

/**
 * Cell position per breakpoint. Tablet falls back to desktop. Mobile (6 squares across) restacks
 * the blocks automatically in reading order until a block is moved or resized there.
 */
export const Place = z.object({
  desktop: Cell.optional(),
  tablet: Cell.optional(),
  mobile: Cell.optional(),
  /** Layer in its section, 1 = bottom: blocks higher in the Layers panel draw on top (all breakpoints). */
  z: z.number().int().min(1).optional(),
});

export const Binding = z.object({
  prop: z.string(),
  source: z.enum(["table", "cms", "state", "user", "literal"]),
  path: z.string(), // e.g. "clients.name" or "row.title"
});

export const Action = z.object({
  trigger: z.enum(["click", "submit", "load", "change"]),
  steps: z.array(
    z.object({
      type: z.enum(["insert", "update", "delete", "fetch", "navigate", "toast", "setState", "openDrawer", "integration"]),
      args: z.record(z.unknown()),
    }),
  ),
});

export const MOTION_PROPS = ["opacity", "x", "y", "scale", "rotate", "blur", "tiltX", "tiltY", "wipeX", "wipeY"] as const;

export const Motion = z.object({
  preset: z.string().optional(), // the preset it was made from, until it is changed
  /** Keyframes per property. t runs 0 to 1 within the clip. */
  tracks: z.array(z.object({ prop: z.enum(MOTION_PROPS), keys: z.array(z.object({ t: z.number().min(0).max(1), v: z.number() })) })).default([]),
  trigger: z.enum(["load", "inView", "hover", "click", "scroll"]).default("load"),
  durationMs: z.number().default(600),
  delayMs: z.number().default(0),
  staggerMs: z.number().default(0),
  easing: z.tuple([z.number(), z.number(), z.number(), z.number()]).default([0.16, 1, 0.3, 1]),
  once: z.boolean().default(true),
  respectReducedMotion: z.boolean().default(true),
});

type BlockBase = {
  id: string;
  type: string; // "section" | "stack" | "grid" | "heading" | "text" | "button" | "video" | "spacer" | ...
  span: z.infer<typeof Span>;
  /** Set when the block sits on a section's cell grid. */
  place?: z.infer<typeof Place>;
  props: Record<string, unknown>;
  bindings: z.infer<typeof Binding>[];
  actions: z.infer<typeof Action>[];
  visibility?: { roles?: string[]; hiddenOn?: Breakpoint[]; when?: string };
  locked?: boolean;
  /** Hidden in the canvas, preview and export; kept in the page so it can be shown again. */
  hidden?: boolean;
  /** Display name in the layers tree. */
  name?: string;
  /** Set on copies of a reusable block: the id of its saved definition in the project. */
  component?: string;
  /** Which variant of the reusable block this copy shows. Unset = the default one. */
  variant?: string;
  /** The definition's revision this copy was made from; older copies are refreshed when their page opens. */
  componentRev?: number;
};

/** A block after parsing (defaults applied). */
export type Block = BlockBase & { motion?: z.infer<typeof Motion>; children: Block[] };
/** A block as stored or received (motion defaults may be missing). */
export type BlockInput = BlockBase & { motion?: z.input<typeof Motion>; children: BlockInput[] };

export const BlockSchema: z.ZodType<Block, z.ZodTypeDef, BlockInput> = z.lazy(() =>
  z.object({
    id: z.string(),
    type: z.string(),
    span: Span,
    place: Place.optional(),
    props: z.record(z.unknown()),
    bindings: z.array(Binding),
    actions: z.array(Action),
    motion: Motion.optional(),
    visibility: z
      .object({ roles: z.array(z.string()).optional(), hiddenOn: z.array(Breakpoint).optional(), when: z.string().optional() })
      .optional(),
    locked: z.boolean().optional(),
    hidden: z.boolean().optional(),
    name: z.string().optional(),
    component: z.string().optional(),
    variant: z.string().optional(),
    componentRev: z.number().optional(),
    children: z.array(BlockSchema),
  }),
);

export const PageSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  route: z.string(), // "/", "/clients/:id"
  access: z.enum(["public", "signedIn", "roles"]).default("public"),
  roles: z.array(z.string()).default([]),
  root: BlockSchema,
});
export type Page = z.infer<typeof PageSchema>;
