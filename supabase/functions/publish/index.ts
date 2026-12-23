/**
 * Publishes sites to Vercel. Runs as a Supabase Edge Function, so the Vercel token never reaches a browser
 * or a teammate's computer. Everyone who can edit may publish to staging; only a project's owner
 * (or its workspace's owner and admins) can put a release live.
 *
 * Secrets: VERCEL_TOKEN, and VERCEL_TEAM_ID for a team account. RESEND_API_KEY and FORMS_FROM for emails from contact forms.
 * Deploy with "Verify JWT" off: the caller is checked below, which also works with the newer signing keys.
 */

declare const Deno: { env: { get(name: string): string | undefined; toObject(): Record<string, string> }; serve(handler: (req: Request) => Promise<Response>): void };

type TextFile = { file: string; data: string };
type AssetFile = { file: string; asset: string; sha: string; size: number };
type SiteFile = TextFile | AssetFile;
type Release = {
  id: string;
  project_id: string;
  created_at: string;
  stage_id: string;
  stage_status: string;
  live_id: string | null;
  live_status: string | null;
  live_at: string | null;
};
type Deployment = { id: string; url: string; readyState: string; errorMessage?: string | null; alias?: string[]; projectId: string; target?: string | null };

/** A message meant for the person publishing. */
class Problem extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

/** A secret, however its name was capitalised when it was saved ("Vercel_Token" works too). */
const env = (name: string) => Deno.env.get(name) || Object.entries(Deno.env.toObject()).find(([k]) => k.toUpperCase() === name)?.[1] || "";
const SB = env("SUPABASE_URL");
const VERCEL = env("VERCEL_API_URL") || "https://api.vercel.com";
const secretKey = () => {
  try {
    const keys = JSON.parse(env("SUPABASE_SECRET_KEYS")) as Record<string, string>;
    if (keys.default) return keys.default;
  } catch {
    // Older projects only have the service role key.
  }
  return env("SUPABASE_SERVICE_ROLE_KEY");
};

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "authorization, apikey, content-type, x-client-info, x-supabase-api-version",
  "access-control-allow-methods": "POST, OPTIONS",
};
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "content-type": "application/json" } });

// ─── Supabase ───

/** `auth` is the caller's own token, so the database's access rules apply. Without it, the service role is used. */
async function db<T>(path: string, opts: { auth?: string; apikey?: string; method?: string; body?: unknown } = {}): Promise<T> {
  const key = secretKey();
  const res = await fetch(`${SB}${path}`, {
    method: opts.method ?? "GET",
    headers: {
      apikey: opts.apikey ?? key,
      authorization: opts.auth ?? `Bearer ${key}`,
      "content-type": "application/json",
      prefer: "return=representation",
    },
    body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error("database", res.status, path, text.slice(0, 300));
    if (/PGRST205|42P01/.test(text)) throw new Problem("Publishing isn't set up in the database yet: run supabase/migrations/0005_publishing.sql.");
    throw new Problem("The database couldn't be read or updated. Try again.", 502);
  }
  return (text ? JSON.parse(text) : null) as T;
}

const patchRelease = async (id: string, body: Record<string, unknown>) => void (await db(`/rest/v1/releases?id=eq.${id}`, { method: "PATCH", body }));

// ─── Vercel ───

async function vercel<T>(path: string, opts: { method?: string; body?: BodyInit; headers?: Record<string, string>; missing?: boolean } = {}): Promise<T | null> {
  const token = env("VERCEL_TOKEN");
  if (!token) throw new Problem("Vercel isn't connected yet: add VERCEL_TOKEN to the function's secrets in Supabase.");
  const url = new URL(VERCEL + path);
  if (env("VERCEL_TEAM_ID")) url.searchParams.set("teamId", env("VERCEL_TEAM_ID"));
  const res = await fetch(url, {
    method: opts.method ?? "GET",
    headers: { authorization: `Bearer ${token}`, ...(typeof opts.body === "string" ? { "content-type": "application/json" } : {}), ...opts.headers },
    body: opts.body,
  });
  const text = await res.text();
  if (res.ok) return (text ? JSON.parse(text) : null) as T;
  if (res.status === 404 && opts.missing) return null;
  let error: { code?: string; message?: string } = {};
  try {
    error = JSON.parse(text).error ?? {};
  } catch {
    // Not JSON: the status says enough.
  }
  console.error("vercel", res.status, path, error.code, error.message);
  if (res.status === 401 || res.status === 403)
    throw new Problem("Vercel refused the token. Check VERCEL_TOKEN in the function's secrets: it may have expired, or cover one project instead of all of them. Check VERCEL_TEAM_ID too if the account is a team.", 502);
  if (res.status === 429) throw new Problem("Vercel's publishing limit is reached. Try again later.", 502);
  if (error.code === "missing_files") throw new Problem("Some uploaded files are no longer available. Publish to staging again.", 409);
  throw new Problem(`Vercel: ${error.message ?? `something went wrong (${res.status})`}`, 502);
}

const post = <T>(path: string, body: unknown) => vercel<T>(path, { method: "POST", body: JSON.stringify(body) }) as Promise<T>;

/** The Vercel project for a site, made on first publish. Its name ends in the project's id, so two sites never share one. */
async function siteFor(pid: string, name: string): Promise<{ id: string; isNew: boolean }> {
  const [known] = await db<{ vercel_id: string }[]>(`/rest/v1/project_sites?project_id=eq.${pid}&select=vercel_id`);
  if (known && (await vercel(`/v9/projects/${known.vercel_id}`, { missing: true }))) return { id: known.vercel_id, isNew: false };
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  const full = `${slug || "site"}-${pid.slice(0, 8)}`;
  const found = await vercel<{ id: string; name: string }>(`/v9/projects/${full}`, { missing: true });
  const site =
    found ??
    (await post<{ id: string; name: string }>("/v11/projects", { name: full, framework: "nextjs" }));
  const row = { vercel_id: site.id, vercel_name: site.name };
  if (known) await db(`/rest/v1/project_sites?project_id=eq.${pid}`, { method: "PATCH", body: row });
  else await db("/rest/v1/project_sites", { method: "POST", body: { project_id: pid, ...row } });
  return { id: site.id, isNew: !found };
}

/**
 * Vercel puts a project's first deployment on its public address, whatever target is asked for.
 * So a new site starts with a blank page there, and staging is never first.
 */
async function holdAddress(pid: string, site: { id: string; isNew: boolean }) {
  if (!site.isNew) {
    const p = await vercel<{ targets?: { production?: unknown } | null }>(`/v9/projects/${site.id}`);
    if (p?.targets?.production) return;
    // Never replace a site that has been live.
    const live = await db<unknown[]>(`/rest/v1/releases?project_id=eq.${pid}&live_id=not.is.null&select=id&limit=1`);
    if (live.length) return;
  }
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Not published yet</title><style>:root{color-scheme:light dark}body{font:16px system-ui;display:grid;place-items:center;min-height:90vh}</style><p>This site isn't published yet.</p></html>`;
  await deploy(site.id, [{ file: "index.html", data: html }], true, { studioBuilder: "placeholder" }, null);
}

/** Send uploaded images and videos from Supabase Storage to Vercel. Vercel checks each one against its SHA-1. */
async function sendAssets(call: Caller, files: SiteFile[]) {
  const list = files.filter((f): f is AssetFile => "asset" in f);
  if (!list.length) return;
  const rows = await db<{ id: string; path: string }[]>(`/rest/v1/assets?project_id=eq.${call.pid}&select=id,path`, call);
  const next = async () => {
    for (let f = list.shift(); f; f = list.shift()) {
      const path = rows.find((r) => r.id === f.asset)?.path;
      // Deleted since it was staged: Vercel usually still has it, and says so if not.
      if (!path) continue;
      const res = await fetch(`${SB}/storage/v1/object/authenticated/assets/${path.split("/").map(encodeURIComponent).join("/")}`, {
        headers: { apikey: call.apikey, authorization: call.auth },
      });
      if (!res.ok) {
        await res.body?.cancel();
        continue;
      }
      await vercel("/v2/files", {
        method: "POST",
        // Sent whole, not streamed: Vercel wants the length, which a stream doesn't carry.
        body: await res.arrayBuffer(),
        headers: { "content-type": "application/octet-stream", "x-vercel-digest": f.sha },
      });
    }
  };
  // Two at a time keeps large videos within the function's memory.
  await Promise.all([next(), next()]);
}

/** Sites with tables or forms read their own database: Dev for staging, Prod for the live site. */
async function setData(site: string, files: SiteFile[], doc: { data?: Record<string, { url?: string; key?: string } | null> }, target: "preview" | "production") {
  if (!files.some((f) => f.file === "lib/data.ts")) return;
  const conn = doc.data?.[target === "production" ? "prod" : "dev"];
  if (!conn?.url || !conn.key)
    throw new Problem(`This site has a table or form, but no ${target === "production" ? "Prod" : "Dev"} database. Connect one in App → Data first.`);
  // These values end up in visitors' browsers.
  if (conn.key.startsWith("sb_secret_")) throw new Problem("App → Data has a secret key. Replace it with the publishable key first.");
  await post(`/v10/projects/${site}/env?upsert=true`, [
    { key: "NEXT_PUBLIC_SUPABASE_URL", value: conn.url, type: "plain", target: [target] },
    { key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", value: conn.key, type: "plain", target: [target] },
  ]);
}

/** Sites with a contact form get the key their emails are sent with. Vercel never shows it again. True when they have one from here. */
async function setMail(site: string, files: SiteFile[]): Promise<boolean> {
  const key = env("RESEND_API_KEY");
  if (!key || !files.some((f) => f.file === "lib/contact-forms.ts")) return false;
  const from = env("FORMS_FROM");
  await post(`/v10/projects/${site}/env?upsert=true`, [
    { key: "RESEND_API_KEY", value: key, type: "sensitive", target: ["preview", "production"] },
    ...(from ? [{ key: "FORMS_FROM", value: from, type: "plain", target: ["preview", "production"] }] : []),
  ]);
  return true;
}

function deploy(site: string, files: SiteFile[], production: boolean, meta: Record<string, string>, framework: "nextjs" | null = "nextjs") {
  return post<Deployment>("/v13/deployments?forceNew=1&skipAutoDetectionConfirmation=1", {
    name: site,
    project: site,
    files: files.map((f) => ("asset" in f ? { file: f.file, sha: f.sha, size: f.size } : { file: f.file, data: f.data })),
    projectSettings: { framework },
    meta,
    ...(production ? { target: "production" } : {}),
  });
}

const STATUS: Record<string, string> = { READY: "ready", ERROR: "failed", CANCELED: "failed", BLOCKED: "failed" };
const failure = (d: Deployment) => (d.readyState === "CANCELED" ? "The build was cancelled in Vercel." : d.errorMessage || "The build failed. Open Vercel to see why.");
/** The address to show: the site's own domain if it has one, else the shortest vercel.app one. */
const address = (d: Deployment) => `https://${[...(d.alias ?? [])].sort((a, b) => Number(a.endsWith(".vercel.app")) - Number(b.endsWith(".vercel.app")) || a.length - b.length)[0] ?? d.url}`;

/** Bring releases that were still building up to date. */
async function refresh(pid: string) {
  const open = await db<Release[]>(
    `/rest/v1/releases?project_id=eq.${pid}&or=(stage_status.eq.building,live_status.eq.building)&select=id,project_id,created_at,stage_id,stage_status,live_id,live_status,live_at`,
  );
  await Promise.all(
    open.map(async (r) => {
      for (const part of ["stage", "live"] as const) {
        const dep = r[`${part}_id`];
        if (r[`${part}_status`] !== "building" || !dep) continue;
        const d = await vercel<Deployment>(`/v13/deployments/${dep}`, { missing: true });
        const status = d ? STATUS[d.readyState] : "failed";
        if (!status) continue;
        await patchRelease(r.id, {
          [`${part}_status`]: status,
          [`${part}_error`]: status === "failed" ? (d ? failure(d) : "It was deleted in Vercel.") : null,
          ...(part === "live" && d && status === "ready" ? { live_url: address(d) } : {}),
        });
      }
    }),
  );
}

// ─── Requests ───

type Caller = { pid: string; uid: string; role: string; auth: string; apikey: string };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function checkFiles(input: unknown): SiteFile[] {
  if (!Array.isArray(input) || !input.length || input.length > 2000) throw new Problem("There is nothing to publish.");
  const seen = new Set<string>();
  return input.map((f) => {
    const file = f?.file;
    if (typeof file !== "string" || !/^[^/\\][^\\]*$/.test(file) || file.split("/").some((p) => p === ".." || p === "." || !p) || seen.has(file)) throw new Problem("A file has a name that can't be published.");
    seen.add(file);
    if (typeof f.data === "string") return { file, data: f.data };
    if (typeof f.asset === "string" && /^[0-9a-f]{40}$/.test(f.sha) && Number.isSafeInteger(f.size) && f.size >= 0) return { file, asset: f.asset, sha: f.sha, size: f.size };
    throw new Problem(`“${file}” can't be published.`);
  });
}

async function projectOf(call: Caller) {
  const [p] = await db<{ name: string; doc: Parameters<typeof setData>[2] }[]>(`/rest/v1/projects?id=eq.${call.pid}&select=name,doc`, call);
  if (!p) throw new Problem("This project isn't available.", 404);
  return p;
}

async function releaseOf<T>(call: Caller, id: unknown, columns: string): Promise<T> {
  if (typeof id !== "string" || !UUID.test(id)) throw new Problem("Unknown release.");
  const [r] = await db<T[]>(`/rest/v1/releases?id=eq.${id}&project_id=eq.${call.pid}&select=${columns}`);
  if (!r) throw new Problem("That release no longer exists.", 404);
  return r;
}

const actions: Record<string, (call: Caller, body: Record<string, unknown>) => Promise<unknown>> = {
  /** Check progress. The releases themselves are read from the database. */
  async refresh(call) {
    if (!env("VERCEL_TOKEN")) return { connected: false };
    await refresh(call.pid);
    return { connected: true };
  },

  async stage(call, body) {
    if (call.role !== "owner" && call.role !== "editor") throw new Problem("You need edit access to publish to staging.", 403);
    const files = checkFiles(body.files);
    const project = await projectOf(call);
    const found = await siteFor(call.pid, project.name);
    const site = found.id;
    await setData(site, files, project.doc, "preview");
    const mail = await setMail(site, files);
    await sendAssets(call, files);
    await holdAddress(call.pid, found);
    const d = await deploy(site, files, false, { studioBuilder: "staging" });
    if (d.target === "production") {
      await vercel(`/v13/deployments/${d.id}`, { method: "DELETE" });
      throw new Problem("Vercel tried to make this staging copy public, so it was removed. Try again.", 502);
    }
    await db("/rest/v1/releases", {
      method: "POST",
      body: { project_id: call.pid, created_by: call.uid, note: String(body.note ?? "").trim().slice(0, 200), files, stage_id: d.id, stage_url: `https://${d.url}` },
    });
    return { ok: true, mail };
  },

  async request(call, body) {
    if (call.role !== "owner" && call.role !== "editor") throw new Problem("You need edit access to ask for approval.", 403);
    const r = await releaseOf<Release>(call, body.release, "id,stage_status");
    if (r.stage_status !== "ready") throw new Problem("Wait until staging is ready.");
    await patchRelease(r.id, { review: "requested", review_by: call.uid, review_note: null });
    return { ok: true };
  },

  async decline(call, body) {
    if (call.role !== "owner") throw new Problem("Only the project's owner or a workspace admin can do that.", 403);
    const r = await releaseOf<Release>(call, body.release, "id");
    await patchRelease(r.id, { review: "declined", review_by: call.uid, review_note: String(body.note ?? "").trim().slice(0, 500) || null });
    return { ok: true };
  },

  async live(call, body) {
    if (call.role !== "owner") throw new Problem("Only the project's owner or a workspace admin can put a site live.", 403);
    const r = await releaseOf<Release & { files: SiteFile[] }>(call, body.release, "id,stage_status,files");
    if (r.stage_status !== "ready") throw new Problem("Wait until staging is ready.");
    await refresh(call.pid);
    const busy = await db<unknown[]>(`/rest/v1/releases?project_id=eq.${call.pid}&live_status=eq.building&select=id`);
    if (busy.length) throw new Problem("Another version is going live right now. Try again when it's done.", 409);
    const project = await projectOf(call);
    const { id: site } = await siteFor(call.pid, project.name);
    await setData(site, r.files, project.doc, "production");
    await sendAssets(call, r.files);
    const d = await deploy(site, r.files, true, { studioBuilder: r.id });
    await patchRelease(r.id, { review: null, live_id: d.id, live_url: null, live_status: "building", live_error: null, live_by: call.uid, live_at: new Date().toISOString() });
    return { ok: true };
  },
};

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  try {
    const auth = req.headers.get("authorization") ?? "";
    const apikey = req.headers.get("apikey") ?? "";
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const pid = body.project;
    const action = typeof body.action === "string" && Object.hasOwn(actions, body.action) ? actions[body.action] : null;
    if (req.method !== "POST" || !action || typeof pid !== "string" || !UUID.test(pid)) throw new Problem("Unknown request.");
    const who = await fetch(`${SB}/auth/v1/user`, { headers: { apikey, authorization: auth } });
    const user = who.ok ? ((await who.json()) as { id?: string }) : null;
    if (!user?.id) throw new Problem("Sign in again.", 401);
    const role = await db<string | null>("/rest/v1/rpc/project_role", { method: "POST", body: { pid }, auth, apikey });
    if (!role) throw new Problem("This project isn't available.", 404);
    return reply(200, await action({ pid, uid: user.id, role, auth, apikey }, body));
  } catch (e) {
    if (e instanceof Problem) return reply(e.status, { error: e.message });
    console.error(e);
    return reply(500, { error: "Publishing stopped unexpectedly. Try again." });
  }
}

Deno.serve(handle);
