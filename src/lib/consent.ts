import { z } from "zod";

/**
 * Cookie consent (GDPR): a banner where visitors accept or reject optional cookies, as easily one way as the other,
 * and scripts (analytics, ads) that load only after the visitor allows their kind. Nothing optional runs before a choice.
 * Kept in project.consent (project JSON, no migration). The editor shows the banner in Preview but never runs the scripts.
 */
export const CONSENT_CATEGORIES = ["analytics", "marketing", "external"] as const;
export type ConsentCategory = (typeof CONSENT_CATEGORIES)[number];

export const ConsentScriptSchema = z.object({
  id: z.string(),
  name: z.string().default(""),
  category: z.enum(CONSENT_CATEGORIES).default("analytics"),
  /** HTML pasted from the provider (script tags). Public on the site. */
  code: z.string().default(""),
});
export type ConsentScript = z.infer<typeof ConsentScriptSchema>;

export const ConsentSchema = z.object({
  enabled: z.boolean().default(false),
  position: z.enum(["bottom", "corner"]).default("bottom"),
  title: z.string().default(""),
  text: z.string().default(""),
  policyHref: z.string().default(""),
  /** Goes up when the scripts change in a way visitors should be asked again about. */
  version: z.number().default(1),
  scripts: z.array(ConsentScriptSchema).default([]),
});
export type ConsentSettings = z.infer<typeof ConsentSchema>;

export const DEFAULT_CONSENT: ConsentSettings = { enabled: false, position: "bottom", title: "", text: "", policyHref: "", version: 1, scripts: [] };

/** The words on the banner, per site language. Title and text can be changed in Settings; the rest follow the language. */
export type ConsentWords = {
  title: string;
  text: string;
  accept: string;
  reject: string;
  customize: string;
  save: string;
  policy: string;
  necessary: string;
  necessaryHint: string;
  analytics: string;
  analyticsHint: string;
  marketing: string;
  marketingHint: string;
  /** Maps and booking calendars: things other services show on the page. */
  external: string;
  externalHint: string;
  settingsLink: string;
};

const EN: ConsentWords = {
  title: "Cookies",
  text: "We use cookies to make this site work and, with your permission, to understand how it is used and to show relevant ads.",
  accept: "Accept all",
  reject: "Reject all",
  customize: "Choose",
  save: "Save choices",
  policy: "Privacy policy",
  necessary: "Necessary",
  necessaryHint: "Needed for the site to work. Always on.",
  analytics: "Analytics",
  analyticsHint: "Counts visits so we can improve the site.",
  marketing: "Marketing",
  marketingHint: "Lets ad partners show you relevant ads.",
  external: "Maps",
  externalHint: "Shows Google maps on the page.",
  settingsLink: "Cookie settings",
};

const SR_LATN: ConsentWords = {
  title: "Kolačići",
  text: "Koristimo kolačiće da bi sajt radio i, uz vašu dozvolu, da bismo razumeli kako se koristi i prikazivali relevantne oglase.",
  accept: "Prihvati sve",
  reject: "Odbij sve",
  customize: "Izaberi",
  save: "Sačuvaj izbor",
  policy: "Politika privatnosti",
  necessary: "Neophodni",
  necessaryHint: "Potrebni da bi sajt radio. Uvek uključeni.",
  analytics: "Analitika",
  analyticsHint: "Broji posete kako bismo poboljšali sajt.",
  marketing: "Marketing",
  marketingHint: "Omogućava partnerima da vam prikazuju relevantne oglase.",
  external: "Mape",
  externalHint: "Prikazuje Google mape na stranici.",
  settingsLink: "Podešavanja kolačića",
};

const SR_CYRL: ConsentWords = {
  title: "Колачићи",
  text: "Користимо колачиће да би сајт радио и, уз вашу дозволу, да бисмо разумели како се користи и приказивали релевантне огласе.",
  accept: "Прихвати све",
  reject: "Одбиј све",
  customize: "Изабери",
  save: "Сачувај избор",
  policy: "Политика приватности",
  necessary: "Неопходни",
  necessaryHint: "Потребни да би сајт радио. Увек укључени.",
  analytics: "Аналитика",
  analyticsHint: "Броји посете како бисмо побољшали сајт.",
  marketing: "Маркетинг",
  marketingHint: "Омогућава партнерима да вам приказују релевантне огласе.",
  external: "Мапе",
  externalHint: "Приказује Google мапе на страници.",
  settingsLink: "Подешавања колачића",
};

/** What a page shows from other services. */
export type Externals = { maps: boolean; booking: boolean };

/** The banner's name and line for them when there is more than maps. */
const BOOKING_WORDS = {
  en: { booking: ["Booking", "Shows the booking calendar on the page."], both: ["Maps and booking", "Shows maps and the booking calendar on the page."] },
  sr: { booking: ["Zakazivanje", "Prikazuje kalendar za zakazivanje na stranici."], both: ["Mape i zakazivanje", "Prikazuje mape i kalendar za zakazivanje na stranici."] },
  "sr-Cyrl": { booking: ["Заказивање", "Приказује календар за заказивање на страници."], both: ["Мапе и заказивање", "Приказује мапе и календар за заказивање на страници."] },
};

export function consentWords(c: ConsentSettings, language: string, shows?: Externals): ConsentWords {
  const known = language === "sr-Cyrl" || language === "sr" ? language : "en";
  const base = known === "sr-Cyrl" ? SR_CYRL : known === "sr" ? SR_LATN : EN;
  const [external, externalHint] = shows?.booking ? BOOKING_WORDS[known][shows.maps ? "both" : "booking"] : [base.external, base.externalHint];
  return { ...base, external, externalHint, title: c.title.trim() || base.title, text: c.text.trim() || base.text };
}

/** A link with this address opens the banner again (put it in the footer); required so visitors can change their mind. */
export const CONSENT_SETTINGS_HREF = "#cookie-settings";

/** Kinds that have scripts (or maps and calendars that wait), in order: the banner only offers choices that do something. */
export const usedCategories = (c: ConsentSettings, externals = false): ConsentCategory[] => CONSENT_CATEGORIES.filter((k) => (k === "external" && externals) || c.scripts.some((s) => s.category === k && s.code.trim()));
/** Fired on the window with the visitor's choice, for maps and calendars already on the page. */
export const CONSENT_EVENT = "site-consent";

/** The banner's look, from the site's theme variables. Same CSS in Preview (scoped by the canvas) and the export. */
export const CONSENT_CSS = `.site-consent {
  position: fixed;
  z-index: 1000;
  left: 16px;
  right: 16px;
  bottom: 16px;
  margin: 0 auto;
  max-width: 960px;
  box-sizing: border-box;
  display: grid;
  gap: 14px;
  padding: 20px;
  border-radius: var(--site-radius);
  background: var(--site-surface);
  color: var(--site-text);
  box-shadow: 0 12px 40px rgb(0 0 0 / 0.2);
  font-family: var(--site-font-body);
  font-size: calc(var(--site-base) * 0.95);
  line-height: 1.5;
}
.site-consent[data-position="corner"] {
  right: auto;
  max-width: 420px;
}
.site-consent h2 {
  margin: 0;
  font-family: var(--site-font-heading);
  font-size: calc(var(--site-base) * 1.15);
}
.site-consent p {
  margin: 0;
  color: var(--site-muted);
}
.site-consent a {
  color: inherit;
  text-decoration: underline;
}
.site-consent-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.site-consent button {
  flex: 1 1 auto;
  min-height: 44px;
  padding: 0 18px;
  border: 1px solid var(--site-accent);
  border-radius: calc(var(--site-radius) - 2px);
  background: var(--site-accent);
  color: var(--site-onAccent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.site-consent button[data-plain] {
  background: transparent;
  color: var(--site-text);
  border-color: color-mix(in srgb, var(--site-text) 30%, transparent);
}
.site-consent button:focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}
.site-consent fieldset {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}
.site-consent label {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 2px 10px;
  align-items: start;
}
.site-consent label input {
  width: 18px;
  height: 18px;
  margin: 2px 0 0;
  accent-color: var(--site-accent);
}
.site-consent label small {
  grid-column: 2;
  color: var(--site-muted);
}
@media (max-width: 640px) {
  .site-consent {
    left: 8px;
    right: 8px;
    bottom: 8px;
    padding: 16px;
  }
  .site-consent button {
    flex-basis: 100%;
  }
}`;
