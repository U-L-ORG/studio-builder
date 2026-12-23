"use client";

import type { Page } from "@/lib/schema";
import type { Project } from "@/lib/project";
import { MAX_BODY, type OwnSite, type Site } from "@/lib/vercel/types";
import { siteFiles, withoutMailNote } from "./publish";

/** Publishing with the builder's own Vercel key, through src/app/api/vercel. The key stays on the server. */

async function call<T>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const text = JSON.stringify({ ...body, action });
  if (new Blob([text]).size > MAX_BODY) throw new Error("This site is too large to publish this way. Use Export instead.");
  let res: Response;
  try {
    res = await fetch("/api/vercel", { method: "POST", headers: { "content-type": "application/json" }, body: text });
  } catch {
    throw new Error(navigator.onLine ? "The builder couldn't be reached. Try again." : "You're offline. Connect and try again.");
  }
  // Signed-out visitors are sent to the login page.
  if (res.redirected) throw new Error("You're signed out. Sign in again.");
  const data = (await res.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!res.ok || !data) throw new Error(data?.error ?? `Publishing didn't respond as expected (${res.status}). Try again.`);
  return data;
}

/** Is there a key in PUBLISH_VERCEL_KEY? */
export const hasOwnKey = async () => (await call<{ on: boolean }>("status")).on;
export const ownSite = (project: string) => call<OwnSite>("list", { project });
/** Addresses of the live sites published with the key, by project. Empty without a key. */
export const ownSites = async () => ((await hasOwnKey()) ? (await call<{ sites: Record<string, string> }>("sites")).sites : {});
export const ownBuilding = (site: Site | null) => !!site?.versions.some((v) => v.status === "building" || v.live?.status === "building");
export const ownGoLive = (project: string, version: string) => call("live", { project, version });

/** Build the site here and send it to staging Returns what the compiler warned about. */
export async function ownStage(projectId: string, pages: Page[], project: Project, note: string): Promise<string[]> {
  const { files, warnings } = await siteFiles(pages, project);
  for (const f of files) if ("asset" in f) await call("asset", { project: projectId, asset: f.asset, sha: f.sha });
  const { mail } = await call<{ mail?: boolean }>("stage", { project: projectId, files, note });
  return withoutMailNote(warnings, mail);
}
