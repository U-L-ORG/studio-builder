import type { ContactField, ContactWords } from "@/site/ContactForm";
import type { ContactTarget } from "@/site/contact";
import { contactField as field, formFields, ruleAttrs, type Connection, type FormField, type InputType } from "./data/types";
import { safeLink } from "./richtext";
import type { Block } from "./schema";
import { str } from "./styles";

/**
 * Contact form block. src/site/ContactForm.tsx draws it in the editor and the site; src/site/contact.ts receives it on the
 * published site's server, saves the message to the site's own database (CONTACT_SQL) and emails it through Resend.
 * Who gets the emails only ever goes into the site's server code, never into the page.
 */

export const CONTACT_TABLE = "contact_messages";

type Words = ContactWords & { button: string; thanks: string; privacy: string; labels: Record<string, string>; mail: ContactTarget["words"] };
const WORDS: { en: Words; sr: Words; "sr-Cyrl": Words } = {
  en: {
    button: "Send message",
    thanks: "Thank you! Your message has been sent.",
    privacy: "Privacy policy",
    sending: "Sending…",
    error: "Your message couldn't be sent. Please try again in a moment.",
    busy: "Too many messages at once. Please try again in a few minutes.",
    missing: "Please fill this in.",
    email: "Enter an email address, like name@example.com.",
    short: "Use at least {n} characters.",
    long: "Use at most {n} characters.",
    wrong: "This doesn't look right.",
    labels: { name: "Your name", email: "Email", phone: "Phone", subject: "Subject", company: "Company", date: "Date", message: "Message", agree: "You may use my details to answer me" },
    mail: { subject: "New message from {site}", page: "Sent from the page", yes: "Yes", no: "No" },
  },
  sr: {
    button: "Pošalji poruku",
    thanks: "Hvala! Vaša poruka je poslata.",
    privacy: "Politika privatnosti",
    sending: "Slanje…",
    error: "Poruka nije poslata. Pokušajte ponovo za koji trenutak.",
    busy: "Previše poruka odjednom. Pokušajte ponovo za nekoliko minuta.",
    missing: "Popunite ovo polje.",
    email: "Unesite imejl adresu, na primer ime@primer.rs.",
    short: "Najmanji broj znakova: {n}.",
    long: "Najveći broj znakova: {n}.",
    wrong: "Ovo ne izgleda ispravno.",
    labels: { name: "Ime i prezime", email: "Imejl", phone: "Telefon", subject: "Naslov", company: "Firma", date: "Datum", message: "Poruka", agree: "Saglasnost za korišćenje mojih podataka radi odgovora" },
    mail: { subject: "Nova poruka sa sajta {site}", page: "Poslato sa stranice", yes: "Da", no: "Ne" },
  },
  "sr-Cyrl": {
    button: "Пошаљи поруку",
    thanks: "Хвала! Ваша порука је послата.",
    privacy: "Политика приватности",
    sending: "Слање…",
    error: "Порука није послата. Покушајте поново за који тренутак.",
    busy: "Превише порука одједном. Покушајте поново за неколико минута.",
    missing: "Попуните ово поље.",
    email: "Унесите имејл адресу, на пример ime@primer.rs.",
    short: "Најмањи број знакова: {n}.",
    long: "Највећи број знакова: {n}.",
    wrong: "Ово не изгледа исправно.",
    labels: { name: "Име и презиме", email: "Имејл", phone: "Телефон", subject: "Наслов", company: "Фирма", date: "Датум", message: "Порука", agree: "Сагласност за коришћење мојих података ради одговора" },
    mail: { subject: "Нова порука са сајта {site}", page: "Послато са странице", yes: "Да", no: "Не" },
  },
};
const wordsIn = (language: string): Words => (language === "sr" || language === "sr-Cyrl" ? WORDS[language] : WORDS.en);

/** Fields the "Add a field" list offers. The ones without a standard label can be added more than once. */
export const ADD_FIELDS: { id: string; label: string; input: InputType; required?: boolean }[] = [
  { id: "name", label: "Name", input: "text", required: true },
  { id: "email", label: "Email", input: "email", required: true },
  { id: "phone", label: "Phone", input: "tel" },
  { id: "message", label: "Message", input: "textarea", required: true },
  { id: "subject", label: "Subject", input: "text" },
  { id: "company", label: "Company", input: "text" },
  { id: "date", label: "Date", input: "date" },
  { id: "agree", label: "Agreement to tick", input: "checkbox", required: true },
  { id: "short", label: "Your own, short", input: "text" },
  { id: "long", label: "Your own, long", input: "textarea" },
];
export const isOwnField = (id: string) => id === "short" || id === "long";
export function newField(id: string, fields: FormField[]): FormField {
  const kind = ADD_FIELDS.find((x) => x.id === id) ?? ADD_FIELDS[0];
  if (!isOwnField(id)) return field(id, kind.input, !!kind.required);
  let n = 1;
  while (fields.some((f) => f.column === `field${n}`)) n++;
  return { ...field(`field${n}`, kind.input), label: "New field" };
}

/** The label a field has when nobody typed one. */
export const standardLabel = (column: string, language: string) => wordsIn(language).labels[column] ?? "";

const fieldsOf = (b: Block, language: string): ContactField[] =>
  formFields(b).map((f) => ({ column: f.column, label: str(f.label).trim() || standardLabel(f.column, language) || f.column, input: f.input, required: !!f.required, ...ruleAttrs(f), ...(f.message ? { message: f.message } : {}) }));

const ownWords = (b: Block) => (b.props.words && typeof b.props.words === "object" ? (b.props.words as Record<string, unknown>) : {});
const WORD_LABELS: [keyof ContactWords, string][] = [
  ["sending", "While sending"],
  ["error", "Not sent"],
  ["busy", "Too many messages"],
  ["missing", "Empty field"],
  ["email", "Wrong email"],
  ["short", "Too short"],
  ["long", "Too long"],
  ["wrong", "Not right"],
];
export const contactWordFields = (language: string) => WORD_LABELS.map(([key, label]) => ({ key, label, standard: wordsIn(language)[key] }));

/** What the button and the thanks say when nothing is typed. */
export const contactStandard = (language: string) => ({ submitLabel: wordsIn(language).button, successText: wordsIn(language).thanks });

/** What the page needs to draw the form. Nothing here says who gets the messages. */
export function contactFormSettings(b: Block, language: string) {
  const w = wordsIn(language);
  const own = ownWords(b);
  const href = str(b.props.noteHref).trim();
  const link = href ? safeLink(href) : null;
  const note = str(b.props.note).trim();
  return {
    fields: fieldsOf(b, language),
    button: str(b.props.submitLabel).trim() || w.button,
    thanks: str(b.props.successText).trim() || w.thanks,
    ...(note ? { note } : {}),
    ...(link ? { noteLink: { href: link, label: w.privacy } } : {}),
    ...(b.props.columns === "one" ? {} : { wide: true }),
    words: Object.fromEntries(WORD_LABELS.map(([k]) => [k, str(own[k]).trim() || w[k]])) as ContactWords,
  };
}

const ADDRESS = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;
/** The addresses typed under "Send messages to", split into ones that can work and ones that can't. */
export function recipients(b: Block): { good: string[]; bad: string[] } {
  const all = [...new Set(str(b.props.to).split(/[\s,;]+/).filter(Boolean))];
  return { good: all.filter((x) => ADDRESS.test(x)).slice(0, 10), bad: all.filter((x) => !ADDRESS.test(x)) };
}

/** The form as the site's server knows it. */
export function contactTarget(b: Block, language: string, site: string): ContactTarget {
  return {
    name: str(b.name).trim() || "Contact form",
    to: recipients(b).good,
    fields: fieldsOf(b, language).map(({ column, label, input, required }) => ({ column, label, input, required })),
    site,
    words: wordsIn(language).mail,
  };
}

export const CONTACT_WARNING = "Contact forms save every message to the database. To also email them, set RESEND_API_KEY and FORMS_FROM in your hosting settings (see docs/CONTACT-FORMS.md).";

/** app/api/contact/route.ts and the list of forms it accepts. */
export const CONTACT_ROUTE = `import { receive } from "../../../lib/contact";
import { FORMS } from "../../../lib/contact-forms";
import { insertRow } from "../../../lib/data";

/** Contact forms arrive here. Who gets them is in lib/contact-forms.ts, which never reaches the browser. */
export const POST = (req: Request) => receive(req, FORMS, (row) => insertRow("${CONTACT_TABLE}", row));
`;
export const contactFormsFile = (forms: Record<string, ContactTarget>) =>
  `import type { ContactTarget } from "./contact";\n\n/** Every contact form of the site, and who gets its messages. Only the server reads this. */\nexport const FORMS: Record<string, ContactTarget> = ${JSON.stringify(forms, null, 2)};\n`;

/** Supabase's page for running CONTACT_SQL, for a hosted project. */
export function sqlEditor(c: Connection | null): string | null {
  const ref = c ? /^https:\/\/([a-z0-9]+)\.supabase\.co$/.exec(c.url)?.[1] : null;
  return ref ? `https://supabase.com/dashboard/project/${ref}/sql/new` : null;
}

/**
 * Run once in each database a site with a contact form uses. Safe to run again.
 * The public key can only add messages. Limits: 5 from one sender in 10 minutes, 60 an hour for the whole site.
 */
export const CONTACT_SQL = `create table if not exists public.${CONTACT_TABLE} (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  form text not null default '' check (length(form) <= 200),
  page text not null default '' check (length(page) <= 300),
  email text check (length(email) <= 5000),
  message text not null check (length(message) between 1 and 60000),
  answers jsonb not null default '{}',
  spam boolean not null default false,
  sender text not null default '' check (length(sender) <= 64)
);
create index if not exists ${CONTACT_TABLE}_created_at on public.${CONTACT_TABLE} (created_at desc);

-- Visitors can only add messages. Nobody can read or change them with the public key.
alter table public.${CONTACT_TABLE} enable row level security;
revoke all on public.${CONTACT_TABLE} from public, anon, authenticated;
grant insert (form, page, email, message, answers, spam, sender) on public.${CONTACT_TABLE} to anon;
drop policy if exists "visitors send messages" on public.${CONTACT_TABLE};
create policy "visitors send messages" on public.${CONTACT_TABLE} for insert to anon with check (true);

-- Stops floods: 5 messages from one sender in 10 minutes, 60 an hour in all.
create or replace function public.${CONTACT_TABLE}_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.${CONTACT_TABLE} where created_at > now() - interval '10 minutes' and sender = new.sender) >= 5
    or (select count(*) from public.${CONTACT_TABLE} where created_at > now() - interval '1 hour') >= 60 then
    raise sqlstate 'PT429' using message = 'Too many messages';
  end if;
  return new;
end $$;
revoke all on function public.${CONTACT_TABLE}_limit() from public, anon, authenticated;
drop trigger if exists ${CONTACT_TABLE}_limit on public.${CONTACT_TABLE};
create trigger ${CONTACT_TABLE}_limit before insert on public.${CONTACT_TABLE}
  for each row execute function public.${CONTACT_TABLE}_limit();

notify pgrst, 'reload schema';
`;

/** Looks whether the messages table is there. Being refused is the right answer: the public key may not read it. */
export async function checkContactTable(c: Connection): Promise<"ready" | "missing" | "open"> {
  let res: Response;
  try {
    res = await fetch(`${c.url}/rest/v1/${CONTACT_TABLE}?select=id&limit=1`, { headers: { apikey: c.key } });
  } catch {
    throw new Error("The database couldn't be reached. A free Supabase project pauses after a week without use: open it there to wake it up.");
  }
  if (res.ok) return "open";
  const { code } = (await res.json().catch(() => ({}))) as { code?: string };
  if (code === "42501") return "ready";
  if (code === "PGRST205" || code === "42P01") return "missing";
  throw new Error("The database didn't accept the key. Check the connection in App → Data.");
}

export const CONTACT_FORM_CSS = `[data-contact-form] {
  display: grid;
  gap: 16px;
  font-family: var(--site-font-body);
  font-size: var(--site-base);
  color: var(--fg);
}
.cf-fields {
  display: grid;
  gap: 16px;
}
.cf-fields[data-wide] {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
}
.cf-fields > .cf-full {
  grid-column: 1 / -1;
}
.cf-fields > label {
  display: grid;
  align-content: start;
  gap: 6px;
  min-width: 0;
  font-weight: 500;
}
[data-contact-form] :is(textarea, .cf-fields input:not([type="checkbox"])) {
  width: 100%;
  min-height: 46px;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--fg) 45%, transparent);
  border-radius: calc(var(--site-radius) - 4px);
  background: var(--site-background);
  color: var(--site-text);
  font: inherit;
  font-weight: 400;
  /* Smaller text makes iPhones zoom in on the field. */
  font-size: max(16px, 1em);
  box-sizing: border-box;
}
[data-contact-form] textarea {
  display: block;
  resize: vertical;
}
[data-contact-form] :is(input, textarea, button):focus-visible {
  outline: 2px solid var(--site-accent);
  outline-offset: 2px;
}
[data-contact-form] :is(input, textarea)[aria-invalid="true"] {
  border-color: var(--site-danger);
  box-shadow: 0 0 0 1px var(--site-danger);
}
.cf-check {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 44px;
}
.cf-check > input {
  flex: none;
  width: 20px;
  height: 20px;
  accent-color: var(--site-accent);
}
.cf-error {
  color: var(--site-danger);
  font-size: calc(var(--site-base) * 0.85);
  font-weight: 500;
}
.cf-trap {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
[data-contact-form] > button {
  justify-self: start;
  min-height: 48px;
  padding: 0 26px;
  border: 0;
  border-radius: calc(var(--site-radius) - 2px);
  background: var(--btn-bg);
  color: var(--btn-fg);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
[data-contact-form] > button:disabled {
  opacity: 0.6;
  cursor: default;
}
[data-contact-form] > p {
  margin: 0;
}
.cf-note {
  font-size: calc(var(--site-base) * 0.85);
  color: var(--fg2);
}
.cf-note a {
  color: inherit;
}
.cf-status {
  font-weight: 600;
}
/* Kept in the page while empty, so screen readers announce what appears in it. */
[data-contact-form] > .cf-status:empty {
  margin-top: -16px;
}`;
