import { startDate } from "./countdown";
import { filterFields } from "./filter";
import type { Block } from "./schema";
import { START_FIELDS } from "./data/types";
import { autoLabels, newId } from "./tree";

/**
 * Block registry: every block type the editor knows, with its defaults.
 * Presets in the library are just trees built from these types.
 */

export type BlockCategory = "Layout" | "Content" | "Media" | "Interactive" | "Business" | "Data";

/** A sub-field of each entry in an "items" list (tabs, slides, chart rows...). */
export type ItemField = { key: string; label: string; kind: "text" | "textarea" | "media" | "number" | "url" | "toggle"; placeholder?: string };

export type PropField =
  | { key: string; label: string; kind: "text" | "textarea" | "url" | "code"; placeholder?: string; hint?: string }
  | { key: string; label: string; kind: "select"; options: readonly string[]; labels?: readonly string[]; hint?: string }
  | { key: string; label: string; kind: "number"; min?: number; max?: number; step?: number; unit?: string }
  | { key: string; label: string; kind: "toggle"; hint?: string }
  | { key: string; label: string; kind: "media"; accept: "image" | "video" }
  | { key: string; label: string; kind: "collection" }
  | { key: string; label: string; kind: "collectionField"; fieldTypes?: readonly string[]; none?: string; hint?: string }
  | { key: string; label: string; kind: "table" }
  | { key: string; label: string; kind: "tableColumn"; none: string }
  | { key: string; label: string; kind: "tableColumns" }
  | { key: string; label: string; kind: "formFields" }
  /** Fields with their own editor (BusinessFields.tsx, PhotosField.tsx, CategoryFields.tsx, SiteSearch.tsx). */
  | { key: string; label: string; kind: "photos" | "categories" | "week" | "specialDays" | "timeZone" | "words" | "contactFields" | "contactSetup" | "searchSources" }
  /** A date and time, kept as "2026-12-31T20:00". */
  | { key: string; label: string; kind: "dateTime"; hint?: string }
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

/** The options a new dropdown starts with. */
export const START_OPTIONS = [
  { label: "Option 1", href: "#", newTab: false },
  { label: "Option 2", href: "#", newTab: false },
  { label: "Option 3", href: "#", newTab: false },
];

/** What a dropdown opens: the Dropdown block, and a Button with "Dropdown" on. */
const dropdownFields = [
  {
    key: "options",
    label: "Options",
    kind: "items",
    item: "Option",
    fields: [
      { key: "label", label: "Label", kind: "text" },
      { key: "href", label: "Link", kind: "url", placeholder: "https://… or /page" },
      { key: "newTab", label: "Open in a new tab", kind: "toggle" },
    ],
    blank: { label: "New option", href: "#", newTab: false },
    min: 1,
    max: 30,
  },
  { key: "listAlign", label: "List lines up", kind: "select", options: ["start", "center", "end"], labels: ["Left", "Centre", "Right"] },
  { key: "listLook", label: "List colours", kind: "select", options: ["light", "dark"], labels: ["Page", "Dark"] },
  { key: "showInEditor", label: "Show the list on the canvas", kind: "toggle", hint: "Only while editing, so you can see it" },
] as const satisfies readonly PropField[];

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
      { key: "mobileRows", label: "Least height on phones", kind: "number", min: 0, max: 150, step: 1, unit: "rows" },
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
      { key: "filter", label: "Let visitors filter", kind: "toggle", hint: "Buttons above it that show one category at a time" },
      { key: "categories", label: "Categories", kind: "categories" },
      ...filterFields,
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
      { key: "dropdown", label: "Dropdown", kind: "toggle", hint: "Opens a list of links instead of its own link" },
      ...dropdownFields,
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
  dropdown: {
    type: "dropdown",
    label: "Dropdown",
    category: "Interactive",
    hint: "Opens a list of links, for a menu in the header",
    container: false,
    defaultSpan: 3,
    defaultProps: { label: "Menu", variant: "text", fullWidth: false, options: START_OPTIONS, listAlign: "start", listLook: "light", showInEditor: false, style: {} },
    fields: [
      { key: "label", label: "Label", kind: "text" },
      ...dropdownFields,
      { key: "variant", label: "Style", kind: "select", options: ["primary", "secondary", "text"], labels: ["Filled", "Outline", "Text"] },
      { key: "fullWidth", label: "Fill the column", kind: "toggle" },
    ],
    style: ["text", "box"],
  },
  lookSwitch: {
    type: "lookSwitch",
    label: "Dark/light switch",
    category: "Interactive",
    hint: "Lets visitors change the site between light and dark",
    container: false,
    defaultSpan: 2,
    defaultProps: { kind: "icon", size: 22, style: {} },
    fields: [
      { key: "kind", label: "Look", kind: "select", options: ["icon", "switch", "words"], labels: ["Icon", "Switch", "Icon and words"] },
      { key: "size", label: "Icon size", kind: "number", min: 14, max: 48, step: 2, unit: "px" },
    ],
    style: ["text", "box"],
  },
  countdown: {
    type: "countdown",
    label: "Countdown",
    category: "Interactive",
    hint: "Counts down to a sale, an event or an opening",
    container: false,
    defaultSpan: 6,
    defaultProps: { until: "", timeZone: "Europe/Belgrade", smallest: "seconds", look: "boxes", size: 48, align: "center", after: "message", message: "", moves: true, words: {}, style: {} },
    fields: [
      { key: "until", label: "Counts down to", kind: "dateTime" },
      { key: "timeZone", label: "Time zone", kind: "timeZone" },
      { key: "smallest", label: "Counts in", kind: "select", options: ["seconds", "minutes", "hours", "days"], labels: ["Seconds", "Minutes", "Hours", "Days"] },
      { key: "look", label: "Look", kind: "select", options: ["boxes", "accent", "outline", "clock", "plain"], labels: ["Soft boxes", "Boxes in the site's colour", "Outlined boxes", "Clock (12:30)", "Only numbers"] },
      { key: "size", label: "Number size", kind: "number", min: 16, max: 200, step: 4, unit: "px" },
      textAlign,
      { key: "after", label: "When time is up", kind: "select", options: ["message", "zeros", "hide"], labels: ["Text", "Zeros", "Hide it"] },
      { key: "message", label: "Text", kind: "text", placeholder: "In the site's language", hint: "To see it here, pick a time that has passed." },
      { key: "moves", label: "Numbers slide in", kind: "toggle", hint: "Off for visitors who asked for less movement" },
      { key: "words", label: "Words", kind: "words" },
    ],
    style: ["text", "box"],
  },
  siteSearch: {
    type: "siteSearch",
    label: "Search",
    category: "Interactive",
    hint: "Lets visitors search the site: pages, blog posts, products",
    container: false,
    defaultSpan: 4,
    defaultProps: { look: "field", label: "", hint: "", skip: [], pictures: true, size: 22, align: "center", style: {} },
    fields: [
      { key: "look", label: "Look", kind: "select", options: ["field", "icon", "word"], labels: ["Search box", "Icon", "Icon and word"] },
      { key: "label", label: "Word", kind: "text", placeholder: "“Search”, in the site's language" },
      { key: "hint", label: "Text in the empty box", kind: "text", placeholder: "“What are you looking for?”, in the site's language" },
      { key: "skip", label: "Looks through", kind: "searchSources" },
      { key: "pictures", label: "Show pictures in the results", kind: "toggle" },
      { key: "size", label: "Icon size", kind: "number", min: 14, max: 48, step: 2, unit: "px" },
      textAlign,
    ],
    style: ["text", "box"],
  },
  mobileMenu: {
    type: "mobileMenu",
    label: "Full-screen menu",
    category: "Interactive",
    hint: "A menu button for phones: its links open over the whole screen",
    container: false,
    defaultSpan: 2,
    defaultProps: {
      items: [
        { label: "Home", href: "/", newTab: false, sub: false },
        { label: "About", href: "#", newTab: false, sub: false },
        { label: "Contact", href: "#", newTab: false, sub: false },
      ],
      ctaLabel: "",
      ctaHref: "#",
      note: "",
      look: "page",
      menuAlign: "start",
      logo: true,
      label: "",
      icon: "three",
      align: "center",
      showInEditor: false,
      style: {},
    },
    fields: [
      {
        key: "items",
        label: "Links",
        kind: "items",
        item: "Link",
        fields: [
          { key: "label", label: "Label", kind: "text" },
          { key: "href", label: "Link", kind: "url", placeholder: "https://… or /page" },
          { key: "sub", label: "Smaller, under the link above", kind: "toggle" },
          { key: "newTab", label: "Open in a new tab", kind: "toggle" },
        ],
        blank: { label: "New link", href: "#", newTab: false, sub: false },
        min: 1,
        max: 40,
      },
      { key: "ctaLabel", label: "Button under the links", kind: "text", placeholder: "Leave empty for none" },
      { key: "ctaHref", label: "Button link", kind: "url", placeholder: "https://… or /page" },
      { key: "note", label: "Small text at the bottom", kind: "textarea", placeholder: "Phone number, address…" },
      { key: "look", label: "Menu colours", kind: "select", options: ["page", "dark", "accent"], labels: ["Page", "Dark", "Accent"] },
      { key: "menuAlign", label: "Links line up", kind: "select", options: ["start", "center"], labels: ["Left", "Centre"] },
      { key: "logo", label: "Show the logo in the menu", kind: "toggle" },
      { key: "label", label: "Word beside the icon", kind: "text", placeholder: "Leave empty for none" },
      { key: "icon", label: "Icon", kind: "select", options: ["three", "two", "dots"], labels: ["Three lines", "Two lines", "Dots"] },
      textAlign,
      { key: "showInEditor", label: "Show the open menu on the canvas", kind: "toggle", hint: "Only while editing, so you can see it" },
    ],
    style: ["text", "box"],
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
  photoGallery: {
    type: "photoGallery",
    label: "Photo gallery",
    category: "Media",
    hint: "Many photos at once; visitors open them full screen and swipe",
    container: false,
    defaultSpan: 12,
    defaultProps: { photos: [], layout: "grid", shape: "4 / 3", colsDesktop: 3, colsTablet: 3, colsMobile: 2, gap: 12, limit: 0, captions: false, opens: true, zoom: true, style: {} },
    fields: [
      { key: "photos", label: "Photos", kind: "photos" },
      { key: "layout", label: "Layout", kind: "select", options: ["grid", "masonry"], labels: ["Even grid", "Own shapes"] },
      { key: "shape", label: "Photo shape", kind: "select", options: ["1 / 1", "4 / 3", "3 / 2", "3 / 4", "16 / 9"], labels: ["Square", "4:3", "3:2", "Portrait 3:4", "Wide 16:9"] },
      { key: "colsDesktop", label: "Columns on desktop", kind: "number", min: 1, max: 8, step: 1 },
      { key: "colsTablet", label: "Columns on tablet", kind: "number", min: 1, max: 6, step: 1 },
      { key: "colsMobile", label: "Columns on mobile", kind: "number", min: 1, max: 4, step: 1 },
      { ...gap, max: 80, step: 2 },
      { key: "opens", label: "Open full screen", kind: "toggle", hint: "Swipe, arrows or keyboard to see the rest" },
      { key: "limit", label: "Photos on the page", kind: "number", min: 0, max: 200, step: 1, unit: "0 = all" },
      { key: "captions", label: "Captions under the photos", kind: "toggle", hint: "Full screen always shows them" },
      { key: "zoom", label: "Grow a little on hover", kind: "toggle" },
      { key: "filter", label: "Let visitors filter", kind: "toggle", hint: "Give each photo a category: click it in the list above" },
      ...filterFields,
    ],
    style: ["box"],
  },
  openingHours: {
    type: "openingHours",
    label: "Opening hours",
    category: "Business",
    hint: "The week's hours, with “Open now” that follows the business's clock",
    container: false,
    defaultSpan: 6,
    defaultProps: {
      week: [...Array.from({ length: 5 }, () => [{ from: "09:00", to: "17:00" }]), [{ from: "10:00", to: "14:00" }], []],
      special: [],
      timeZone: "Europe/Belgrade",
      show: "both",
      group: true,
      clock: "24",
      words: {},
      style: {},
    },
    fields: [
      { key: "week", label: "Hours", kind: "week" },
      { key: "special", label: "Holidays and changes", kind: "specialDays" },
      { key: "timeZone", label: "Time zone", kind: "timeZone" },
      { key: "show", label: "Show", kind: "select", options: ["both", "status", "table"], labels: ["Both", "Status", "Hours"] },
      { key: "group", label: "Join days with the same hours", kind: "toggle", hint: "Monday – Friday on one line" },
      { key: "clock", label: "Clock", kind: "select", options: ["24", "12"], labels: ["17:00", "5 PM"] },
      { key: "words", label: "Words", kind: "words" },
    ],
    style: ["text", "box"],
  },
  mapEmbed: {
    type: "mapEmbed",
    label: "Map",
    category: "Business",
    hint: "Google map for an address, no key needed",
    container: false,
    defaultSpan: 6,
    defaultProps: { address: "", zoom: 15, view: "map", load: "auto", code: "", height: 360, words: {}, style: {} },
    fields: [
      { key: "address", label: "Address", kind: "textarea", placeholder: "Business name, street, city", hint: "With the business's name, Google shows its own card on the map." },
      { key: "zoom", label: "Zoom", kind: "number", min: 3, max: 20, step: 1 },
      { key: "view", label: "Look", kind: "select", options: ["map", "satellite"], labels: ["Map", "Satellite"] },
      { key: "load", label: "Load the map", kind: "select", options: ["auto", "click"], labels: ["By itself", "After a click"] },
      { key: "height", label: "Height", kind: "number", min: 120, max: 1200, step: 10, unit: "px" },
      { key: "code", label: "Or Google's own code", kind: "textarea", placeholder: '<iframe src="https://www.google.com/maps/embed?…', hint: "On Google Maps: Share › Embed a map › Copy HTML. Used instead of the address for the map." },
      { key: "words", label: "Words", kind: "words" },
    ],
    style: ["box"],
  },
  contactForm: {
    type: "contactForm",
    label: "Contact form",
    category: "Business",
    hint: "Visitors write to the business; messages are saved and emailed",
    container: false,
    defaultSpan: 6,
    defaultProps: { to: "", fields: START_FIELDS, submitLabel: "", successText: "", note: "", noteHref: "", columns: "two", words: {}, style: {} },
    fields: [
      { key: "to", label: "Send messages to", kind: "text", placeholder: "info@example.com", hint: "Visitors never see this address. Put a comma between several." },
      { key: "setup", label: "Database", kind: "contactSetup" },
      { key: "fields", label: "Fields", kind: "contactFields" },
      { key: "submitLabel", label: "Button", kind: "text", placeholder: "In the site's language" },
      { key: "successText", label: "After sending", kind: "text", placeholder: "In the site's language" },
      { key: "columns", label: "Short fields", kind: "select", options: ["two", "one"], labels: ["Side by side", "One per line"] },
      { key: "note", label: "Small text below", kind: "textarea", placeholder: "We only use your details to answer you." },
      { key: "noteHref", label: "Privacy policy", kind: "url" },
      { key: "words", label: "Words", kind: "words" },
    ],
    style: ["text", "box"],
  },
  booking: {
    type: "booking",
    label: "Booking",
    category: "Business",
    hint: "Visitors pick a time through Calendly, Google Calendar or a similar service",
    container: false,
    defaultSpan: 8,
    defaultProps: { link: "", show: "page", label: "", variant: "primary", fullWidth: false, siteColors: true, load: "auto", openLink: true, height: 680, words: {}, style: {} },
    fields: [
      { key: "link", label: "Booking link", kind: "textarea", placeholder: "https://calendly.com/your-name/30min", hint: "From Calendly, Cal.com, Google Calendar, SimplyBook.me, Setmore, Acuity, Square and others. The link or their code for websites." },
      { key: "show", label: "Opens", kind: "select", options: ["page", "popup", "tab"], labels: ["On page", "Pop-up", "New tab"], hint: "Fresha, Booksy, Treatwell and Google's short links always open in a new tab." },
      { key: "label", label: "Button", kind: "text", placeholder: "In the site's language" },
      { key: "variant", label: "Style", kind: "select", options: ["primary", "secondary", "text"], labels: ["Filled", "Outline", "Text link"] },
      { key: "fullWidth", label: "Fill the column", kind: "toggle" },
      { key: "siteColors", label: "The site's colours", kind: "toggle", hint: "Calendly only uses them on its paid plans." },
      { key: "load", label: "Loads", kind: "select", options: ["auto", "click"], labels: ["By itself", "After a click"] },
      { key: "openLink", label: "Link under the calendar", kind: "toggle", hint: "Opens the booking page on its own, if a visitor's browser blocks the calendar" },
      { key: "height", label: "Height", kind: "number", min: 320, max: 1400, step: 10, unit: "px" },
      { key: "words", label: "Words", kind: "words" },
    ],
    style: ["text", "box"],
  },
  contactButton: {
    type: "contactButton",
    label: "Contact button",
    category: "Business",
    hint: "WhatsApp, Viber, call or email; can float in the corner",
    container: false,
    defaultSpan: 3,
    defaultProps: { channel: "whatsapp", phone: "", message: "", email: "", subject: "", label: "", position: "inline", iconOnly: true, variant: "primary", colors: "theme", icon: true, fullWidth: false, style: {} },
    fields: [
      { key: "channel", label: "Opens", kind: "select", options: ["whatsapp", "viber", "call", "email"], labels: ["WhatsApp", "Viber", "Call", "Email"] },
      { key: "phone", label: "Phone number", kind: "text", placeholder: "+381 64 123 4567", hint: "With the country code, so it works from every phone." },
      { key: "message", label: "First message", kind: "textarea", placeholder: "Filled in for the visitor; they can change it" },
      { key: "email", label: "Email address", kind: "text", placeholder: "info@example.com" },
      { key: "subject", label: "Subject", kind: "text", placeholder: "Optional" },
      { key: "label", label: "Label", kind: "text", placeholder: "In the site's language" },
      { key: "position", label: "Place", kind: "select", options: ["inline", "left", "right"], labels: ["Here", "Left corner", "Right corner"] },
      { key: "iconOnly", label: "Only the icon", kind: "toggle", hint: "A round button in the corner" },
      { key: "variant", label: "Style", kind: "select", options: ["primary", "secondary", "text"], labels: ["Filled", "Outline", "Text link"] },
      { key: "colors", label: "Colours", kind: "select", options: ["theme", "app"], labels: ["The site's", "The app's"] },
      { key: "icon", label: "Icon", kind: "toggle" },
      { key: "fullWidth", label: "Fill the column", kind: "toggle" },
    ],
    style: ["text", "box"],
  },
  socialLinks: {
    type: "socialLinks",
    label: "Social links",
    category: "Business",
    hint: "Paste profile links; each gets its own icon",
    container: false,
    defaultSpan: 6,
    defaultProps: { links: [{ href: "https://www.instagram.com/", name: "" }, { href: "https://www.facebook.com/", name: "" }], look: "plain", colors: "text", size: 22, gap: 8, align: "center", names: false, style: {} },
    fields: [
      { key: "links", label: "Links", kind: "items", item: "Link", fields: [{ key: "href", label: "Link", kind: "text", placeholder: "instagram.com/yourname" }, { key: "name", label: "Name", kind: "text", placeholder: "From the link" }], blank: { href: "", name: "" }, min: 1, max: 20 },
      { key: "look", label: "Look", kind: "select", options: ["plain", "filled", "outline"], labels: ["Icons", "Filled", "Outline"] },
      { key: "colors", label: "Colours", kind: "select", options: ["text", "networks"], labels: ["Text", "Own colours"] },
      { key: "names", label: "Show the names", kind: "toggle" },
      { key: "size", label: "Icon size", kind: "number", min: 12, max: 64, step: 2, unit: "px" },
      { ...gap, max: 80, step: 2 },
      textAlign,
    ],
    style: ["text", "box"],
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
      look: "cards",
      firstBig: false,
      dateField: "",
      tagField: "",
      sortField: "",
      sortDesc: true,
      filterField: "",
      skipCurrent: false,
      showDrafts: false,
      itemPage: "",
      style: {},
    },
    fields: [
      { key: "collectionId", label: "Collection", kind: "collection" },
      { key: "titleField", label: "Title field", kind: "collectionField", fieldTypes: ["text", "textarea", "number", "date", "url"] },
      { key: "textField", label: "Text field", kind: "collectionField", fieldTypes: ["text", "textarea", "number", "date", "url"] },
      { key: "imageField", label: "Image field", kind: "collectionField", fieldTypes: ["image"] },
      { key: "tagField", label: "Small label field", kind: "collectionField", fieldTypes: ["text", "number"] },
      { key: "dateField", label: "Date field", kind: "collectionField", fieldTypes: ["date"] },
      { key: "look", label: "Look", kind: "select", options: ["cards", "plain", "rows"], labels: ["Cards", "Large pictures", "Picture beside text"] },
      { key: "firstBig", label: "Show the first one large", kind: "toggle" },
      { key: "sortField", label: "Sort by", kind: "collectionField", fieldTypes: ["date", "text", "number"], none: "Order in the CMS" },
      { key: "sortDesc", label: "Newest or largest first", kind: "toggle" },
      { key: "filterField", label: "Visitors can filter by", kind: "collectionField", fieldTypes: ["text", "number"], none: "No filter", hint: "Buttons above the list, one per category. An item can be in several: write them with a comma between." },
      ...filterFields,
      { key: "colsDesktop", label: "Columns on desktop", kind: "number", min: 1, max: 6, step: 1 },
      { key: "colsTablet", label: "Columns on tablet", kind: "number", min: 1, max: 4, step: 1 },
      { key: "colsMobile", label: "Columns on mobile", kind: "number", min: 1, max: 2, step: 1 },
      { key: "limit", label: "Max items", kind: "number", min: 1, max: 500, step: 1 },
      { key: "skipCurrent", label: "Leave out the open item", kind: "toggle", hint: "For “More posts” on an item's own page" },
      { key: "showDrafts", label: "Show drafts in the editor", kind: "toggle", hint: "Visitors only see published items" },
    ],
    style: ["text", "box"],
  },
  article: {
    type: "article",
    label: "Article",
    category: "Data",
    hint: "The text of the page's post, with its headings and pictures",
    container: false,
    defaultSpan: 12,
    defaultProps: { width: 720, size: "md", style: {} },
    fields: [
      { key: "width", label: "Text width", kind: "number", min: 320, max: 1200, step: 20, unit: "px" },
      { key: "size", label: "Text size", kind: "select", options: ["sm", "md", "lg"], labels: ["Small", "Medium", "Large"] },
    ],
    style: ["box"],
  },
  postInfo: {
    type: "postInfo",
    label: "Post details",
    category: "Data",
    hint: "Date, author, category and reading time in one line",
    container: false,
    defaultSpan: 12,
    defaultProps: { size: "sm", align: "start", style: {} },
    fields: [{ key: "size", label: "Size", kind: "select", options: ["sm", "md", "lg"], labels: ["Small", "Medium", "Large"] }, textAlign],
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
    // A new countdown has to start in the future, so its date can't be a fixed default.
    props: { ...structuredClone(def.defaultProps), ...(type === "countdown" ? { until: startDate() } : {}) },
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
    hint: "Photos that open full screen",
    build: () =>
      section({ rows: 6 }, [at("photoGallery", {}, 1, 1, 18, 6)]),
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
