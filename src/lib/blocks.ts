import type { Block } from "./schema";
import { autoLabels, newId } from "./tree";

/**
 * Block registry: every block type the editor knows, with its defaults.
 * Presets in the library are just trees built from these types.
 */

export type BlockCategory = "Layout" | "Content" | "Media" | "Interactive" | "Data";

/** A sub-field of each entry in an "items" list (tabs, slides, chart rows...). */
export type ItemField = { key: string; label: string; kind: "text" | "textarea" | "media" | "number"; placeholder?: string };

export type PropField =
  | { key: string; label: string; kind: "text" | "textarea" | "url" | "code"; placeholder?: string; hint?: string }
  | { key: string; label: string; kind: "select"; options: readonly string[]; labels?: readonly string[] }
  | { key: string; label: string; kind: "number"; min?: number; max?: number; step?: number; unit?: string }
  | { key: string; label: string; kind: "toggle"; hint?: string }
  | { key: string; label: string; kind: "media"; accept: "image" | "video" }
  | { key: string; label: string; kind: "collection" }
  | { key: string; label: string; kind: "collectionField"; fieldTypes?: readonly string[] }
  | { key: string; label: string; kind: "table" }
  | { key: string; label: string; kind: "tableColumn"; none: string }
  | { key: string; label: string; kind: "tableColumns" }
  | { key: string; label: string; kind: "formFields" }
  /** A list of entries, each with the same small set of fields. `item` names one entry ("Tab"). */
  | { key: string; label: string; kind: "items"; item: string; fields: readonly ItemField[]; blank: Record<string, unknown>; min?: number; max?: number };

/** Which groups of the Style tab apply: box = background, border, corners; text = font, size, colour. */
export type StyleGroup = "box" | "text";

export type BlockDef = {
  type: string;
  label: string;
  category: BlockCategory;
  /** Short line shown in the library tooltip. */
  hint: string;
  /** Can hold children. */
  container: boolean;
  defaultSpan: number;
  defaultProps: Record<string, unknown>;
  fields: PropField[];
  style: StyleGroup[];
};

const align = { key: "align", label: "Align items", kind: "select", options: ["stretch", "start", "center", "end"] } as const;
const textAlign = { key: "align", label: "Align", kind: "select", options: ["start", "center", "end"] } as const;
const gap = { key: "gap", label: "Gap", kind: "number", min: 0, max: 160, step: 4, unit: "px" } as const;
const pad = { key: "padding", label: "Padding", kind: "number", min: 0, max: 240, step: 4, unit: "px" } as const;

export const BLOCKS: Record<string, BlockDef> = {
  section: {
    type: "section",
    label: "Section",
    category: "Layout",
    hint: "Band of squares, 18 across; blocks snap to the squares",
    container: true,
    defaultSpan: 12,
    defaultProps: { cellGrid: 18, rows: 6, style: {} },
    fields: [
      { key: "rows", label: "Height in squares", kind: "number", min: 1, max: 150, step: 1, unit: "rows" },
      { key: "fullBleed", label: "Full bleed", kind: "toggle", hint: "Background runs to the page edges" },
      { key: "pin", label: "When the page scrolls", kind: "select", options: ["none", "top", "bottom"], labels: ["Scrolls", "Stick top", "Stick bottom"] },
      { key: "pinShadow", label: "Shadow once the page scrolls", kind: "toggle" },
      { key: "pinHide", label: "Hide while scrolling down", kind: "toggle", hint: "Comes back as soon as the visitor scrolls up" },
    ],
    style: ["box", "text"],
  },
  grid: {
    type: "grid",
    label: "Grid",
    category: "Layout",
    hint: "Equal columns; each child fills one cell",
    container: true,
    defaultSpan: 12,
    defaultProps: { colsDesktop: 3, colsTablet: 2, colsMobile: 1, gap: 16, padding: 0, style: {} },
    fields: [
      { key: "colsDesktop", label: "Columns on desktop", kind: "number", min: 1, max: 12, step: 1 },
      { key: "colsTablet", label: "Columns on tablet", kind: "number", min: 1, max: 12, step: 1 },
      { key: "colsMobile", label: "Columns on mobile", kind: "number", min: 1, max: 6, step: 1 },
      gap,
      pad,
    ],
    style: ["box", "text"],
  },
  stack: {
    type: "stack",
    label: "Stack",
    category: "Layout",
    hint: "Groups blocks; children use 12 columns inside",
    container: true,
    defaultSpan: 6,
    defaultProps: { padding: 0, gap: 12, align: "stretch", style: {} },
    fields: [pad, gap, align],
    style: ["box", "text"],
  },
  card: {
    type: "card",
    label: "Card",
    category: "Layout",
    hint: "Stack with a surface and rounded corners",
    container: true,
    defaultSpan: 4,
    defaultProps: { padding: 20, gap: 8, align: "stretch", style: { bg: "theme:surface" } },
    fields: [pad, gap, align],
    style: ["box", "text"],
  },
  spacer: {
    type: "spacer",
    label: "Spacer",
    category: "Layout",
    hint: "Empty vertical space",
    container: false,
    defaultSpan: 12,
    defaultProps: { height: 32 },
    fields: [{ key: "height", label: "Height", kind: "number", min: 4, max: 400, step: 4, unit: "px" }],
    style: [],
  },
  divider: {
    type: "divider",
    label: "Divider",
    category: "Layout",
    hint: "Horizontal rule",
    container: false,
    defaultSpan: 12,
    defaultProps: { thickness: 1, style: {} },
    fields: [{ key: "thickness", label: "Thickness", kind: "number", min: 1, max: 12, step: 1, unit: "px" }],
    style: ["box"],
  },
  heading: {
    type: "heading",
    label: "Heading",
    category: "Content",
    hint: "Title text, H1 to H4",
    container: false,
    defaultSpan: 12,
    defaultProps: { text: "Heading", level: "h2", align: "center", style: {} },
    fields: [
      { key: "text", label: "Text", kind: "textarea" },
      { key: "level", label: "Level", kind: "select", options: ["h1", "h2", "h3", "h4"], labels: ["H1", "H2", "H3", "H4"] },
      textAlign,
    ],
    style: ["text", "box"],
  },
  text: {
    type: "text",
    label: "Text",
    category: "Content",
    hint: "Paragraph",
    container: false,
    defaultSpan: 12,
    defaultProps: { text: "Body text", size: "md", align: "center", style: {} },
    fields: [
      { key: "text", label: "Text", kind: "textarea" },
      { key: "size", label: "Size", kind: "select", options: ["sm", "md", "lg"], labels: ["Small", "Medium", "Large"] },
      textAlign,
    ],
    style: ["text", "box"],
  },
  button: {
    type: "button",
    label: "Button",
    category: "Content",
    hint: "Link styled as a button",
    container: false,
    defaultSpan: 3,
    defaultProps: { label: "Button", href: "#", variant: "primary", fullWidth: false, newTab: false, style: {} },
    fields: [
      { key: "label", label: "Label", kind: "text" },
      { key: "href", label: "Link", kind: "url", placeholder: "https://… or /page" },
      { key: "variant", label: "Style", kind: "select", options: ["primary", "secondary", "text"], labels: ["Filled", "Outline", "Text link"] },
      { key: "fullWidth", label: "Fill the column", kind: "toggle" },
      { key: "newTab", label: "Open in a new tab", kind: "toggle" },
    ],
    style: ["text", "box"],
  },
  logo: {
    type: "logo",
    label: "Logo",
    category: "Content",
    hint: "The brand kit's logo, or the brand name",
    container: false,
    defaultSpan: 3,
    defaultProps: { version: "main", height: 36, align: "start", href: "/", style: {} },
    fields: [
      { key: "version", label: "Version", kind: "select", options: ["main", "dark"], labels: ["Main logo", "For dark backgrounds"] },
      { key: "height", label: "Height", kind: "number", min: 12, max: 240, step: 2, unit: "px" },
      textAlign,
      { key: "href", label: "Link", kind: "url", placeholder: "/ (home page)" },
    ],
    style: ["text"],
  },
  image: {
    type: "image",
    label: "Image",
    category: "Media",
    hint: "Upload a file or use a URL",
    container: false,
    defaultSpan: 6,
    defaultProps: { src: "", alt: "", fit: true, height: 320, focus: "center", style: {} },
    fields: [
      { key: "src", label: "Image", kind: "media", accept: "image" },
      { key: "alt", label: "Alt text", kind: "text", placeholder: "Describe the image for screen readers" },
      { key: "fit", label: "Auto-fit to block", kind: "toggle", hint: "Scales to the block's width and keeps its shape" },
      { key: "height", label: "Height", kind: "number", min: 40, max: 1600, step: 10, unit: "px" },
      { key: "focus", label: "Crop focus", kind: "select", options: ["center", "top", "bottom", "left", "right"] },
    ],
    style: ["box"],
  },
  video: {
    type: "video",
    label: "Video",
    category: "Media",
    hint: "Upload, file URL, YouTube or Vimeo",
    container: false,
    defaultSpan: 12,
    defaultProps: { src: "", poster: "", autoplay: false, loop: false, muted: true, controls: true, ratio: "16 / 9", style: {} },
    fields: [
      { key: "src", label: "Video", kind: "media", accept: "video" },
      { key: "poster", label: "Poster image", kind: "media", accept: "image" },
      { key: "ratio", label: "Shape", kind: "select", options: ["16 / 9", "4 / 3", "1 / 1", "9 / 16", "21 / 9"] },
      { key: "controls", label: "Show controls", kind: "toggle" },
      { key: "autoplay", label: "Autoplay", kind: "toggle", hint: "Muted; skipped when the visitor asks for reduced motion" },
      { key: "loop", label: "Loop", kind: "toggle" },
      { key: "muted", label: "Muted", kind: "toggle" },
    ],
    style: ["box"],
  },
  embed: {
    type: "embed",
    label: "Embed",
    category: "Media",
    hint: "A map, booking or form widget by link, or your own HTML code",
    container: false,
    defaultSpan: 12,
    defaultProps: { mode: "url", url: "", code: "", isolated: true, title: "", height: 400, style: {} },
    fields: [
      { key: "mode", label: "Show", kind: "select", options: ["url", "html"], labels: ["Link", "Code"] },
      { key: "url", label: "Link", kind: "text", placeholder: "https://… or paste an <iframe> code", hint: "Google Maps, Calendly, YouTube, a form… Use the embed or share link the service gives you." },
      { key: "code", label: "HTML code", kind: "code", placeholder: "<div>…</div>\n<script>…</script>", hint: "Visitors can read this code, so never paste secret keys." },
      { key: "isolated", label: "Keep in its own frame", kind: "toggle", hint: "Safer, and how it runs in the editor. Turn off only for code that must change the page itself; it then runs only on the published site." },
      { key: "title", label: "Description", kind: "text", placeholder: "e.g. Map of our office, for screen readers" },
      { key: "height", label: "Height", kind: "number", min: 80, max: 2000, step: 10, unit: "px" },
    ],
    style: ["box"],
  },
  tabs: {
    type: "tabs",
    label: "Tabs",
    category: "Interactive",
    hint: "Titles across the top; one panel shows at a time",
    container: false,
    defaultSpan: 6,
    defaultProps: {
      items: [
        { title: "Overview", text: "A short overview of what this is about." },
        { title: "Details", text: "The details people ask for most." },
        { title: "Pricing", text: "What it costs and what is included." },
      ],
      variant: "underline",
      style: {},
    },
    fields: [
      { key: "items", label: "Tabs", kind: "items", item: "Tab", fields: [{ key: "title", label: "Title", kind: "text" }, { key: "text", label: "Text", kind: "textarea" }], blank: { title: "New tab", text: "" }, min: 1, max: 12 },
      { key: "variant", label: "Look", kind: "select", options: ["underline", "pills"], labels: ["Underline", "Pills"] },
    ],
    style: ["text", "box"],
  },
  accordion: {
    type: "accordion",
    label: "Accordion",
    category: "Interactive",
    hint: "Questions that open to show their answer",
    container: false,
    defaultSpan: 6,
    defaultProps: {
      items: [
        { title: "How long does it take?", text: "Most projects take two to four weeks." },
        { title: "What do I need to provide?", text: "Your logo, your text and any photos you like." },
        { title: "Can I change it later?", text: "Yes. Ask us any time." },
      ],
      single: true,
      openFirst: true,
      style: {},
    },
    fields: [
      { key: "items", label: "Questions", kind: "items", item: "Question", fields: [{ key: "title", label: "Question", kind: "text" }, { key: "text", label: "Answer", kind: "textarea" }], blank: { title: "New question", text: "" }, min: 1, max: 30 },
      { key: "single", label: "One open at a time", kind: "toggle", hint: "Opening one closes the others" },
      { key: "openFirst", label: "First one starts open", kind: "toggle" },
    ],
    style: ["text", "box"],
  },
  carousel: {
    type: "carousel",
    label: "Carousel",
    category: "Interactive",
    hint: "Images that slide; swipe on phones",
    container: false,
    defaultSpan: 8,
    defaultProps: {
      slides: [
        { src: "", alt: "", caption: "" },
        { src: "", alt: "", caption: "" },
        { src: "", alt: "", caption: "" },
      ],
      height: 360,
      fit: "cover",
      arrows: true,
      dots: true,
      autoplay: false,
      interval: 5,
      style: {},
    },
    fields: [
      {
        key: "slides",
        label: "Slides",
        kind: "items",
        item: "Slide",
        fields: [
          { key: "src", label: "Image", kind: "media" },
          { key: "alt", label: "Alt text", kind: "text", placeholder: "Describe the image" },
          { key: "caption", label: "Caption", kind: "text" },
        ],
        blank: { src: "", alt: "", caption: "" },
        min: 1,
        max: 20,
      },
      { key: "fit", label: "Images", kind: "select", options: ["cover", "contain"], labels: ["Fill and crop", "Show whole image"] },
      { key: "height", label: "Height", kind: "number", min: 120, max: 1200, step: 10, unit: "px" },
      { key: "arrows", label: "Arrows", kind: "toggle" },
      { key: "dots", label: "Dots", kind: "toggle" },
      { key: "autoplay", label: "Play by itself", kind: "toggle", hint: "Pauses on hover; off for visitors who ask for reduced motion" },
      { key: "interval", label: "Seconds per slide", kind: "number", min: 2, max: 30, step: 1, unit: "s" },
    ],
    style: ["box"],
  },
  marquee: {
    type: "marquee",
    label: "Moving strip",
    category: "Interactive",
    hint: "Logos or words that glide past without end",
    container: false,
    defaultSpan: 12,
    defaultProps: {
      items: [
        { src: "", text: "First client" },
        { src: "", text: "Second client" },
        { src: "", text: "Third client" },
        { src: "", text: "Fourth client" },
        { src: "", text: "Fifth client" },
      ],
      speed: "normal",
      direction: "left",
      size: 40,
      gap: 56,
      gray: false,
      fade: true,
      style: {},
    },
    fields: [
      { key: "items", label: "Logos or words", kind: "items", item: "Item", fields: [{ key: "src", label: "Logo", kind: "media" }, { key: "text", label: "Name or words", kind: "text", placeholder: "Shown when there is no logo" }], blank: { src: "", text: "New item" }, min: 1, max: 40 },
      { key: "speed", label: "Speed", kind: "select", options: ["slow", "normal", "fast"], labels: ["Slow", "Normal", "Fast"] },
      { key: "direction", label: "Moves", kind: "select", options: ["left", "right"], labels: ["Left", "Right"] },
      { key: "size", label: "Height", kind: "number", min: 12, max: 300, step: 2, unit: "px" },
      { key: "gap", label: "Space between", kind: "number", min: 0, max: 200, step: 4, unit: "px" },
      { key: "gray", label: "Grey logos", kind: "toggle", hint: "In colour under the mouse" },
      { key: "fade", label: "Fade at the ends", kind: "toggle" },
    ],
    style: ["text", "box"],
  },
  story: {
    type: "story",
    label: "Scroll story",
    category: "Interactive",
    hint: "The section stays in place while its pictures and text change as you scroll",
    container: false,
    defaultSpan: 12,
    defaultProps: {
      kind: "swap",
      side: "right",
      items: [
        { title: "First, we listen", text: "Tell the first part of the story here.", src: "", alt: "" },
        { title: "Then we design", text: "Scrolling brings in the next picture and text.", src: "", alt: "" },
        { title: "And we build it", text: "Add as many steps as you need.", src: "", alt: "" },
      ],
      style: {},
    },
    fields: [
      { key: "kind", label: "Steps", kind: "select", options: ["swap", "side"], labels: ["Change in place", "Slide sideways"] },
      { key: "side", label: "Picture", kind: "select", options: ["left", "right"], labels: ["Left", "Right"] },
      {
        key: "items",
        label: "Steps",
        kind: "items",
        item: "Step",
        fields: [
          { key: "title", label: "Title", kind: "text" },
          { key: "text", label: "Text", kind: "textarea" },
          { key: "src", label: "Image", kind: "media" },
          { key: "alt", label: "Alt text", kind: "text", placeholder: "Describe the image" },
        ],
        blank: { title: "New step", text: "", src: "", alt: "" },
        min: 2,
        max: 10,
      },
    ],
    style: ["text", "box"],
  },
  compare: {
    type: "compare",
    label: "Before / after",
    category: "Interactive",
    hint: "Drag a line to compare two photos",
    container: false,
    defaultSpan: 8,
    defaultProps: { before: "", beforeAlt: "", beforeLabel: "Before", after: "", afterAlt: "", afterLabel: "After", start: 50, height: 420, style: {} },
    fields: [
      { key: "before", label: "Before photo", kind: "media", accept: "image" },
      { key: "beforeAlt", label: "Alt text", kind: "text", placeholder: "Describe the before photo" },
      { key: "beforeLabel", label: "Before label", kind: "text", placeholder: "Leave empty for none" },
      { key: "after", label: "After photo", kind: "media", accept: "image" },
      { key: "afterAlt", label: "Alt text", kind: "text", placeholder: "Describe the after photo" },
      { key: "afterLabel", label: "After label", kind: "text", placeholder: "Leave empty for none" },
      { key: "start", label: "Line starts at", kind: "number", min: 5, max: 95, step: 5, unit: "%" },
      { key: "height", label: "Height", kind: "number", min: 120, max: 1600, step: 10, unit: "px" },
    ],
    style: ["box"],
  },
  popup: {
    type: "popup",
    label: "Popup",
    category: "Interactive",
    hint: "A window over the page, from a button or after a delay",
    container: false,
    defaultSpan: 3,
    defaultProps: {
      opens: "click",
      label: "Open",
      variant: "primary",
      delay: 3,
      once: true,
      title: "Join our newsletter",
      text: "One email a month with our latest work. No spam.",
      image: "",
      ctaLabel: "Sign up",
      ctaHref: "#",
      showInEditor: false,
      style: {},
    },
    fields: [
      { key: "opens", label: "Opens", kind: "select", options: ["click", "load"], labels: ["From a button", "After a delay"] },
      { key: "label", label: "Button label", kind: "text" },
      { key: "variant", label: "Button style", kind: "select", options: ["primary", "secondary", "text"], labels: ["Filled", "Outline", "Text link"] },
      { key: "delay", label: "Delay", kind: "number", min: 0, max: 120, step: 1, unit: "s" },
      { key: "once", label: "Once per visit", kind: "toggle", hint: "Doesn't open again after it is closed, until the browser tab is closed" },
      { key: "title", label: "Title", kind: "text" },
      { key: "text", label: "Text", kind: "textarea" },
      { key: "image", label: "Image", kind: "media", accept: "image" },
      { key: "ctaLabel", label: "Popup button", kind: "text", placeholder: "Leave empty for none" },
      { key: "ctaHref", label: "Popup button link", kind: "url", placeholder: "https://… or /page" },
      { key: "showInEditor", label: "Show the popup on the canvas", kind: "toggle", hint: "Only while editing, so you can see it" },
    ],
    style: ["text", "box"],
  },
  chart: {
    type: "chart",
    label: "Chart",
    category: "Interactive",
    hint: "Bar, line, pie or donut chart from your numbers",
    container: false,
    defaultSpan: 6,
    defaultProps: {
      chartType: "bar",
      title: "",
      data: [
        { label: "Jan", value: 12 },
        { label: "Feb", value: 18 },
        { label: "Mar", value: 9 },
        { label: "Apr", value: 22 },
      ],
      prefix: "",
      suffix: "",
      showValues: true,
      height: 300,
      style: {},
    },
    fields: [
      { key: "chartType", label: "Kind", kind: "select", options: ["bar", "line", "pie", "donut"], labels: ["Bar", "Line", "Pie", "Donut"] },
      { key: "title", label: "Title", kind: "text", placeholder: "Optional" },
      { key: "data", label: "Numbers", kind: "items", item: "Row", fields: [{ key: "label", label: "Label", kind: "text" }, { key: "value", label: "Value", kind: "number" }], blank: { label: "New", value: 10 }, min: 1, max: 40 },
      { key: "prefix", label: "Before numbers", kind: "text", placeholder: "e.g. $" },
      { key: "suffix", label: "After numbers", kind: "text", placeholder: "e.g. %" },
      { key: "showValues", label: "Show the numbers", kind: "toggle" },
      { key: "height", label: "Height", kind: "number", min: 120, max: 1000, step: 10, unit: "px" },
    ],
    style: ["box"],
  },
  collection: {
    type: "collection",
    label: "Collection list",
    category: "Data",
    hint: "Cards from a CMS collection",
    container: false,
    defaultSpan: 12,
    defaultProps: {
      collectionId: "",
      titleField: "",
      textField: "",
      imageField: "",
      colsDesktop: 3,
      colsTablet: 2,
      colsMobile: 1,
      limit: 6,
      showDrafts: false,
      itemPage: "",
      style: {},
    },
    fields: [
      { key: "collectionId", label: "Collection", kind: "collection" },
      { key: "titleField", label: "Title field", kind: "collectionField", fieldTypes: ["text", "textarea", "number", "date", "url"] },
      { key: "textField", label: "Text field", kind: "collectionField", fieldTypes: ["text", "textarea", "number", "date", "url"] },
      { key: "imageField", label: "Image field", kind: "collectionField", fieldTypes: ["image"] },
      { key: "colsDesktop", label: "Columns on desktop", kind: "number", min: 1, max: 6, step: 1 },
      { key: "colsTablet", label: "Columns on tablet", kind: "number", min: 1, max: 4, step: 1 },
      { key: "colsMobile", label: "Columns on mobile", kind: "number", min: 1, max: 2, step: 1 },
      { key: "limit", label: "Max items", kind: "number", min: 1, max: 100, step: 1 },
      { key: "showDrafts", label: "Show drafts in the editor", kind: "toggle", hint: "Visitors only see published items" },
    ],
    style: ["text", "box"],
  },
  table: {
    type: "table",
    label: "Table",
    category: "Data",
    hint: "Live rows from your database",
    container: false,
    defaultSpan: 12,
    defaultProps: { table: "", columns: [], search: false, sort: "", desc: false, filterColumn: "", filterOp: "eq", filterValue: "", pageSize: 10, emptyText: "Nothing here yet.", style: {} },
    fields: [
      { key: "table", label: "Table", kind: "table" },
      { key: "columns", label: "Columns", kind: "tableColumns" },
      { key: "search", label: "Search box", kind: "toggle", hint: "Looks in the text columns shown" },
      { key: "sort", label: "Sort by", kind: "tableColumn", none: "Database order" },
      { key: "desc", label: "Newest or largest first", kind: "toggle" },
      { key: "filterColumn", label: "Only show rows where", kind: "tableColumn", none: "Show every row" },
      { key: "filterOp", label: "Condition", kind: "select", options: ["eq", "neq", "gt", "lt", "ilike"], labels: ["is", "is not", "is more than", "is less than", "contains"] },
      { key: "filterValue", label: "Value", kind: "text" },
      { key: "pageSize", label: "Rows per page", kind: "number", min: 1, max: 100, step: 1 },
      { key: "emptyText", label: "When there are no rows", kind: "text" },
    ],
    style: ["text", "box"],
  },
  form: {
    type: "form",
    label: "Form",
    category: "Data",
    hint: "Saves what visitors send to a table",
    container: false,
    defaultSpan: 6,
    defaultProps: { table: "", fields: [], submitLabel: "Send", successText: "Thanks, we got it.", style: {} },
    fields: [
      { key: "table", label: "Saves to", kind: "table" },
      { key: "fields", label: "Fields", kind: "formFields" },
      { key: "submitLabel", label: "Button", kind: "text" },
      { key: "successText", label: "After sending", kind: "text" },
    ],
    style: ["text", "box"],
  },
};

export function blockDef(type: string): BlockDef | undefined {
  return BLOCKS[type];
}

export function isContainer(b: Block): boolean {
  return b.type === "page" || (BLOCKS[b.type]?.container ?? false);
}

export function makeBlock(type: string, overrides: Partial<Block> = {}): Block {
  const def = BLOCKS[type];
  if (!def) throw new Error(`Unknown block type: ${type}`);
  return {
    id: newId(type.slice(0, 3)),
    type,
    span: { desktop: def.defaultSpan },
    props: structuredClone(def.defaultProps),
    bindings: [],
    actions: [],
    children: [],
    ...overrides,
  };
}

/** Section presets for the library. Each returns a fresh tree. */
export type Preset = { id: string; label: string; hint: string; build: () => Block };

const p = (type: string, props: Record<string, unknown>, span: Block["span"], children: Block[] = []) =>
  makeBlock(type, { props: { ...structuredClone(BLOCKS[type].defaultProps), ...props }, span, children });

/** A block placed on a section's squares: column, row, width, height (18 squares across). */
const at = (type: string, props: Record<string, unknown>, col: number, row: number, w: number, h: number, children: Block[] = []) =>
  makeBlock(type, {
    props: { ...structuredClone(BLOCKS[type].defaultProps), ...props },
    span: { desktop: Math.max(1, Math.min(12, Math.round((w * 2) / 3))) },
    place: { desktop: { col, row, w, h } },
    children,
  });

const section = (props: Record<string, unknown>, children: Block[]) => p("section", props, { desktop: 12 }, children);

export const PRESETS: Preset[] = [
  {
    id: "nav",
    label: "Navigation",
    hint: "Logo, links and a button",
    build: () =>
      section({ rows: 1 }, [
        at("logo", {}, 1, 1, 4, 1),
        at("text", { text: "Work   Services   About" }, 7, 1, 6, 1),
        at("button", { label: "Contact" }, 16, 1, 3, 1),
      ]),
  },
  {
    id: "hero",
    label: "Hero",
    hint: "Heading, text, button and image",
    build: () =>
      section({ rows: 6 }, [
        at("heading", { text: "Page heading goes here", level: "h1" }, 1, 1, 9, 2),
        at("image", { fit: false }, 10, 1, 9, 6),
        at("text", { text: "Supporting text for the section.", size: "lg" }, 1, 3, 9, 2),
        at("button", { label: "Get started" }, 4, 5, 3, 1),
      ]),
  },
  {
    id: "features",
    label: "Feature grid",
    hint: "Heading and three cards",
    build: () =>
      section({ rows: 5 }, [
        at("heading", { text: "What we do", level: "h2" }, 1, 1, 18, 1),
        ...[1, 7, 13].map((col) =>
          at("card", {}, col, 2, 6, 4, [
            p("heading", { text: "Card title", level: "h4" }, { desktop: 12 }),
            p("text", { text: "Short description text.", size: "sm" }, { desktop: 12 }),
          ]),
        ),
      ]),
  },
  {
    id: "gallery",
    label: "Gallery",
    hint: "Six images on the squares",
    build: () =>
      section({ rows: 8 }, [
        ...[1, 5].flatMap((row) => [1, 7, 13].map((col) => at("image", { fit: false }, col, row, 6, 4))),
      ]),
  },
  {
    id: "cta",
    label: "Call to action",
    hint: "Dark band with a button",
    build: () =>
      section({ rows: 2, style: { bg: "theme:dark" } }, [
        at("heading", { text: "Ready to start?", level: "h3" }, 1, 1, 12, 2),
        at("button", { label: "Contact us" }, 15, 1, 3, 2),
      ]),
  },
  {
    id: "footer",
    label: "Footer",
    hint: "Name and links",
    build: () =>
      section({ rows: 1, fullBleed: true, style: { bg: "theme:surface" } }, [
        at("logo", { height: 28 }, 1, 1, 9, 1),
        at("text", { text: "Privacy · Terms", size: "sm" }, 10, 1, 9, 1),
      ]),
  },
];

export function emptyRoot(): Block {
  return { id: "root", type: "page", span: { desktop: 12 }, props: {}, bindings: [], actions: [], children: [] };
}

/** Columns a Grid (or Collection list) uses at a breakpoint. */
export function gridCols(b: Block, bp: "desktop" | "tablet" | "mobile"): number {
  const key = bp === "desktop" ? "colsDesktop" : bp === "tablet" ? "colsTablet" : "colsMobile";
  const fallback = bp === "desktop" ? 3 : bp === "tablet" ? 2 : 1;
  const v = b.props[key];
  return Math.max(1, Math.min(12, typeof v === "number" && Number.isFinite(v) ? Math.round(v) : fallback));
}

/** Children of a Grid fill one cell each; everywhere else they span columns of a 12-column grid. */
export const usesCells = (parent: Block | null | undefined) => parent?.type === "grid";

const labelCache = new WeakMap<Block, Map<string, string>>();
/** Numbered display names for a tree, cached per tree version. */
export function labelsFor(root: Block): Map<string, string> {
  let m = labelCache.get(root);
  if (!m) {
    m = autoLabels(root, (t) => BLOCKS[t]?.label ?? t);
    labelCache.set(root, m);
  }
  return m;
}
