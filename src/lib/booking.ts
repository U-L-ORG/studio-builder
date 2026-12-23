import type { CSSProperties } from "react";
import type { BookingWords } from "@/site/Booking";
import type { Wait } from "@/site/use-consent";
import type { Block, Breakpoint } from "./schema";
import { boxStyle, buttonStyle, num, str, styleOf } from "./styles";
import type { SiteTheme } from "./theme";
import { buttonElementStyle } from "./widgets";
import { siteWords } from "./words";

/**
 * The Booking block: visitors pick a time in the business's own account at a booking service (Calendly and the like).
 * The service keeps the calendar, the appointments and the reminders; the site only shows its booking page, in a frame
 * on the page, in a pop-up, or in a new tab. src/site/Booking.tsx draws it in the editor and the export.
 */

type Service = { name: string; hosts: RegExp; /** Its pages refuse to be shown inside another site. */ alone?: boolean };
/** Checked on 2026-12-23 by opening each in a frame. */
const SERVICES: Service[] = [
  { name: "Calendly", hosts: /(^|\.)calendly\.com$/ },
  { name: "Cal.com", hosts: /(^|\.)cal\.com$/ },
  // Google's short links only work on their own; the long address from Google's embed code goes in a frame.
  { name: "Google Calendar", hosts: /^calendar\.app\.google$/, alone: true },
  { name: "Google Calendar", hosts: /^calendar\.google\.com$/ },
  { name: "SimplyBook.me", hosts: /(^|\.)simplybook\.(me|it|plus)$/ },
  { name: "Setmore", hosts: /(^|\.)setmore\.com$/ },
  { name: "Acuity", hosts: /(^|\.)(acuityscheduling\.com|as\.me)$/ },
  { name: "Square", hosts: /(^|\.)(squareup\.com|square\.site)$/ },
  { name: "TidyCal", hosts: /(^|\.)tidycal\.com$/ },
  { name: "Microsoft Bookings", hosts: /^(outlook\.office(365)?\.com|book\.ms)$/ },
  { name: "Fresha", hosts: /(^|\.)fresha\.com$/, alone: true },
  { name: "Booksy", hosts: /(^|\.)booksy\.com$/, alone: true },
  { name: "Treatwell", hosts: /(^|\.)treatwell\.[a-z.]+$/, alone: true },
];

/** The address in what was pasted: a link, or the code a service gives for websites. */
function pastedAddress(raw: string): string {
  const s = raw.trim();
  if (!/[<{]/.test(s)) return s;
  const find = (re: RegExp) => s.match(re)?.[1];
  const cal = find(/calLink["']?\s*[:=]\s*["']([^"']+)["']/) ?? find(/data-cal-link=["']([^"']+)["']/);
  const found =
    (cal && `https://cal.com/${cal.replace(/^\//, "")}`) ??
    find(/data-url=["']([^"']+)["']/) ??
    find(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i) ??
    find(/\burl["']?\s*:\s*["']([^"']+)["']/) ??
    find(/<a\b[^>]*\bhref\s*=\s*["']([^"'#][^"']*)["']/i) ??
    "";
  return found.replace(/\\\//g, "/").replace(/&amp;/g, "&").trim();
}

/** The booking page's address, or null when there is none to use. */
export function bookingUrl(b: Block): URL | null {
  let s = pastedAddress(str(b.props.link));
  if (!s) return null;
  if (s.startsWith("//")) s = `https:${s}`;
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = `https://${s}`;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || !u.hostname.includes(".") || u.username) return null;
    // The service's own home page or dashboard, which only its owner sees.
    if (/^(www\.|app\.)?(calendly|cal)\.com$/.test(u.hostname) && /^\/(app|event_types|event-types|bookings|login|signup)?(\/|$)/.test(u.pathname)) return null;
    return u;
  } catch {
    return null;
  }
}

const serviceOf = (u: URL) => SERVICES.find((s) => s.hosts.test(u.hostname));
export const isCalendly = (b: Block) => {
  const u = bookingUrl(b);
  return !!u && serviceOf(u)?.name === "Calendly";
};

/** How the block shows: what was chosen, or a new tab when the service can't be shown inside a site. */
export function bookingShow(b: Block): "page" | "popup" | "tab" {
  const u = bookingUrl(b);
  if (u && serviceOf(u)?.alone) return "tab";
  return b.props.show === "popup" || b.props.show === "tab" ? b.props.show : "page";
}

/** It draws a button instead of the calendar. */
export const bookingButton = (b: Block) => b.type === "booking" && bookingShow(b) !== "page";

/** The address for the frame. */
function frameSrc(b: Block, u: URL, theme: SiteTheme): string {
  const src = new URL(u);
  const name = serviceOf(u)?.name;
  if (name === "Google Calendar") {
    // Signed-in addresses (/calendar/u/0/…) are the owner's; gv=true is what Google's own embed code adds.
    src.pathname = src.pathname.replace(/^\/calendar\/u\/\d+\//, "/calendar/");
    if (src.pathname.includes("/appointments/")) src.searchParams.set("gv", "true");
  }
  if (name === "Calendly" && b.props.siteColors !== false) {
    const { background, text, accent } = theme.colors;
    for (const [key, v] of [["background_color", background], ["text_color", text], ["primary_color", accent]])
      if (/^#[0-9a-f]{6}$/i.test(v) && !src.searchParams.has(key)) src.searchParams.set(key, v.slice(1));
  }
  return src.href;
}

type Words = BookingWords & { button: string };
const BOOKING_WORDS: { en: Words; sr: Words; "sr-Cyrl": Words } = {
  en: { button: "Book a time", note: "The booking calendar comes from {service}, which may use cookies.", load: "Show the calendar", open: "Open the booking page" },
  sr: { button: "Zakažite termin", note: "Kalendar za zakazivanje prikazuje {service}, koji može da koristi kolačiće.", load: "Prikaži kalendar", open: "Otvori stranicu za zakazivanje" },
  "sr-Cyrl": { button: "Закажите термин", note: "Календар за заказивање приказује {service}, који може да користи колачиће.", load: "Прикажи календар", open: "Отвори страницу за заказивање" },
};
const wordsFor = (language: string) => (language === "sr" || language === "sr-Cyrl" ? BOOKING_WORDS[language] : BOOKING_WORDS.en);

export function bookingWordFields(language: string): { key: string; label: string; standard: string }[] {
  const w = wordsFor(language);
  return [
    { key: "note", label: "Before it loads", standard: w.note },
    { key: "load", label: "Button", standard: w.load },
    { key: "open", label: "Link", standard: w.open },
  ];
}

/** Where the calendar waits for the visitor: the cookie banner's choice, a press, or nowhere. A button is already a press. */
export function bookingWait(b: Block, consentOn: boolean): Wait {
  if (bookingShow(b) === "page" && b.props.load === "click") return "click";
  return consentOn ? "consent" : "no";
}

/** The component's settings, or null while there is no usable link. */
export function bookingSettings(b: Block, language: string, consent: { enabled: boolean; version: number }, theme: SiteTheme) {
  const u = bookingUrl(b);
  if (!u) return null;
  const w = wordsFor(language);
  const own = (b.props.words && typeof b.props.words === "object" ? b.props.words : {}) as Record<string, unknown>;
  const word = (k: keyof BookingWords) => str(own[k]).trim() || w[k];
  return {
    src: frameSrc(b, u, theme),
    href: u.href,
    show: bookingShow(b),
    label: str(b.props.label).trim() || w.button,
    words: { note: word("note").replaceAll("{service}", () => serviceOf(u)?.name ?? u.hostname.replace(/^www\./, "")), load: word("load"), open: word("open") },
    close: siteWords(language).close,
    wait: bookingWait(b, consent.enabled),
    version: consent.version,
    link: b.props.openLink !== false,
  };
}

/** A booking calendar on these pages waits for the cookie banner, so the banner has to offer that choice. */
export const asksForBooking = (roots: Block[]): boolean =>
  roots.some((r) => {
    const seen = (b: Block): boolean => !b.hidden && ((b.type === "booking" && bookingShow(b) !== "tab" && bookingWait(b, true) === "consent" && !!bookingUrl(b)) || b.children.some(seen));
    return seen(r);
  });

/** The calendar's box, or the button. `fill`: takes its block's area on a section's squares. Booking pages stack on phones, so they need the height there. */
export function bookingStyle(b: Block, theme: SiteTheme, fill: boolean, bp: Breakpoint): CSSProperties {
  if (bookingButton(b)) return bookingShow(b) === "popup" ? buttonElementStyle(b, theme) : buttonStyle(b, theme);
  return { ...boxStyle(styleOf(b), theme, "var(--site-radius)"), height: fill ? "100%" : num(b.props.height, 680), minHeight: bp === "mobile" ? 560 : 320 };
}

export const BOOKING_CSS = `[data-booking] {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  line-height: 1.5;
}
[data-booking] > iframe {
  flex: 1;
  display: block;
  width: 100%;
  min-height: 0;
  border: 0;
}
.bk-link {
  flex: none;
  margin: 0;
  text-align: center;
  font-size: 0.9em;
}
.bk-link > a,
.bk-wait > a {
  display: inline-block;
  padding: 10px;
  color: inherit;
}
.bk-wait {
  flex: 1;
  box-sizing: border-box;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: safe center;
  gap: 10px;
  padding: 20px;
  background: color-mix(in srgb, var(--site-text) 7%, var(--site-surface));
  color: var(--site-text);
  text-align: center;
}
.bk-wait > p {
  margin: 0;
  max-width: 44ch;
}
.bk-wait > button {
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
.bk-dialog {
  box-sizing: border-box;
  width: min(1000px, calc(100% - 32px));
  max-width: none;
  height: min(820px, calc(100% - 32px));
  max-height: none;
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: var(--site-radius);
  overflow: hidden;
  background: var(--site-background);
  color: var(--site-text);
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  font-weight: 400;
  letter-spacing: normal;
  text-transform: none;
  text-align: start;
}
.bk-dialog::backdrop {
  background: rgb(0 0 0 / 0.55);
}
.bk-box {
  display: flex;
  flex-direction: column;
  height: 100%;
}
.bk-box > [data-booking] {
  flex: 1;
  min-height: 0;
}
.bk-top {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 8px 8px 8px 20px;
}
.bk-top > button {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.bk-top svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}
.bk-top > button:focus-visible,
.bk-wait > button:focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}
@media (max-width: 640px) {
  .bk-dialog {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }
}
@media (prefers-reduced-motion: no-preference) {
  .bk-dialog[open] {
    animation: bk-in 180ms ease-out;
  }
  @keyframes bk-in {
    from {
      opacity: 0;
      transform: translateY(12px);
    }
  }
}`;
