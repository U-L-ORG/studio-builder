"use client";

import type { Page } from "@/lib/schema";
import type { Project } from "@/lib/project";
import { MAX_BODY, type Account, type Site, type Team } from "@/lib/vercel/types";
import { siteFiles } from "./publish";

/** Publishing with your own Vercel key, through src/app/api/vercel. The key is only ever sent there, never kept by the page. */

/** The key ran out or was removed. */
export class Disconnected extends Error {}

async function call<T>(action: string, body: Record<string, unknown> = {}): Promise<T> {
  const text = JSON.stringify({ ...body, action });
  if (new Blob([text]).size > MAX_BODY) throw new Error("This site is too large to publish this way. Publish it with the studio account, or use Export.");
  let res: Response;
  try {
    res = await fetch("/api/vercel", { method: "POST", headers: { "content-type": "application/json" }, body: text });
  } catch {
    throw new Error(navigator.onLine ? "The builder couldn't be reached. Try again." : "You're offline. Connect and try again.");
  }
  // Signed-out visitors are sent to the login page.
  if (res.redirected) throw new Error("You're signed out. Sign in again.");
  const data = (await res.json().catch(() => null)) as (T & { error?: string; disconnected?: boolean }) | null;
  if (data?.disconnected) throw new Disconnected(data.error);
  if (!res.ok || !data) throw new Error(data?.error ?? `Publishing didn't respond as expected (${res.status}). Try again.`);
  return data;
}

export const vercelAccount = async () => (await call<{ account: Account | null }>("status")).account;
export const connectVercel = (key: string, team?: string) => call<{ account: Account } | { teams: Team[] }>("connect", { key, team });
export const disconnectVercel = () => call("disconnect");
export const ownSite = (project: string) => call<Site>("list", { project });
export const ownGoLive = (project: string, version: string) => call("live", { project, version });

/** Build the site here and send it to staging on the person's own account. Returns what the compiler warned about. */
export async function ownStage(projectId: string, pages: Page[], project: Project, note: string): Promise<string[]> {
  const { files, warnings } = await siteFiles(pages, project);
  for (const f of files) if ("asset" in f) await call("asset", { project: projectId, asset: f.asset, sha: f.sha });
  await call("stage", { project: projectId, files, note });
  return warnings;
}
