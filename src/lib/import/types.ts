/**
 * What the importer reads from a live page (in a headless browser) before it becomes blocks.
 * Positions are in CSS pixels from the top left of the whole page, at the import viewport width.
 */

export type SnapStyle = {
  color?: string;
  bg?: string;
  /** First family in the element's font-family list. */
  font?: string;
  /** True when the family list ends in a serif generic or names a serif face. */
  serif?: boolean;
  size?: number;
  weight?: number;
  align?: "start" | "center" | "end";
  italic?: boolean;
  upper?: boolean;
  lineHeight?: number;
  letterSpacing?: number;
  radius?: number;
  borderWidth?: number;
  borderColor?: string;
  padding?: number;
  shadow?: boolean;
};

export type SnapRect = { x: number; y: number; w: number; h: number };

export type SnapItem = SnapRect & {
  kind: "heading" | "text" | "button" | "image" | "divider" | "video" | "embed" | "card" | "stack";
  /** Card, or a stack of texts set close together: what is inside, top to bottom. */
  children?: SnapItem[];
  /** Heading and text: the words, with **bold**, _italic_ and [links](/page) marked as the builder's text blocks expect. */
  text?: string;
  level?: number;
  /** Button: its label. */
  label?: string;
  href?: string;
  newTab?: boolean;
  /** Image or video file (absolute URL, or a data: URL for inline SVG). Embed: the frame's address. */
  src?: string;
  poster?: string;
  alt?: string;
  /** Image: cropped to fill its box (object-fit: cover), rather than shown whole. */
  cover?: boolean;
  /** The item sits in a link to the home page (a logo, usually). */
  homeLink?: boolean;
  style: SnapStyle;
};

export type SnapSection = SnapRect & {
  tag: string;
  bg?: string;
  /** Background picture of the band (absolute URL). */
  bgImage?: string;
  /** How much a dark layer over the background picture darkens it, 0–90 (%). */
  bgDim?: number;
  /** Fixed or sticky to the top of the window. */
  pinned?: boolean;
  items: SnapItem[];
};

export type PageSnap = {
  /** The page's address after redirects. */
  url: string;
  title: string;
  description: string;
  lang: string;
  /** Viewport width the page was laid out at. */
  width: number;
  pageBg?: string;
  textColor?: string;
  favicon?: string;
  sections: SnapSection[];
  /** Same-site links found on the page (absolute, no #hash). */
  links: string[];
  /** Forms on the page (their fields aren't imported). */
  forms: number;
};
