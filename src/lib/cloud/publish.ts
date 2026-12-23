"use client";

import { create } from "zustand";
import type { Project } from "@/lib/project";
import type { Page } from "@/lib/schema";
import type { OutFile } from "@/lib/vercel/types";
import { CONTACT_WARNING } from "@/lib/contact-form";
import { supabase } from "./browser";

/**
 * Publishing a project to Vercel. The work and the checks on who may do what happen in
 * supabase/functions/publish; this only asks it, and reads the result from `releases`.
 */

type Status = "building" | "ready" | "failed";
export type Release = {
  id: string;
  note: string;
  created_by: string | null;
  created_at: string;
  stage_url: string;
  stage_status: Status;
  stage_error: string | null;
  review: "requested" | "declined" | null;
  review_by: string | null;
  review_note: string | null;
  live_url: string | null;
  live_status: Status | null;
  live_error: string | null;
  live_by: string | null;
  live_at: string | null;
};
const COLUMNS = "id, note, created_by, created_at, stage_url, stage_status, stage_error, review, review_by, review_note, live_url, live_status, live_error, live_by, live_at";

/** What still has to be set up: the database tables, the function, or the Vercel token. */
export type Setup = "database" | "function" | "token" | null;

type PublishState = {
  projectId: string | null;
  list: Release[];
  loaded: boolean;
  setup: Setup;
  error: string | null;
  /** Read the releases from the database. */
  load: (projectId: string) => Promise<void>;
  /** Ask Vercel about builds in progress, then load. */
  refresh: (projectId: string) => Promise<void>;
};

class NotDeployed extends Error {}

async function call(projectId: string, action: string, body: Record<string, unknown> = {}): Promise<{ connected?: boolean; mail?: boolean }> {
  const { data, error } = await supabase().functions.invoke("publish", { body: { ...body, project: projectId, action } });
  if (!error) return data;
  const res = (error as { context?: unknown }).context;
  if (res instanceof Response) {
    const said = (await res.json().catch(() => null)) as { error?: string } | null;
    if (said?.error) throw new Error(said.error);
    if (res.status === 404) throw new NotDeployed();
    throw new Error(`Publishing didn't respond as expected (${res.status}). Try again.`);
  }
  // The browser gets no answer at all from a function that isn't there.
  throw navigator.onLine ? new NotDeployed() : new Error("You're offline. Connect and try again.");
}

export const usePublish = create<PublishState>((set, get) => ({
  projectId: null,
  list: [],
  loaded: false,
  setup: null,
  error: null,
  load: async (projectId) => {
    if (get().projectId !== projectId) set({ projectId, list: [], loaded: false, setup: null, error: null });
    const { data, error } = await supabase().from("releases").select(COLUMNS).eq("project_id", projectId).order("created_at", { ascending: false }).limit(30);
    if (get().projectId !== projectId) return;
    if (error) {
      const missing = error.code === "PGRST205" || error.code === "42P01";
      set({ loaded: true, setup: missing ? "database" : null, error: missing ? null : `Releases couldn't be loaded: ${error.message}` });
    } else set((s) => ({ loaded: true, list: data as Release[], error: null, setup: s.setup === "database" ? null : s.setup }));
  },
  refresh: async (projectId) => {
    let setup: Setup = null;
    let failed: string | null = null;
    try {
      if ((await call(projectId, "refresh")).connected === false) setup = "token";
    } catch (e) {
      if (e instanceof NotDeployed) setup = "function";
      else failed = (e as Error).message;
    }
    await get().load(projectId);
    if (get().projectId === projectId && get().setup !== "database") set((s) => ({ setup, error: s.error ?? failed }));
  },
}));

/** The release visitors see now: the last one that went live. */
export const liveRelease = (list: Release[]) =>
  list.filter((r) => r.live_status === "ready").sort((a, b) => (b.live_at ?? "").localeCompare(a.live_at ?? ""))[0] ?? null;
/** The address of every live site this person can see, by project. Empty while publishing isn't set up. */
export async function liveSites(): Promise<Record<string, string>> {
  const { data, error } = await supabase().from("releases").select("project_id, live_url").eq("live_status", "ready").not("live_url", "is", null).order("live_at", { ascending: true });
  if (error) throw new Error(error.message);
  // Oldest first, so the latest one to go live is kept.
  return Object.fromEntries((data ?? []).map((r) => [r.project_id as string, r.live_url as string]));
}
export const siteHost = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "");
export const isBuilding = (r: Release) => r.stage_status === "building" || r.live_status === "building";

const sha1 = async (b: Blob) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", await b.arrayBuffer()))].map((x) => x.toString(16).padStart(2, "0")).join("");

/** Build the site here. Uploads are named by id and SHA-1: whoever publishes copies them from storage and checks them against it. */
export async function siteFiles(pages: Page[], project: Project): Promise<{ files: OutFile[]; warnings: string[] }> {
  // Loaded on demand, like Export: the compiler isn't needed until someone publishes.
  const [{ buildSite }, { DATA_WARNING }] = await Promise.all([import("@/lib/export/download"), import("@/lib/export/compile")]);
  const site = await buildSite(pages, project);
  const files: OutFile[] = site.files.map((f) => ({ file: f.path, data: f.data }));
  for (const a of site.assets) files.push({ file: a.path, asset: a.id, sha: await sha1(a.blob), size: a.blob.size });
  return { files, warnings: site.warnings.filter((w) => w !== DATA_WARNING) };
}

/** Publishing says whether it gave the site its email key; then there is nothing left to set. */
export const withoutMailNote = (warnings: string[], mail?: boolean) => (mail ? warnings.filter((w) => w !== CONTACT_WARNING) : warnings);

/** Build the site and send it to staging. Returns what the compiler warned about. */
export async function publishToStaging(projectId: string, pages: Page[], project: Project, note: string): Promise<string[]> {
  const { files, warnings } = await siteFiles(pages, project);
  const { mail } = await call(projectId, "stage", { files, note });
  return withoutMailNote(warnings, mail);
}

export const requestApproval = (projectId: string, release: string) => call(projectId, "request", { release });
export const declineRelease = (projectId: string, release: string, note: string) => call(projectId, "decline", { release, note });
export const goLive = (projectId: string, release: string) => call(projectId, "live", { release });
