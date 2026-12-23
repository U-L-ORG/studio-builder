import type { OutFile, Site, Status, Version } from "./types";
import { post, Problem, type Vercel } from "./api";

/**
 * Publishes a project's site with the builder's key. Server only.
 * Vercel is the only record: the versions are read back from the deployments' labels (`meta`), so nothing is added to the shared
 * database. The studio's own publishing (supabase/functions/publish) is separate and never touched from here.
 */

type Deployment = { id: string; uid?: string; url: string; created: number; readyState?: string; state?: string; target?: string | null; errorMessage?: string | null; meta?: Record<string, string>; alias?: string[]; projectId: string };
type VercelProject = { id: string; name: string; targets?: { production?: Partial<Deployment> | null } | null };
type Connection = { url?: string; key?: string } | null;
export type SiteData = { data?: Record<string, Connection> };

const STATUS: Record<string, Status> = { READY: "ready", ERROR: "failed", CANCELED: "failed", BLOCKED: "failed", DELETED: "failed" };
const statusOf = (d: Deployment): Status => STATUS[d.readyState ?? d.state ?? ""] ?? "building";
const errorOf = (d: Deployment) => (statusOf(d) !== "failed" ? null : (d.readyState ?? d.state) === "CANCELED" ? "The build was cancelled in Vercel." : d.errorMessage || "The build failed. Open Vercel to see why.");
const idOf = (d: Deployment) => d.uid ?? d.id;

/** Ends in the last part of the project's id. The studio's publishing uses the first part, so the two never share a Vercel project. */
const ending = (pid: string) => `-${pid.slice(-8).toLowerCase()}`;
export function siteName(name: string, pid: string) {
  const slug = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 40)
    .replace(/^-+|-+$/g, "");
  return `${slug || "site"}${ending(pid)}`;
}

/** The Vercel project for this site. The builder's project can be renamed, so it is found by the end of its name. */
async function find(vercel: Vercel, pid: string): Promise<VercelProject | null> {
  const res = await vercel<{ projects: VercelProject[] }>(`/v10/projects?search=${ending(pid).slice(1)}&limit=20`);
  const hit = res?.projects.find((p) => p.name.endsWith(ending(pid)));
  return hit ? vercel<VercelProject>(`/v9/projects/${hit.id}`, { missing: true }) : null;
}

async function deployments(vercel: Vercel, site: string, pid: string) {
  const res = await vercel<{ deployments: Deployment[] }>(`/v7/deployments?projectId=${site}&limit=100`);
  return (res?.deployments ?? []).filter((d) => d.meta?.studioProject === pid);
}

/** The address to show: the site's own domain if it has one, else the shortest vercel.app one. */
const address = (d: Deployment) => `https://${[...(d.alias ?? [])].sort((a, b) => Number(a.endsWith(".vercel.app")) - Number(b.endsWith(".vercel.app")) || a.length - b.length)[0] ?? d.url}`;

function toVersions(list: Deployment[]): Version[] {
  const newest = [...list].sort((a, b) => b.created - a.created);
  return newest
    .filter((d) => d.meta?.studioKind === "staging")
    .slice(0, 30)
    .map((d) => {
      const live = newest.find((l) => l.meta?.studioKind === "live" && l.meta.studioFrom === idOf(d));
      return {
        id: idOf(d),
        note: d.meta?.studioNote ?? "",
        by: d.meta?.studioBy ?? "",
        at: d.created,
        url: `https://${d.url}`,
        status: statusOf(d),
        error: errorOf(d),
        live: live ? { status: statusOf(live), error: errorOf(live), at: live.created, by: live.meta?.studioBy ?? "" } : null,
      };
    });
}

export async function readSite(vercel: Vercel, pid: string): Promise<Site> {
  const site = await find(vercel, pid);
  if (!site) return { versions: [], current: null, url: null };
  const list = await deployments(vercel, site.id, pid);
  const now = site.targets?.production?.id;
  const live = list.find((d) => idOf(d) === now && d.meta?.studioKind === "live" && statusOf(d) === "ready");
  const full = live && (await vercel<Deployment>(`/v13/deployments/${idOf(live)}`, { missing: true }));
  return { versions: toVersions(list), current: live?.meta?.studioFrom ?? null, url: live ? address(full || live) : null };
}

/** The addresses of all live sites on this account, by the builder's project id. Vercel sends 100 projects at a time; the newest 500 are read. */
export async function liveAddresses(vercel: Vercel): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  let from: number | null = null;
  for (let i = 0; i < 5; i++) {
    const res: { projects: VercelProject[]; pagination?: { next?: number | null } } | null = await vercel(`/v10/projects?limit=100${from ? `&from=${from}` : ""}`);
    for (const p of res?.projects ?? []) {
      const d = p.targets?.production as Deployment | null | undefined;
      const pid = d?.meta?.studioProject;
      if (d && pid && d.meta?.studioKind === "live" && statusOf(d) === "ready" && (d.alias?.length || d.url)) found.set(pid, address(d));
    }
    from = res?.pagination?.next ?? null;
    if (!from) break;
  }
  return found;
}

/** Sites with tables or forms read their own database: Dev for staging, Prod for the live site. */
async function setData(vercel: Vercel, site: string, doc: SiteData, target: "preview" | "production") {
  const live = target === "production";
  const conn = doc.data?.[live ? "prod" : "dev"];
  if (!conn?.url || !conn.key) throw new Problem(`This site has a table or form, but no ${live ? "Prod" : "Dev"} database. Connect one in the Data panel first.`);
  // These values end up in visitors' browsers.
  if (conn.key.startsWith("sb_secret_")) throw new Problem("The Data panel has a secret key. Replace it with the publishable key first.");
  await post(vercel, `/v10/projects/${site}/env?upsert=true`, [
    { key: "NEXT_PUBLIC_SUPABASE_URL", value: conn.url, type: "plain", target: [target] },
    { key: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", value: conn.key, type: "plain", target: [target] },
  ]);
}

/** Sites with a contact form get the key their emails are sent with. Vercel never shows it again. True when they have one from here. */
async function setMail(vercel: Vercel, site: string, files: OutFile[], mail: Mail): Promise<boolean> {
  if (!mail || !files.some((f) => f.file === "lib/contact-forms.ts")) return false;
  await post(vercel, `/v10/projects/${site}/env?upsert=true`, [
    { key: "RESEND_API_KEY", value: mail.key, type: "sensitive", target: ["preview", "production"] },
    ...(mail.from ? [{ key: "FORMS_FROM", value: mail.from, type: "plain", target: ["preview", "production"] }] : []),
  ]);
  return true;
}

const deploy = (vercel: Vercel, site: string, body: Record<string, unknown>) =>
  post<Deployment>(vercel, "/v13/deployments?forceNew=1&skipAutoDetectionConfirmation=1", { name: site, project: site, ...body });

const HOLD = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Not published yet</title><style>:root{color-scheme:light dark}body{font:16px system-ui;display:grid;place-items:center;min-height:90vh}</style><p>This site isn't published yet.</p></html>`;

export function checkFiles(input: unknown): OutFile[] {
  if (!Array.isArray(input) || !input.length || input.length > 2000) throw new Problem("There is nothing to publish.");
  const seen = new Set<string>();
  return input.map((f) => {
    const file = f?.file;
    if (typeof file !== "string" || /^\/|\\/.test(file) || file.split("/").some((p) => p === ".." || p === "." || !p) || seen.has(file)) throw new Problem("A file has a name that can't be published.");
    seen.add(file);
    if (typeof f.data === "string") return { file, data: f.data };
    if (typeof f.asset === "string" && isSha(f.sha) && Number.isSafeInteger(f.size) && f.size >= 0) return { file, asset: f.asset, sha: f.sha, size: f.size };
    throw new Problem(`“${file}” can't be published.`);
  });
}
export const isSha = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f]{40}$/.test(v);

/** Send one upload. Vercel checks it against its SHA-1. */
export const sendFile = (vercel: Vercel, sha: string, body: ArrayBuffer) =>
  vercel("/v2/files", { method: "POST", body, headers: { "content-type": "application/octet-stream", "x-vercel-digest": sha } });

type Mail = { key: string; from: string } | null;
type Who = { pid: string; user: string };

export async function stage(vercel: Vercel, who: Who, project: { name: string; doc: SiteData }, files: OutFile[], note: string, mail: Mail = null): Promise<{ mail: boolean }> {
  const known = await find(vercel, who.pid);
  const site = known ?? (await post<VercelProject>(vercel, "/v11/projects", { name: siteName(project.name, who.pid), framework: "nextjs" }));
  const hasData = files.some((f) => f.file === "lib/data.ts");
  if (hasData) await setData(vercel, site.id, project.doc, "preview");
  const mailed = await setMail(vercel, site.id, files, mail);
  // Vercel puts a project's first deployment on its public address, whatever is asked for. So a new site starts with a blank page there.
  if (!site.targets?.production && !(known && (await deployments(vercel, site.id, who.pid)).some((d) => d.meta?.studioKind === "live")))
    await deploy(vercel, site.id, { files: [{ file: "index.html", data: HOLD }], projectSettings: { framework: null }, target: "production", meta: { studioProject: who.pid, studioKind: "placeholder" } });
  const d = await deploy(vercel, site.id, {
    files: files.map((f) => ("asset" in f ? { file: f.file, sha: f.sha, size: f.size } : f)),
    projectSettings: { framework: "nextjs" },
    meta: { studioProject: who.pid, studioKind: "staging", studioBy: who.user, studioNote: note.trim().slice(0, 200), studioData: hasData ? "yes" : "no" },
  });
  if (d.target === "production") {
    await vercel(`/v13/deployments/${idOf(d)}`, { method: "DELETE" });
    throw new Problem("Vercel tried to make this staging copy public, so it was removed. Try again.", 502);
  }
  return { mail: mailed };
}

/** Build a staged version again for the public address, from the files Vercel has of it. */
export async function goLive(vercel: Vercel, who: Who, project: { doc: SiteData }, version: unknown) {
  const site = await find(vercel, who.pid);
  const list = site ? await deployments(vercel, site.id, who.pid) : [];
  const from = list.find((d) => idOf(d) === version && d.meta?.studioKind === "staging");
  if (!site || !from) throw new Problem("That version is no longer in Vercel. Publish to staging again.", 404);
  if (statusOf(from) !== "ready") throw new Problem("Wait until staging is ready.");
  if (list.some((d) => d.meta?.studioKind === "live" && statusOf(d) === "building")) throw new Problem("Another version is going live right now. Try again when it's done.", 409);
  if (from.meta?.studioData === "yes") await setData(vercel, site.id, project.doc, "production");
  await deploy(vercel, site.id, {
    deploymentId: idOf(from),
    target: "production",
    projectSettings: { framework: "nextjs" },
    meta: { studioProject: who.pid, studioKind: "live", studioBy: who.user, studioFrom: idOf(from) },
  });
}
