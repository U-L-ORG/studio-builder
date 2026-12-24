import { z } from "zod";
import type { ChatApp } from "@/site/ChatBubble";
import { BRAND_ICONS } from "./brand-icons";
import { APP_COLORS, phoneHref, type PhoneProblem } from "./business";
import { siteWords } from "./words";

/**
 * The chat bubble: a round button in a corner of every page that opens WhatsApp, Viber, or a choice of the two.
 * Kept in project.chat (project JSON, no migration). The bubble is src/site/ChatBubble.tsx, drawn on the canvas and
 * in Preview, and copied into the export's layout. A bubble on one page only is a Contact button block with a corner as its place.
 */
export const ChatSchema = z.object({
  enabled: z.boolean().default(false),
  apps: z.enum(["whatsapp", "viber", "both"]).default("whatsapp"),
  phone: z.string().default(""),
  /** Viber's own number when both apps are on; "" = the same one. */
  viberPhone: z.string().default(""),
  /** Typed for the visitor in WhatsApp. Viber's links can't carry a text to a phone number. */
  message: z.string().default(""),
  /** Words beside the icon; "" = only the icon. */
  label: z.string().default(""),
  side: z.enum(["right", "left"]).default("right"),
  /** The app's own colour or the site's accent. With both apps the bubble always has the accent. */
  colors: z.enum(["app", "accent"]).default("app"),
});
export type Chat = z.infer<typeof ChatSchema>;

export const DEFAULT_CHAT: Chat = ChatSchema.parse({});

type App = "whatsapp" | "viber";
export const APP_NAMES: Record<App, string> = { whatsapp: "WhatsApp", viber: "Viber" };
const appsOf = (c: Chat): App[] => (c.apps === "both" ? ["whatsapp", "viber"] : [c.apps]);
const phoneOf = (c: Chat, app: App) => (c.apps === "both" && app === "viber" && c.viberPhone.trim() ? c.viberPhone : c.phone);
const hrefOf = (c: Chat, app: App) => phoneHref(app, phoneOf(c, app), c.message);

/** Numbers that can't open a chat, one entry per number typed. */
export function chatProblems(c: Chat): { field: "phone" | "viberPhone"; problem: PhoneProblem }[] {
  return appsOf(c).flatMap((app, i) => {
    const to = hrefOf(c, app);
    const own = phoneOf(c, app) !== c.phone;
    return "problem" in to && (i === 0 || own) ? [{ field: own ? ("viberPhone" as const) : ("phone" as const), problem: to.problem }] : [];
  });
}

/** Whether visitors get the bubble at all: it is on, and at least one app has a number that works. */
export const hasChat = (c: Chat) => c.enabled && appsOf(c).some((app) => "href" in hrefOf(c, app));

/** What the bubble needs. `all` also gives the apps without a working number, for the canvas. */
export function chatSettings(c: Chat, language: string, all = false) {
  const apps = appsOf(c).flatMap((app): ChatApp[] => {
    const to = hrefOf(c, app);
    if (!("href" in to) && !all) return [];
    return [{ name: APP_NAMES[app], href: "href" in to ? to.href : "#", icon: BRAND_ICONS[app], color: APP_COLORS[app], ...(app === "whatsapp" ? { newTab: true } : {}) }];
  });
  const label = c.label.trim();
  return { apps, side: c.side, name: siteWords(language).chat, ...(label ? { label } : {}), ...(c.colors === "accent" ? { accent: true } : {}) };
}

export const CHAT_CSS = `.site-chat {
  position: fixed;
  z-index: 900;
  right: 20px;
  bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
  max-width: calc(100% - 40px);
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  line-height: 1.3;
}
.site-chat[data-side="left"] {
  right: auto;
  left: 20px;
  align-items: flex-start;
}
.site-chat :is(a, button) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  box-sizing: border-box;
  min-height: 56px;
  min-width: 56px;
  margin: 0;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: var(--chat-color, var(--site-accent));
  color: var(--chat-on, var(--site-onAccent));
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.22);
  font: inherit;
  font-weight: 600;
  text-align: left;
  text-decoration: none;
  overflow-wrap: anywhere;
  cursor: pointer;
}
.site-chat :is(a, button):has(> span) {
  padding: 8px 22px 8px 16px;
}
.site-chat ul {
  display: flex;
  flex-direction: column;
  align-items: inherit;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.site-chat ul a {
  min-height: 48px;
}
.site-chat :is(a, button):focus-visible {
  outline: 3px solid var(--site-text);
  outline-offset: 2px;
  box-shadow: 0 0 0 2px var(--site-background);
}
.site-chat svg {
  flex: none;
  width: 28px;
  height: 28px;
  fill: currentColor;
}
.site-chat ul svg {
  width: 22px;
  height: 22px;
}
@media (hover: hover) {
  .site-chat :is(a, button):hover {
    filter: brightness(1.08);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .site-chat ul {
    animation: site-chat-in 160ms ease-out;
  }
}
@keyframes site-chat-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
@media print {
  .site-chat {
    display: none;
  }
}`;
