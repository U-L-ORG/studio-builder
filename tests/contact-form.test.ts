import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BLOCKS } from "@/lib/blocks";
import { checkSite } from "@/lib/checker";
import { CONTACT_SQL, checkContactTable, contactFormSettings, contactTarget, newField, recipients, sqlEditor } from "@/lib/contact-form";
import { compileSite } from "@/lib/export/compile";
import type { Project } from "@/lib/project";
import { receive, type ContactRow } from "@/site/contact";
import { formsMail } from "@/lib/vercel/key";
import { blk, page, project } from "./helpers";

const mk = (props: Record<string, unknown> = {}, id = "f") => blk(id, "contactForm", { props: { ...structuredClone(BLOCKS.contactForm.defaultProps), ...props } });
const compile = (forms: ReturnType<typeof mk>[], more: Partial<Project> = {}) => compileSite({ pages: forms.map((f, i) => page(i ? `/p${i}` : "/", [f])), project: project(more), assetPath: () => null });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("receiving a message", () => {
  const forms = { f: contactTarget(mk({ to: "owner@shop.example" }), "en", 'Café "X"') };
  const good = { form: "f", answers: { name: "Ana <b>", email: "ana@mail.example", phone: "", message: "Hello\nthere" }, trap: "", ms: 9000, page: "/contact" };
  const post = (body: unknown, headers: Record<string, string> = {}) =>
    new Request("https://shop.example/api/contact", { method: "POST", headers: { "content-type": "application/json", host: "shop.example", origin: "https://shop.example", "x-forwarded-for": "1.2.3.4", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  let rows: ContactRow[];
  let mails: { auth: string; body: Record<string, any> }[];
  const save = async (r: ContactRow) => void rows.push(r);

  beforeEach(() => {
    rows = [];
    mails = [];
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("FORMS_FROM", "Studio <forms@studio.example>");
    vi.stubGlobal("fetch", async (_: string, init: RequestInit) => (mails.push({ auth: (init.headers as any).authorization, body: JSON.parse(String(init.body)) }), new Response("{}")));
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("saves it and emails it to the owner, who can press reply", async () => {
    expect((await receive(post(good), forms, save)).status).toBe(204);
    expect(rows[0]).toMatchObject({ form: "Contact form", page: "/contact", email: "ana@mail.example", spam: false, answers: { "Your name": "Ana <b>", Email: "ana@mail.example", Message: "Hello\nthere" } });
    expect(rows[0].sender).not.toContain("1.2.3.4");
    expect(mails[0].auth).toBe("Bearer re_test");
    expect(mails[0].body).toMatchObject({ from: '"Café X" <forms@studio.example>', to: ["owner@shop.example"], reply_to: "ana@mail.example", subject: 'New message from Café "X"' });
    expect(mails[0].body.html).toContain("Ana &lt;b&gt;");
    expect(mails[0].body.html).toContain("Hello<br>there");
  });

  it("keeps suspected spam in the table, marked, without emailing it", async () => {
    const spam = [{ trap: "x" }, { ms: 300 }, { ms: undefined }, { answers: { ...good.answers, message: "http://a http://b http://c www.d.example" } }];
    for (const s of spam) expect((await receive(post({ ...good, ...s }), forms, save)).status).toBe(204);
    expect(rows.map((r) => r.spam)).toEqual([true, true, true, true]);
    expect(mails).toHaveLength(0);
  });

  it("refuses what the form can't have sent", async () => {
    const no = async (r: Request) => (await receive(r, forms, save)).status;
    expect(await no(post(good, { origin: "https://evil.example" }))).toBe(403);
    expect(await no(post(good, { "content-type": "text/plain" }))).toBe(400);
    expect(await no(post("{"))).toBe(400);
    expect(await no(post({ ...good, form: "constructor" }))).toBe(400);
    expect(await no(post({ ...good, answers: { ...good.answers, message: "  " } }))).toBe(400);
    expect(await no(post({ ...good, answers: { ...good.answers, email: "a@b.co, x@y.co" } }))).toBe(400);
    expect(await no(post({ ...good, answers: { ...good.answers, message: "x".repeat(5001) } }))).toBe(400);
    expect(rows).toHaveLength(0);
  });

  it("loses a message only when neither the database nor the email works", async () => {
    const down = async () => {
      throw new Error("The database answered with 503");
    };
    expect((await receive(post(good), forms, down)).status).toBe(204);
    expect(mails).toHaveLength(1);
    vi.stubGlobal("fetch", async () => new Response("{}", { status: 403 }));
    expect((await receive(post(good), forms, save)).status).toBe(204);
    expect((await receive(post(good), forms, down)).status).toBe(500);
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await receive(post(good), forms, save)).status).toBe(204);
  });

  it("stops at the database's flood limit, without an email", async () => {
    const full = async () => {
      throw new Error('The database answered with 429: {"code":"PT429"}');
    };
    expect((await receive(post(good), forms, full)).status).toBe(429);
    expect(mails).toHaveLength(0);
  });
});

describe("the exported site", () => {
  it("keeps the owner's address in server code only", () => {
    const { files } = compile([mk({ to: "owner@shop.example" })]);
    const holding = Object.keys(files).filter((f) => files[f].includes("owner@shop.example"));
    expect(holding).toEqual(["lib/contact-forms.ts"]);
    expect(files["app/page.tsx"]).toContain("<ContactForm");
    expect(files["app/api/contact/route.ts"]).toContain("contact_messages");
    // Publishing gives the site its database because of this file.
    expect(files["lib/data.ts"]).toBeDefined();
    expect(files[".env.example"]).toContain("RESEND_API_KEY=\n");
  });

  it("tells apart copies of a form with the same id and other addresses", () => {
    const { files } = compile([mk({ to: "a@shop.example" }), mk({ to: "b@shop.example" }), mk({ to: "a@shop.example" })]);
    expect(files["app/page.tsx"]).toContain('"id":"f"');
    expect(files["app/p1/page.tsx"]).toContain('"id":"f-2"');
    expect(files["app/p2/page.tsx"]).toContain('"id":"f"');
  });

  it("speaks the site's language", () => {
    const s = contactFormSettings(mk({ words: { missing: "Obavezno" } }), "sr");
    expect([s.button, s.fields[0].label, s.words.missing, s.words.busy]).toEqual(["Pošalji poruku", "Ime i prezime", "Obavezno", "Previše poruka odjednom. Pokušajte ponovo za nekoliko minuta."]);
    expect(contactFormSettings(mk({ noteHref: "javascript:alert(1)" }), "en")).not.toHaveProperty("noteLink");
  });

  it("adds nothing to sites without a form", () => {
    const { files } = compileSite({ pages: [page("/", [blk("h", "heading", { props: { text: "Hi" } })])], project: project(), assetPath: () => null });
    expect(Object.keys(files).filter((f) => /contact|data\.ts/.test(f))).toEqual([]);
  });
});

describe("setting it up", () => {
  it("reads one or more addresses", () => {
    expect(recipients(mk({ to: "a@b.co, c@d.co a@b.co; nope" }))).toEqual({ good: ["a@b.co", "c@d.co"], bad: ["nope"] });
  });

  it("numbers the person's own fields", () => {
    const one = newField("short", []);
    expect([one.column, newField("long", [one]).column, newField("phone", []).label]).toEqual(["field1", "field2", ""]);
  });

  it("is checked before launch", () => {
    const said = (f: ReturnType<typeof mk>, more: Partial<Project> = {}) => checkSite([page("/", [f])], project(more)).map((i) => i.message).join("\n");
    expect(said(mk())).toContain("nobody hears about new messages");
    expect(said(mk({ to: "nope" }))).toContain("isn't an email address");
    expect(said(mk({ to: "a@b.co" }))).toContain("needs a database");
    const conn = { url: "https://x.supabase.co", key: "k" };
    expect(said(mk({ to: "a@b.co" }), { data: { env: "dev", dev: conn, prod: conn, tables: [] } })).not.toContain("contact form");
  });

  it("knows a private table from a missing one", async () => {
    const conn = { url: "https://abcd.supabase.co", key: "k" };
    const answer = (status: number, body: unknown) => vi.stubGlobal("fetch", async () => new Response(JSON.stringify(body), { status }));
    answer(401, { code: "42501" });
    expect(await checkContactTable(conn)).toBe("ready");
    answer(404, { code: "PGRST205" });
    expect(await checkContactTable(conn)).toBe("missing");
    answer(200, []);
    expect(await checkContactTable(conn)).toBe("open");
    answer(401, { message: "Invalid API key" });
    await expect(checkContactTable(conn)).rejects.toThrow("didn't accept the key");
    expect(sqlEditor(conn)).toBe("https://supabase.com/dashboard/project/abcd/sql/new");
  });

  it("takes the email key only when it is really set", () => {
    expect(formsMail({ RESEND_API_KEY: "your-resend-key" })).toBeNull();
    expect(formsMail({ RESEND_API_KEY: " re_1 ", FORMS_FROM: "" })).toEqual({ key: "re_1", from: "" });
  });
});

it("the guide's database setup is the one the builder copies", () => {
  expect(readFileSync("docs/CONTACT-FORMS.md", "utf8").replace(/\r\n/g, "\n")).toContain(CONTACT_SQL);
});
