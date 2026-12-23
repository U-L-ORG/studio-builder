import type { CSSProperties } from "react";
import type { MapWords } from "@/site/MapEmbed";
import type { HoursWords } from "@/site/OpeningHours";
import type { SocialLink } from "@/site/SocialLinks";
import { toMinutes, type Hours, type Range, type SpecialDay } from "@/site/hours";
import { BRAND_ICONS } from "./brand-icons";
import { embedSrc } from "./embed";
import { contactWordFields } from "./contact-form";
import type { Block } from "./schema";
import { buttonStyle, num, str } from "./styles";
import type { SiteTheme } from "./theme";

/**
 * Business blocks: opening hours, map, contact button and social links. The components in src/site draw them in the
 * editor and the export; this file turns a block's props into what those components need.
 * Visitors' words follow the site's language, and each can be changed in props.words.
 */

const byLanguage = <T>(all: { en: T; sr: T; "sr-Cyrl": T }, language: string): T => (language === "sr" || language === "sr-Cyrl" ? all[language] : all.en);

/** The language for writing dates. "sr" alone would give Cyrillic. */
export const dateLanguage = (language: string) => (language === "sr" ? "sr-Latn" : language || "en");

export function ownWords(b: Block): Record<string, string> {
  const w = b.props.words;
  if (!w || typeof w !== "object") return {};
  return Object.fromEntries(Object.entries(w).filter((e): e is [string, string] => typeof e[1] === "string" && !!e[1].trim()));
}

// ---------- Opening hours ----------

const HOURS_WORDS: { en: HoursWords; sr: HoursWords; "sr-Cyrl": HoursWords } = {
  en: {
    open: "Open now",
    closed: "Closed now",
    closes: "Closes at {time}",
    opens: "Opens at {time}",
    opensLater: "Opens {day} at {time}",
    closedDay: "Closed",
    allDay: "Open 24 hours",
    special: "Holidays and changes",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  },
  sr: {
    open: "Otvoreno",
    closed: "Zatvoreno",
    closes: "Zatvara se u {time}",
    opens: "Otvara se u {time}",
    opensLater: "Otvara se: {day}, {time}",
    closedDay: "Zatvoreno",
    allDay: "Otvoreno 24 sata",
    special: "Praznici i izmene",
    days: ["ponedeljak", "utorak", "sreda", "četvrtak", "petak", "subota", "nedelja"],
  },
  "sr-Cyrl": {
    open: "Отворено",
    closed: "Затворено",
    closes: "Затвара се у {time}",
    opens: "Отвара се у {time}",
    opensLater: "Отвара се: {day}, {time}",
    closedDay: "Затворено",
    allDay: "Отворено 24 сата",
    special: "Празници и измене",
    days: ["понедељак", "уторак", "среда", "четвртак", "петак", "субота", "недеља"],
  },
};

export const DAY_NAMES = HOURS_WORDS.en.days;
export const DEFAULT_TIME_ZONE = "Europe/Belgrade";

/** The words someone can change on this block: key, what it is, and what the site shows without a change. */
export type WordField = { key: string; label: string; standard: string };

export function wordFields(b: Block, language: string): WordField[] {
  if (b.type === "openingHours") {
    const w = byLanguage(HOURS_WORDS, language);
    const labels: [Exclude<keyof HoursWords, "days">, string][] = [
      ["open", "Open"],
      ["closed", "Closed"],
      ["closes", "When it closes"],
      ["opens", "When it opens, today"],
      ["opensLater", "When it opens, later"],
      ["closedDay", "Closed all day"],
      ["allDay", "Open all day"],
      ["special", "Holidays title"],
    ];
    return [...labels.map(([key, label]) => ({ key, label, standard: w[key] })), ...w.days.map((d, i) => ({ key: `day${i}`, label: DAY_NAMES[i], standard: d }))];
  }
  if (b.type === "contactForm") return contactWordFields(language);
  if (b.type === "mapEmbed") {
    const w = byLanguage(MAP_WORDS, language);
    return [
      { key: "note", label: "Before it loads", standard: w.note },
      { key: "show", label: "Button", standard: w.show },
      { key: "open", label: "Link", standard: w.open },
    ];
  }
  return [];
}

export function hoursWords(b: Block, language: string): HoursWords {
  const base = byLanguage(HOURS_WORDS, language);
  const own = ownWords(b);
  const pick = (k: Exclude<keyof HoursWords, "days">) => own[k] ?? base[k];
  return {
    open: pick("open"),
    closed: pick("closed"),
    closes: pick("closes"),
    opens: pick("opens"),
    opensLater: pick("opensLater"),
    closedDay: pick("closedDay"),
    allDay: pick("allDay"),
    special: pick("special"),
    days: base.days.map((d, i) => own[`day${i}`] ?? d),
  };
}

const ranges = (v: unknown): Range[] =>
  (Array.isArray(v) ? v : [])
    .filter((r): r is Range => !!r && typeof r === "object" && typeof r.from === "string" && typeof r.to === "string" && toMinutes(r.from) !== null && toMinutes(r.to) !== null)
    .map(({ from, to }) => ({ from, to }));

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

export function validTimeZone(v: unknown): v is string {
  if (typeof v !== "string" || !v) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: v });
    return true;
  } catch {
    return false;
  }
}

export function hoursOf(b: Block): Hours {
  const week = Array.isArray(b.props.week) ? b.props.week : [];
  const special = Array.isArray(b.props.special) ? b.props.special : [];
  return {
    timeZone: validTimeZone(b.props.timeZone) ? b.props.timeZone : DEFAULT_TIME_ZONE,
    week: DAY_NAMES.map((_, i) => ranges(week[i])),
    special: special
      .filter((s): s is Record<string, unknown> => !!s && typeof s === "object" && isDate((s as Record<string, unknown>).date))
      .map((s): SpecialDay => ({ date: s.date as string, ...(isDate(s.until) && s.until > (s.date as string) ? { until: s.until } : {}), label: str(s.label), ...(s.yearly ? { yearly: true } : {}), ranges: ranges(s.ranges) })),
  };
}

/** Lines of the table: one per day, or one for days next to each other with the same hours. */
export function weekRows(week: Range[][], group: boolean): number[][] {
  const same = (a: number, b: number) => JSON.stringify(week[a]) === JSON.stringify(week[b]);
  const out: number[][] = [];
  for (let d = 0; d < 7; d++) {
    const last = out[out.length - 1];
    if (group && last && same(last[0], d)) last.push(d);
    else out.push([d]);
  }
  return out;
}

export function hoursSettings(b: Block, language: string) {
  const hours = hoursOf(b);
  const show = str(b.props.show, "both");
  return {
    hours,
    words: hoursWords(b, language),
    rows: show === "status" ? [] : weekRows(hours.week, b.props.group !== false),
    status: show !== "table",
    clock: b.props.clock === "12" ? ("12" as const) : ("24" as const),
    language: dateLanguage(language),
    ahead: show === "status" ? 0 : 30,
  };
}

// ---------- Map ----------

const MAP_WORDS: { en: MapWords; sr: MapWords; "sr-Cyrl": MapWords } = {
  en: { note: "This map comes from Google, which may use cookies.", show: "Show the map", open: "Open in Google Maps" },
  sr: { note: "Mapu prikazuje Google, koji može da koristi kolačiće.", show: "Prikaži mapu", open: "Otvori u Google mapama" },
  "sr-Cyrl": { note: "Мапу приказује Google, који може да користи колачиће.", show: "Прикажи мапу", open: "Отвори у Google мапама" },
};

/** Google's map for an address, or the one from its own "Embed a map" code. Neither needs a key. */
export function mapSrc(b: Block, language: string): string | null {
  const own = str(b.props.code).trim();
  if (own) {
    const src = embedSrc(own);
    return src && /^https:\/\/(www\.|maps\.)?google\.[a-z.]+\/maps/i.test(src) ? src : null;
  }
  const address = str(b.props.address).trim();
  if (!address) return null;
  const q = new URLSearchParams({ q: address, z: String(Math.max(3, Math.min(20, Math.round(num(b.props.zoom, 15))))), hl: dateLanguage(language), ...(b.props.view === "satellite" ? { t: "k" } : {}), output: "embed" });
  return `https://www.google.com/maps?${q}`;
}

/** Where the map waits for the visitor: the cookie banner's choice, a press, or nowhere. */
export const mapWait = (b: Block, consentOn: boolean): "no" | "consent" | "click" => (b.props.load === "click" ? "click" : consentOn ? "consent" : "no");

export function mapSettings(b: Block, language: string, consent: { enabled: boolean; version: number }) {
  const address = str(b.props.address).trim();
  const own = ownWords(b);
  const w = byLanguage(MAP_WORDS, language);
  return {
    title: address || "Google Maps",
    link: address ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: address })}` : "",
    address,
    words: { note: own.note ?? w.note, show: own.show ?? w.show, open: own.open ?? w.open },
    wait: mapWait(b, consent.enabled),
    version: consent.version,
  };
}

/** A map somewhere on these pages waits for the cookie banner, so the banner has to offer that choice. */
export const asksForMaps = (roots: Block[], language: string): boolean =>
  roots.some((r) => {
    const seen = (b: Block): boolean => !b.hidden && ((b.type === "mapEmbed" && b.props.load !== "click" && !!mapSrc(b, language)) || b.children.some(seen));
    return seen(r);
  });

// ---------- Contact button ----------

export type Channel = "whatsapp" | "viber" | "call" | "email";
const LINE_ICONS = {
  call: "M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.36 11.36 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z",
  email: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2zm8 7L4 6v2l8 5 8-5V6l-8 5z",
  globe: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm6.9 6h-2.95a15.6 15.6 0 0 0-1.38-3.56A8 8 0 0 1 18.9 8zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14a8.2 8.2 0 0 1 0-4h3.38a16.5 16.5 0 0 0 0 4H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56A8 8 0 0 1 5.08 16zm2.95-8H5.08a8 8 0 0 1 4.33-3.56A15.6 15.6 0 0 0 8.03 8zM12 19.96A14 14 0 0 1 10.09 16h3.82A14 14 0 0 1 12 19.96zM14.34 14H9.66a14.7 14.7 0 0 1 0-4h4.68a14.6 14.6 0 0 1 0 4zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95a8 8 0 0 1-4.33 3.56zM16.36 14a16.5 16.5 0 0 0 0-4h3.38a8.2 8.2 0 0 1 0 4h-3.38z",
};
const CONTACT_LABELS: { en: Record<Channel, string>; sr: Record<Channel, string>; "sr-Cyrl": Record<Channel, string> } = {
  en: { whatsapp: "Chat on WhatsApp", viber: "Chat on Viber", call: "Call us", email: "Email us" },
  sr: { whatsapp: "Pišite nam na WhatsApp", viber: "Pišite nam na Viber", call: "Pozovite nas", email: "Pišite nam" },
  "sr-Cyrl": { whatsapp: "Пишите нам на WhatsApp", viber: "Пишите нам на Viber", call: "Позовите нас", email: "Пишите нам" },
};

/** "+381 (0)64 123-4567" → "+381641234567". Null when there are too few digits. */
export function cleanPhone(raw: string): string | null {
  const s = raw.replace(/\(0\)/g, "").trim();
  const digits = s.replace(/\D/g, "");
  if (digits.length < 3 || digits.length > 15 + 2) return null;
  return s.startsWith("+") ? `+${digits}` : digits.startsWith("00") ? `+${digits.slice(2)}` : digits;
}

export const channelOf = (b: Block): Channel => (["viber", "call", "email"].includes(str(b.props.channel)) ? (b.props.channel as Channel) : "whatsapp");

export type PhoneProblem = "empty" | "number" | "country";

/** The link that calls or chats with a number, or what stops it. WhatsApp and Viber only find numbers written with their country code. */
export function phoneHref(channel: Exclude<Channel, "email">, raw: string, message = ""): { href: string } | { problem: PhoneProblem } {
  if (!raw.trim()) return { problem: "empty" };
  const phone = cleanPhone(raw);
  if (!phone) return { problem: "number" };
  if (channel === "call") return { href: `tel:${phone}` };
  if (!phone.startsWith("+")) return { problem: "country" };
  if (channel === "viber") return { href: `viber://chat?number=${encodeURIComponent(phone)}` };
  const text = message.trim();
  return { href: `https://wa.me/${phone.slice(1)}${text ? `?text=${encodeURIComponent(text)}` : ""}` };
}

/** Where the button leads, or what stops it. */
export function contactHref(b: Block): { href: string } | { problem: PhoneProblem | "email" } {
  const channel = channelOf(b);
  if (channel === "email") {
    const to = str(b.props.email).trim();
    if (!to) return { problem: "empty" };
    if (!/^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(to)) return { problem: "email" };
    const subject = str(b.props.subject).trim();
    return { href: `mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}` };
  }
  return phoneHref(channel, str(b.props.phone), str(b.props.message));
}

export const contactLabel = (channel: Channel, language: string) => byLanguage(CONTACT_LABELS, language)[channel];
export const floats = (b: Block) => b.type === "contactButton" && (b.props.position === "right" || b.props.position === "left");

export function contactSettings(b: Block, language: string) {
  const channel = channelOf(b);
  const to = contactHref(b);
  const float = floats(b) ? (b.props.position as "right" | "left") : undefined;
  return {
    href: "href" in to ? to.href : "#",
    label: str(b.props.label).trim() || contactLabel(channel, language),
    icon: b.props.icon === false && !(float && b.props.iconOnly !== false) ? "" : channel === "whatsapp" || channel === "viber" ? BRAND_ICONS[channel] : LINE_ICONS[channel],
    iconOnly: !!float && b.props.iconOnly !== false,
    newTab: channel === "whatsapp",
    ...(float ? { float } : {}),
  };
}

/** Backgrounds in the apps' own colours, dark enough for white words on them. */
export const APP_COLORS: Partial<Record<Channel, string>> = { whatsapp: "#0e7a6d", viber: "#665cac" };

/** The button's look: a Button block's, or the app's colour. A floating one sits outside every section, so it only uses the site's own colours. */
export function contactStyle(b: Block, theme: SiteTheme): CSSProperties {
  const app = b.props.colors === "app" ? APP_COLORS[channelOf(b)] : undefined;
  const own = (b.props.style ?? {}) as Record<string, unknown>;
  const paint: CSSProperties = app && !own.bg ? { background: app, border: 0, ...(own.color ? {} : { color: "white" }) } : {};
  if (!floats(b)) return { ...buttonStyle(b, theme), ...paint, gap: 10 };
  const st = buttonStyle({ ...b, props: { ...b.props, variant: "primary", fullWidth: false } }, theme);
  return { "--btn-bg": "var(--site-accent)", "--btn-fg": "var(--site-onAccent)", ...st, borderRadius: typeof own.radius === "number" ? own.radius : 999, minHeight: 56, ...paint, gap: 10 } as CSSProperties;
}

// ---------- Social links ----------

type Network = { name: string; icon: string; color: string; hosts: string[] };
const net = (key: keyof typeof BRAND_ICONS, name: string, color: string, ...hosts: string[]): Network => ({ name, icon: BRAND_ICONS[key], color, hosts });
/** The networks' own colours; the black ones follow the text, so they show on dark sections too. */
const NETWORKS: Network[] = [
  net("instagram", "Instagram", "#e4405f", "instagram.com", "instagr.am"),
  net("facebook", "Facebook", "#0866ff", "facebook.com", "fb.com", "fb.me"),
  net("tiktok", "TikTok", "var(--fg)", "tiktok.com"),
  net("youtube", "YouTube", "#ff0000", "youtube.com", "youtu.be"),
  net("linkedin", "LinkedIn", "#0a66c2", "linkedin.com", "lnkd.in"),
  net("x", "X", "var(--fg)", "x.com", "twitter.com"),
  net("threads", "Threads", "var(--fg)", "threads.net", "threads.com"),
  net("whatsapp", "WhatsApp", "#25d366", "wa.me", "whatsapp.com"),
  net("viber", "Viber", "#7360f2", "viber.com", "vb.me"),
  net("telegram", "Telegram", "#26a5e4", "t.me", "telegram.me"),
  net("pinterest", "Pinterest", "#bd081c", "pinterest.com", "pin.it"),
  net("tripadvisor", "Tripadvisor", "#34e0a1", "tripadvisor.com", "tripadvisor.rs", "tripadvisor.co.uk"),
  net("google", "Google", "#4285f4", "google.com", "google.rs", "goo.gl", "g.page", "g.co"),
  net("airbnb", "Airbnb", "#ff5a5f", "airbnb.com"),
  net("behance", "Behance", "#1769ff", "behance.net"),
  net("dribbble", "Dribbble", "#ea4c89", "dribbble.com"),
  net("github", "GitHub", "var(--fg)", "github.com"),
  net("spotify", "Spotify", "#1db954", "spotify.com"),
];

/** The full web address for what was typed ("instagram.com/cafe" is fine); null for anything else. */
export function socialUrl(raw: string): URL | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s.replace(/^\/+/, "")}`);
    return /^https?:$/.test(u.protocol) && u.hostname.includes(".") ? u : null;
  } catch {
    return null;
  }
}

export const networkOf = (u: URL): Network | undefined => NETWORKS.find((n) => n.hosts.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`)));

/** The links as typed, with the network each one belongs to. `profile`: leads further than the network's home page. */
export function socialItems(b: Block): { raw: string; url: URL | null; network?: Network; profile: boolean; name: string }[] {
  const list = Array.isArray(b.props.links) ? b.props.links : [];
  return list
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .map((x) => {
      const raw = str(x.href);
      const url = socialUrl(raw);
      const network = url ? networkOf(url) : undefined;
      return { raw, url, network, profile: !!url && (!network || url.pathname.length > 1 || !!url.search), name: str(x.name).trim() || network?.name || url?.hostname.replace(/^www\./, "") || "" };
    });
}

export function socialSettings(b: Block): { links: SocialLink[]; look: "plain" | "filled" | "outline"; names: boolean } {
  const own = b.props.colors === "networks";
  return {
    links: socialItems(b).flatMap((x) => (x.url ? [{ name: x.name, href: x.url.href, icon: x.network?.icon ?? LINE_ICONS.globe, ...(own && x.network ? { color: x.network.color } : {}) }] : [])),
    look: b.props.look === "filled" || b.props.look === "outline" ? b.props.look : "plain",
    names: !!b.props.names,
  };
}

export function socialVars(b: Block): CSSProperties {
  const align = str(b.props.align, "center");
  return {
    "--so-size": `${Math.max(12, Math.min(64, num(b.props.size, 22)))}px`,
    "--so-gap": `${Math.max(0, num(b.props.gap, 8))}px`,
    "--so-align": align === "start" ? "flex-start" : align === "end" ? "flex-end" : "center",
  } as CSSProperties;
}

// ---------- Looks ----------

export const HOURS_CSS = `[data-hours] {
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  line-height: 1.5;
  color: var(--fg);
}
[data-hours] p,
[data-hours] dl,
[data-hours] dd {
  margin: 0;
}
.oh-status {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0 10px;
}
.oh-status > strong::before {
  content: "";
  display: inline-block;
  width: 0.6em;
  height: 0.6em;
  margin-right: 0.5em;
  border: 2px solid currentColor;
  border-radius: 999px;
  box-sizing: border-box;
}
.oh-status[data-open="true"] > strong::before {
  background: currentColor;
}
.oh-status > span {
  color: var(--fg2);
}
.oh-status + .oh-table,
.oh-special {
  margin-top: 14px;
}
.oh-special > p {
  padding-bottom: 2px;
  font-weight: 600;
}
.oh-table > div {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 24px;
  padding: 7px 0;
  border-bottom: 1px solid color-mix(in srgb, var(--fg) 14%, transparent);
}
.oh-table > div:last-child {
  border-bottom: 0;
}
.oh-table dt::first-letter {
  text-transform: uppercase;
}
.oh-table dd {
  margin-left: auto;
  color: var(--fg2);
  font-variant-numeric: tabular-nums;
}
.oh-table > div[data-today] {
  font-weight: 700;
}
.oh-table > div[data-today] dd {
  color: var(--fg);
}`;

export const MAP_CSS = `[data-map] {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: color-mix(in srgb, var(--site-text) 7%, var(--site-surface));
  color: var(--site-text);
}
[data-map] > iframe {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}
.mp-wait {
  box-sizing: border-box;
  height: 100%;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  gap: 10px;
  padding: 20px;
  text-align: center;
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.95);
  line-height: 1.5;
}
.mp-wait > p {
  margin: 0;
  max-width: 44ch;
  color: var(--site-muted);
}
.mp-wait > button {
  min-height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: calc(var(--site-radius) - 2px);
  background: var(--site-accent);
  color: var(--site-onAccent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.mp-wait > button:focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}
.mp-wait > a {
  color: inherit;
  padding: 6px;
}`;

export const CONTACT_CSS = `[data-contact] > svg {
  flex: none;
  width: 1.35em;
  height: 1.35em;
  fill: currentColor;
}
[data-contact][data-float] {
  position: fixed;
  z-index: 900;
  bottom: calc(20px + env(safe-area-inset-bottom, 0px));
  box-shadow: 0 6px 20px rgb(0 0 0 / 0.22);
}
[data-contact][data-float="right"] {
  right: 20px;
}
[data-contact][data-float="left"] {
  left: 20px;
}
[data-contact][data-icon-only] {
  width: 56px;
  padding: 0;
}
[data-contact][data-icon-only] > svg {
  width: 28px;
  height: 28px;
}
@media print {
  [data-contact][data-float] {
    display: none;
  }
}`;

export const SOCIAL_CSS = `[data-social] {
  display: flex;
  flex-wrap: wrap;
  justify-content: var(--so-align);
  gap: var(--so-gap);
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--site-font-body);
  font-size: var(--site-base);
}
[data-social] a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 44px;
  min-height: 44px;
  justify-content: center;
  border-radius: 999px;
  color: var(--fg);
  text-decoration: none;
}
[data-social] a:focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}
.so-icon {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  border-radius: 999px;
  color: var(--so-color, currentColor);
}
[data-social="filled"] .so-icon,
[data-social="outline"] .so-icon {
  width: max(44px, calc(var(--so-size) * 2));
  height: max(44px, calc(var(--so-size) * 2));
}
[data-social="filled"] .so-icon {
  background: color-mix(in srgb, var(--so-color, var(--fg)) 12%, transparent);
}
[data-social="outline"] .so-icon {
  border: 1.5px solid color-mix(in srgb, var(--so-color, var(--fg)) 35%, transparent);
}
.so-icon > svg {
  display: block;
  width: var(--so-size);
  height: var(--so-size);
  fill: currentColor;
}
@media (hover: hover) {
  [data-social] a:hover {
    opacity: 0.7;
  }
}
@media (prefers-reduced-motion: no-preference) {
  [data-social] a {
    transition: opacity 150ms ease;
  }
}`;
