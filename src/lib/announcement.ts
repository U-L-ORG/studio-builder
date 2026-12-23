import { z } from "zod";

/**
 * The announcement bar: one line of news above every page of the site, with an optional link, dates and a close button.
 * Kept in project.announcement (project JSON, no migration). The bar is src/site/AnnouncementBar.tsx, drawn on the
 * canvas and in Preview, and copied into the export.
 */
export const ANNOUNCEMENT_LOOKS = ["accent", "dark", "light"] as const;

export const AnnouncementSchema = z.object({
  enabled: z.boolean().default(false),
  text: z.string().default(""),
  /** Words of the link after the text; without them the whole text is the link. */
  linkLabel: z.string().default(""),
  href: z.string().default(""),
  newTab: z.boolean().default(false),
  look: z.enum(ANNOUNCEMENT_LOOKS).default("accent"),
  /** Visitors can close it; it stays closed for them until the words or the link change. */
  closable: z.boolean().default(true),
  /** First and last day it shows (YYYY-MM-DD, the visitor's own date). "" = no limit. */
  from: z.string().default(""),
  until: z.string().default(""),
});
export type Announcement = z.infer<typeof AnnouncementSchema>;

export const DEFAULT_ANNOUNCEMENT: Announcement = AnnouncementSchema.parse({});

/** Whether visitors get the bar at all; the dates are checked in their browser. */
export const hasAnnouncement = (a: Announcement) => a.enabled && !!a.text.trim();

const day = (v: string) => (/^\d{4}-\d{2}-\d{2}$/.test(v) ? v : "");
export const announcementDays = (a: Announcement) => ({ from: day(a.from), until: day(a.until) });

/** Names this message, so closing one doesn't hide the next. */
export function announcementId(a: Announcement): string {
  let h = 5381;
  for (const c of [a.text.trim(), a.linkLabel.trim(), a.href.trim()].join("\n")) h = ((h * 33) ^ c.codePointAt(0)!) >>> 0;
  return h.toString(36);
}

/** Today as YYYY-MM-DD. */
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Why the bar isn't showing on `now`, or null when it is. */
export function announcementOff(a: Announcement, now = today()): "early" | "ended" | null {
  const { from, until } = announcementDays(a);
  return until && now > until ? "ended" : from && now < from ? "early" : null;
}

/** Hides the bar before the first paint when this visitor closed it, or it isn't its day. Runs right after the bar. */
export function announcementScript(a: Announcement): string {
  const { from, until } = announcementDays(a);
  if (!a.closable && !from && !until) return "";
  return `(function(s){try{var d=new Date(),t=d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);if(${a.closable ? `localStorage.getItem("announcement")==="${announcementId(a)}"` : "false"}||t<"${from}"||t>"${until || "9999-12-31"}")s.previousElementSibling.hidden=true}catch(e){}})(document.currentScript)`;
}

export const ANNOUNCEMENT_CSS = `.site-bar {
  --bar-bg: var(--site-accent);
  --bar-fg: var(--site-onAccent);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  min-height: 44px;
  padding: 8px 20px;
  background: var(--bar-bg);
  color: var(--bar-fg);
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.9);
  line-height: 1.4;
  text-align: center;
}
.site-bar[hidden] {
  display: none;
}
.site-bar[data-look="dark"] {
  --bar-bg: var(--site-dark);
  --bar-fg: var(--site-onDark);
}
.site-bar[data-look="light"] {
  --bar-bg: var(--site-surface);
  --bar-fg: var(--site-text);
}
.site-bar[data-closable] {
  padding-inline: 52px;
}
.site-bar p {
  margin: 0;
  font-weight: 500;
  overflow-wrap: anywhere;
}
.site-bar a {
  display: inline-block;
  color: inherit;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 0.2em;
}
.site-bar button {
  position: absolute;
  top: 50%;
  right: 4px;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin: -22px 0 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.site-bar :is(a, button):focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -4px;
}
.site-bar svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
}`;
