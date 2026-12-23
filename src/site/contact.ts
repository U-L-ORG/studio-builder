/**
 * Receives contact forms: checks them, saves each message to the site's database and emails it. Runs on the server only.
 *
 * RESEND_API_KEY: the key emails are sent with (resend.com). Without it messages are only saved.
 * FORMS_FROM: the sender, like forms@example.com, on a domain verified in Resend. Without it Resend's test
 * sender is used, which only reaches the address of the Resend account itself.
 */

export type ContactTarget = {
  /** The form's name, shown with the message. */
  name: string;
  /** Who gets the emails. */
  to: string[];
  fields: { column: string; label: string; input: string; required: boolean }[];
  site: string;
  words: { subject: string; page: string; yes: string; no: string };
};

/** A row of the contact_messages table. */
export type ContactRow = { form: string; page: string; email: string | null; message: string; answers: Record<string, string>; spam: boolean; sender: string };

const TEST_SENDER = "onboarding@resend.dev";
const MAX_BODY = 60_000;
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/;

const say = (status: number) => new Response(null, { status, headers: { "cache-control": "no-store" } });
const oneLine = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Who sent it, as a code that changes every day: enough to stop a flood, without keeping the address. */
async function senderCode(req: Request): Promise<string> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${new Date().toISOString().slice(0, 10)}|${req.headers.get("host")}|${ip}`));
  return [...new Uint8Array(bytes)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Only this site's own pages may send here. */
function fromHere(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const { host } = new URL(origin);
    return host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

/** Signs of a program: the hidden field was filled in, it took under two seconds, or it is full of links. */
function looksLikeSpam(body: Record<string, unknown>, text: string): boolean {
  const links = text.match(/https?:\/\/|\bwww\./gi)?.length ?? 0;
  return !!body.trap || typeof body.ms !== "number" || body.ms < 2000 || links > 3 || /\[url[=\]]|<a\s+href/i.test(text);
}

async function sendEmail(target: ContactTarget, row: ContactRow): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || !target.to.length) return false;
  // "Studio <forms@example.com>" is fine too; the site's own name is what the reader sees.
  const from = process.env.FORMS_FROM?.trim() || TEST_SENDER;
  const address = /<([^>]+)>/.exec(from)?.[1] ?? from;
  const where = `${target.words.page}: ${row.page}`;
  const lines = Object.entries(row.answers);
  const html = `<div style="font:16px/1.5 system-ui,sans-serif">${lines.map(([k, v]) => `<p style="margin:0 0 14px"><strong>${escape(k)}</strong><br>${escape(v).replace(/\n/g, "<br>")}</p>`).join("")}<p style="margin:20px 0 0;font-size:13px;opacity:.7">${escape(where)}</p></div>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json", "user-agent": "contact-form/1.0" },
    body: JSON.stringify({
      from: `"${oneLine(target.site).replace(/["\\<>]/g, "") || "Website"}" <${address}>`,
      to: target.to,
      subject: oneLine(target.words.subject.replace("{form}", () => target.name).replace("{site}", () => target.site)).slice(0, 200),
      ...(row.email ? { reply_to: row.email } : {}),
      text: `${row.message}\n\n${where}`,
      html,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (res.ok) return true;
  // The reason is safe to log: it names the setting that is wrong, not what the visitor wrote.
  console.error("contact form: the email wasn't sent.", res.status, (await res.text()).slice(0, 300));
  return false;
}

/** `save` stores a row and throws when it can't; an error that mentions 429 means the database's flood limit. */
export async function receive(req: Request, forms: Record<string, ContactTarget>, save: (row: ContactRow) => Promise<void>): Promise<Response> {
  if (!fromHere(req)) return say(403);
  // Only JSON, which other websites can't send here without asking the browser first.
  if (!req.headers.get("content-type")?.startsWith("application/json") || Number(req.headers.get("content-length")) > MAX_BODY) return say(400);
  const raw = await req.text();
  let body: Record<string, unknown> | null = null;
  try {
    body = raw.length > MAX_BODY ? null : JSON.parse(raw);
  } catch {
    // Handled below.
  }
  const target = typeof body?.form === "string" && Object.hasOwn(forms, body.form) ? forms[body.form] : null;
  const given = body?.answers;
  if (!body || !target || !given || typeof given !== "object") return say(400);

  const answers: Record<string, string> = {};
  let email: string | null = null;
  for (const f of target.fields) {
    const v = Object.hasOwn(given, f.column) ? (given as Record<string, unknown>)[f.column] : undefined;
    if (f.input === "checkbox") {
      if (f.required && v !== true) return say(400);
      answers[f.label] = v === true ? target.words.yes : target.words.no;
      continue;
    }
    const text = typeof v === "string" ? v.replace(/\u0000/g, "").trim() : "";
    if (!text) {
      if (f.required) return say(400);
      continue;
    }
    if (text.length > 5000) return say(400);
    if (f.input === "email") {
      if (!EMAIL.test(text)) return say(400);
      email ??= text;
    }
    // Two fields can have the same label.
    let label = f.label;
    for (let n = 2; Object.hasOwn(answers, label); n++) label = `${f.label} ${n}`;
    answers[label] = text;
  }
  const message = Object.entries(answers).map(([k, v]) => `${k}: ${v}`).join("\n");
  if (!message) return say(400);
  const row: ContactRow = { form: target.name, page: typeof body.page === "string" ? oneLine(body.page).slice(0, 300) : "", email, message, answers, spam: looksLikeSpam(body, message), sender: await senderCode(req) };

  let saved = true;
  try {
    await save(row);
  } catch (e) {
    const why = e instanceof Error ? e.message : String(e);
    if (/\b429\b/.test(why)) return say(429);
    saved = false;
    console.error("contact form: the message wasn't saved.", why.slice(0, 300));
  }
  // Suspected spam waits in the table, marked, and isn't emailed. The sender isn't told.
  if (row.spam) return say(saved ? 204 : 500);
  let emailed = false;
  try {
    emailed = await sendEmail(target, row);
  } catch (e) {
    console.error("contact form: the email wasn't sent.", e instanceof Error ? e.name : "");
  }
  // Either way the message has arrived somewhere. Only when both failed is the visitor asked to try again.
  return say(saved || emailed ? 204 : 500);
}
