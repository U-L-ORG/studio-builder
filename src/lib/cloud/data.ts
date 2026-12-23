"use client";

import type { SiteTemplate } from "@/lib/templates";
import { DEFAULT_PROJECT, parseProject, type Project } from "@/lib/project";
import { PageSchema, type Block, type Page } from "@/lib/schema";
import { emptyRoot } from "@/lib/blocks";
import { withNewIds, type ProjectBundle } from "@/lib/project-file";
import type { PageBackend, PageMeta } from "@/lib/pages";
import type { AssetBackend, AssetMeta } from "@/lib/assets";
import type { Version, VersionBackend } from "@/store/versions";
import { supabase } from "./browser";
import type { Role } from "./config";
import { isTestAccount } from "./test-account";

/** Reads and writes for the signed-in editor. Access is enforced by the database (supabase/migrations). */

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

/** The database doesn't have this function yet (a migration is missing). */
export const noFunction = (error: { code?: string } | null) => error?.code === "PGRST202";

export type ProjectSummary = { id: string; name: string; role: Role; updatedAt: string };
/** via: "workspace" when they can open the project because they are in its workspace. */
export type Member = { userId: string; email: string; name: string; role: Role; via: "project" | "workspace" };
/** test: a login shared with friends, see lib/cloud/test-account.ts. */
export type Me = { id: string; email: string; name: string; test: boolean };

export async function currentUser(): Promise<Me | null> {
  const { data } = await supabase().auth.getUser();
  const u = data.user;
  if (!u) return null;
  const { data: p } = await supabase().from("profiles").select("display_name").eq("id", u.id).maybeSingle();
  return { id: u.id, email: u.email ?? "", name: p?.display_name || (u.email ?? "").split("@")[0], test: isTestAccount(u) };
}

export async function signOut() {
  // Signing out normally ends the account's log-ins everywhere, which would throw out everyone else on a shared one.
  const { data } = await supabase().auth.getSession();
  await supabase().auth.signOut({ scope: isTestAccount(data.session?.user) ? "local" : "global" });
}

export async function listProjects(): Promise<ProjectSummary[]> {
  const me = await currentUser();
  if (!me) return [];
  const { data, error } = await supabase()
    .from("project_members")
    .select("role, projects(id, name, updated_at)")
    .eq("user_id", me.id);
  fail(error);
  type Row = { role: Role; projects: { id: string; name: string; updated_at: string } | null };
  return ((data ?? []) as unknown as Row[])
    .filter((r) => r.projects)
    .map((r) => ({ id: r.projects!.id, name: r.projects!.name, role: r.role, updatedAt: r.projects!.updated_at }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

/** `tpl`: a starter template; its theme and pages are used instead of a blank Home. */
export async function createProject(name: string, workspaceId?: string, folderId?: string | null, tpl?: SiteTemplate | null): Promise<string> {
  const doc: Project = { ...DEFAULT_PROJECT, settings: { ...DEFAULT_PROJECT.settings, name }, ...(tpl ? { theme: structuredClone(tpl.theme) } : {}) };
  const [home, ...rest] = tpl?.pages ?? [];
  const page: Omit<Page, "id"> = { name: "Home", route: "/", access: "public", roles: [], root: home ? home.build() : emptyRoot() };
  const { data, error } = await supabase().rpc("create_project", { p_name: name, p_doc: doc, p_tree: page, ...(workspaceId ? { p_workspace: workspaceId, p_folder: folderId ?? null } : {}) });
  fail(error);
  const id = data as string;
  const pages = pageBackend(id);
  for (const p of rest) await pages.create({ name: p.name, route: p.route, access: "public", roles: [], root: p.build() });
  return id;
}

/**
 * Make a new project from an exported zip (lib/project-file.ts). Pages and uploads get new ids, as the original
 * project may still be here. Its name says it isn't finished until everything is in; a failed or
 * cancelled import is removed.
 */
export async function importProject(
  bundle: ProjectBundle,
  { name, workspaceId, folderId, signal, onProgress }: { name: string; workspaceId?: string; folderId?: string | null; signal?: AbortSignal; onProgress?: (done: number, total: number) => void },
): Promise<string> {
  const id = await createProject(`${name} (importing)`, workspaceId, folderId);
  try {
    const { data: home, error } = await supabase().from("pages").select("id").eq("project_id", id).eq("route", "/").single();
    fail(error);
    const main = bundle.pages.find((p) => p.route === "/")!;
    const pageIds = new Map(bundle.pages.map((p) => [p.id, p === main ? (home!.id as string) : crypto.randomUUID()]));
    const assetIds = new Map(bundle.assets.map((a) => [a.id, `a_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`]));

    // One at a time and oldest first, so the Assets panel keeps its order.
    const files = assetBackend(id);
    const assets = [...bundle.assets].sort((a, b) => a.createdAt - b.createdAt);
    for (const [i, { read, ...meta }] of assets.entries()) {
      signal?.throwIfAborted();
      onProgress?.(i, assets.length);
      const file = new File([(await read()) as BlobPart], meta.name, { type: meta.type });
      await files.upload(assetIds.get(meta.id)!, file, meta).catch((e) => {
        throw new Error(`“${meta.name}” couldn't be uploaded: ${(e as Error).message}`);
      });
    }
    signal?.throwIfAborted();
    onProgress?.(assets.length, assets.length);

    const pages = bundle.pages.map((p) => ({ ...p, id: pageIds.get(p.id)!, root: withNewIds(p.root, pageIds, assetIds) }));
    await savePage(pages.find((p) => p.route === "/")!);
    const rest = pages.filter((p) => p.route !== "/");
    if (rest.length) fail((await supabase().from("pages").insert(rest.map((p) => ({ id: p.id, project_id: id, route: p.route, tree: p })))).error);
    const project = withNewIds(bundle.project, pageIds, assetIds);
    await saveProject(id, { ...project, settings: { ...project.settings, name } }, name);
    signal?.throwIfAborted();
    return id;
  } catch (e) {
    await deleteProject(id).catch(() => {});
    throw e;
  }
}

/** Everything a copy needs, as saved in the database. Unlike opening a project, it stops at anything it can't read, so a copy is never missing parts. */
async function readSaved(id: string): Promise<ProjectBundle> {
  const files = assetBackend(id);
  const [proj, rows, assets] = await Promise.all([
    supabase().from("projects").select("name, doc").eq("id", id).maybeSingle(),
    supabase().from("pages").select("id, route, tree").eq("project_id", id),
    files.list(),
  ]);
  fail(proj.error ?? rows.error);
  if (!proj.data) throw new Error("It no longer exists, or you can't open it any more.");
  let project: Project;
  let pages: Page[];
  try {
    project = parseProject({ ...DEFAULT_PROJECT, ...(proj.data.doc as object) });
    pages = (rows.data ?? []).map((r) => PageSchema.parse({ ...(r.tree as object), id: r.id, route: r.route }));
  } catch {
    throw new Error("Some of it couldn't be read. Open it to see which page has a problem.");
  }
  if (!pages.some((p) => p.route === "/")) throw new Error("It has no home page yet. Open it once, then try again.");
  const read = (a: AssetMeta) => async () => {
    const file = await files.get(a.id);
    if (!file) throw new Error(`“${a.name}” couldn't be read. Try again, or remove it from the project's assets.`);
    return new Uint8Array(await file.blob.arrayBuffer());
  };
  return { project, pages, assets: assets.map((a) => ({ ...a, read: read(a) })), missing: [] };
}

/** Make an independent copy of a project, in any workspace this person can add to. */
export async function copyProject(id: string, to: Parameters<typeof importProject>[1]): Promise<string> {
  const saved = await readSaved(id);
  to.signal?.throwIfAborted();
  // The address belongs to the original's site: search engines would be told the copy is that site.
  const project = { ...saved.project, settings: { ...saved.project.settings, siteUrl: "" } };
  return importProject({ ...saved, project }, to);
}

export async function deleteProject(id: string) {
  // Files aren't removed with the project's rows, so delete them first.
  const { data: files } = await supabase().from("assets").select("path").eq("project_id", id);
  const paths = (files ?? []).map((f) => f.path as string);
  for (let i = 0; i < paths.length; i += 100) await supabase().storage.from("assets").remove(paths.slice(i, i + 100));
  const { error } = await supabase().from("projects").delete().eq("id", id);
  fail(error);
}

export type LoadedProject = {
  id: string;
  role: Role;
  linkRole: Role | null;
  project: Project;
  pages: PageMeta[];
  /** Set when the stored project couldn't be read and defaults were used. */
  warning: string | null;
};

/** Load a project, joining it first if it is shared by link. Null = no access (or it doesn't exist). */
export async function loadProject(id: string): Promise<LoadedProject | null> {
  const sb = supabase();
  const { data: role, error: joinError } = await sb.rpc("join_project", { pid: id });
  if (joinError) {
    // A malformed id is the same as a missing project to the person opening it.
    if (/uuid/i.test(joinError.message)) return null;
    throw new Error(joinError.message);
  }
  if (!role) return null;
  const backend = pageBackend(id);
  const [{ data: proj, error }, found] = await Promise.all([sb.from("projects").select("id, name, doc, link_role").eq("id", id).single(), backend.list()]);
  fail(error);
  let pages = found;
  let warning: string | null = null;
  let project: Project;
  try {
    project = parseProject({ ...DEFAULT_PROJECT, ...(proj!.doc as object) });
  } catch {
    project = DEFAULT_PROJECT;
    warning = "The project's theme and settings couldn't be read, so defaults are shown. Nothing is overwritten until you change something.";
  }
  project = { ...project, settings: { ...project.settings, name: proj!.name } };
  if (!pages.some((p) => p.route === "/")) {
    // Older project without a home page: create it (editors only).
    await backend.create({ name: "Home", route: "/", access: "public", roles: [], root: emptyRoot() });
    pages = await backend.list();
  }
  return { id, role: role as Role, linkRole: (proj!.link_role as Role | null) ?? null, project, pages, warning };
}

/** The project's pages in the database. A page's address is its row's route; its name is kept in the tree. */
export function pageBackend(projectId: string): PageBackend {
  const pages = () => supabase().from("pages");
  const read = async (id: string) => {
    const { data, error } = await pages().select("id, route, tree").eq("id", id).eq("project_id", projectId).maybeSingle();
    fail(error);
    if (!data) throw new Error("That page no longer exists.");
    return data as { id: string; route: string; tree: object };
  };
  return {
    list: async () => {
      const { data, error } = await pages().select("id, route, name:tree->>name").eq("project_id", projectId).order("route");
      fail(error);
      return ((data ?? []) as unknown as { id: string; route: string; name: string | null }[]).map((p) => ({ id: p.id, route: p.route, name: p.name ?? "" }));
    },
    load: async (id) => {
      const row = await read(id);
      try {
        return { page: PageSchema.parse({ ...row.tree, id: row.id, route: row.route }), warning: null };
      } catch {
        const page: Page = { id: row.id, name: "", route: row.route, access: "public", roles: [], root: emptyRoot() };
        return { page, warning: "This page couldn't be read, so it opened blank. Restore a version from History to get it back." };
      }
    },
    create: async (p) => {
      const { data, error } = await pages().insert({ project_id: projectId, route: p.route, tree: p }).select("id").single();
      fail(error);
      return { ...p, id: data!.id };
    },
    update: async (id, patch) => {
      const row = await read(id);
      fail((await pages().update({ route: patch.route, tree: { ...row.tree, ...patch } }).eq("id", id)).error);
    },
    remove: async (id) => fail((await pages().delete().eq("id", id).eq("project_id", projectId)).error),
  };
}

export async function savePage(page: Page) {
  const { error } = await supabase().from("pages").update({ tree: page, updated_at: new Date().toISOString() }).eq("id", page.id);
  fail(error);
}

/** Save the project. `name` only when it was changed here: it can also be renamed on the projects page. Returns the saved name. */
export async function saveProject(id: string, project: Project, name?: string): Promise<string> {
  const { data, error } = await supabase().from("projects").update({ doc: project, ...(name === undefined ? {} : { name }) }).eq("id", id).select("name").maybeSingle();
  fail(error);
  if (!data) throw new Error("You don't have access to change that.");
  return data.name as string;
}

/** The project's name as saved now. Null when it can't be read. */
export async function savedName(id: string): Promise<string | null> {
  const { data } = await supabase().from("projects").select("name").eq("id", id).maybeSingle();
  return (data?.name as string | undefined) ?? null;
}

// ─── Sharing ────────────────────────────────────────────────────────────────

export async function listMembers(projectId: string): Promise<Member[]> {
  type Row = { user_id: string; role: Role; via?: "project" | "workspace"; profiles: { email: string | null; display_name: string | null } | null };
  let data: unknown;
  const people = await supabase().rpc("project_people", { pid: projectId });
  if (people.error && !noFunction(people.error)) fail(people.error);
  if (!people.error) {
    data = (people.data as { user_id: string; role: Role; via: "project" | "workspace"; email: string | null; display_name: string | null }[]).map((r) => ({ ...r, profiles: r }));
  } else {
    // Database without 0004_team_workspaces.sql.
    const direct = await supabase().from("project_members").select("user_id, role, profiles(email, display_name)").eq("project_id", projectId);
    fail(direct.error);
    data = direct.data;
  }
  const order: Role[] = ["owner", "editor", "commenter", "viewer"];
  return ((data ?? []) as unknown as Row[])
    .map((r) => ({
      userId: r.user_id,
      via: r.via ?? "project",
      role: r.role,
      email: r.profiles?.email ?? "",
      name: r.profiles?.display_name || (r.profiles?.email ?? "").split("@")[0] || "Someone",
    }))
    .sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role) || a.name.localeCompare(b.name));
}

export async function shareProject(projectId: string, email: string, role: Role) {
  const { error } = await supabase().rpc("share_project", { pid: projectId, p_email: email, p_role: role });
  fail(error);
}

export async function setMemberRole(projectId: string, userId: string, role: Role) {
  const { error } = await supabase().from("project_members").update({ role }).eq("project_id", projectId).eq("user_id", userId);
  fail(error);
}

export async function removeMember(projectId: string, userId: string) {
  const { error } = await supabase().from("project_members").delete().eq("project_id", projectId).eq("user_id", userId);
  fail(error);
}

export async function setLinkRole(projectId: string, role: Role | null) {
  const { error } = await supabase().from("projects").update({ link_role: role }).eq("id", projectId);
  fail(error);
}

// ─── Comments ───────────────────────────────────────────────────────────────

export type Comment = {
  id: string;
  blockId: string | null;
  parentId: string | null;
  authorId: string;
  body: string;
  resolved: boolean;
  createdAt: string;
};

export async function listComments(pageId: string): Promise<Comment[]> {
  const { data, error } = await supabase()
    .from("comments")
    .select("id, block_id, parent_id, author_id, body, resolved, created_at")
    .eq("page_id", pageId)
    .order("created_at");
  fail(error);
  return (data ?? []).map((c) => ({
    id: c.id,
    blockId: c.block_id,
    parentId: c.parent_id,
    authorId: c.author_id,
    body: c.body,
    resolved: c.resolved,
    createdAt: c.created_at,
  }));
}

export async function addComment(projectId: string, pageId: string, c: { blockId: string | null; parentId: string | null; body: string }) {
  const { error } = await supabase()
    .from("comments")
    .insert({ project_id: projectId, page_id: pageId, block_id: c.blockId, parent_id: c.parentId, body: c.body });
  fail(error);
}

export async function setResolved(id: string, resolved: boolean) {
  const { error } = await supabase().from("comments").update({ resolved }).eq("id", id);
  fail(error);
}

export async function deleteComment(id: string) {
  const { error } = await supabase().from("comments").delete().eq("id", id);
  fail(error);
}

// ─── Versions and files ─────────────────────────────────────────────────────

export function versionBackend(pageId: string): VersionBackend {
  const sb = supabase();
  type Row = { id: string; created_at: string; label: string; auto: boolean; tree: unknown };
  const toVersion = (r: Row): Version[] => {
    try {
      return [{ id: r.id, at: Date.parse(r.created_at), label: r.label, auto: r.auto, root: PageSchema.parse(r.tree).root }];
    } catch {
      return [];
    }
  };
  return {
    list: async () => {
      const { data, error } = await sb
        .from("page_versions")
        .select("id, created_at, label, auto, tree")
        .eq("page_id", pageId)
        .order("created_at", { ascending: false })
        .limit(100);
      fail(error);
      return ((data ?? []) as Row[]).flatMap(toVersion);
    },
    insert: async (v) => {
      const tree: Omit<Page, "id"> & { id: string } = { id: pageId, name: "", route: "/", access: "public", roles: [], root: v.root as Block };
      const { data, error } = await sb
        .from("page_versions")
        .insert({ page_id: pageId, tree, label: v.label, auto: v.auto })
        .select("id, created_at, label, auto, tree")
        .single();
      fail(error);
      const [saved] = toVersion(data as Row);
      if (!saved) throw new Error("The saved version couldn't be read back.");
      return saved;
    },
    remove: async (id) => fail((await sb.from("page_versions").delete().eq("id", id)).error),
    rename: async (id, label) => fail((await sb.from("page_versions").update({ label, auto: false }).eq("id", id)).error),
  };
}

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
};

/** Shows files of any project this person can open, for thumbnails. Read only. */
export function anyAssetBackend(): AssetBackend {
  const sb = supabase();
  const links = new Map<string, Promise<string | null>>();
  const no = async () => {
    throw new Error("Open the project to change its files.");
  };
  return {
    upload: no,
    remove: no,
    list: async () => [],
    get: async () => null,
    url: (id) => {
      const hit = links.get(id);
      if (hit) return hit;
      const link = (async () => {
        const { data } = await sb.from("assets").select("path").eq("id", id).maybeSingle();
        if (!data) return null;
        const signed = await sb.storage.from("assets").createSignedUrl(data.path, 6 * 3600);
        return signed.data?.signedUrl ?? null;
      })();
      links.set(id, link);
      return link;
    },
  };
}

export function assetBackend(projectId: string): AssetBackend {
  const sb = supabase();
  const bucket = () => sb.storage.from("assets");
  const paths = new Map<string, string>();
  const links = new Map<string, { url: string; until: number }>();
  type Row = { id: string; path: string; name: string; type: string; size: number; width: number | null; height: number | null; created_at: string };
  const toMeta = (r: Row): AssetMeta => ({
    id: r.id,
    name: r.name,
    type: r.type,
    size: r.size,
    createdAt: Date.parse(r.created_at),
    width: r.width ?? undefined,
    height: r.height ?? undefined,
  });
  const pathOf = async (id: string) => {
    const hit = paths.get(id);
    if (hit) return hit;
    const { data } = await sb.from("assets").select("path").eq("id", id).eq("project_id", projectId).maybeSingle();
    if (data?.path) paths.set(id, data.path);
    return data?.path ?? null;
  };
  return {
    upload: async (id, file, meta) => {
      const ext = EXT[file.type] ?? "bin";
      const path = `${projectId}/${id}.${ext}`;
      const up = await bucket().upload(path, file, { contentType: file.type, upsert: false });
      fail(up.error);
      const { error } = await sb.from("assets").insert({
        id,
        project_id: projectId,
        path,
        name: meta.name,
        type: meta.type,
        size: meta.size,
        width: meta.width ?? null,
        height: meta.height ?? null,
      });
      if (error) {
        await bucket().remove([path]);
        fail(error);
      }
      paths.set(id, path);
    },
    list: async () => {
      const { data, error } = await sb
        .from("assets")
        .select("id, path, name, type, size, width, height, created_at")
        .eq("project_id", projectId)
        .order("created_at", { ascending: false });
      fail(error);
      return ((data ?? []) as Row[]).map((r) => {
        paths.set(r.id, r.path);
        return toMeta(r);
      });
    },
    remove: async (id) => {
      const path = await pathOf(id);
      if (path) fail((await bucket().remove([path])).error);
      fail((await sb.from("assets").delete().eq("id", id).eq("project_id", projectId)).error);
      paths.delete(id);
      links.delete(id);
    },
    get: async (id) => {
      const { data } = await sb
        .from("assets")
        .select("id, path, name, type, size, width, height, created_at")
        .eq("id", id)
        .eq("project_id", projectId)
        .maybeSingle();
      if (!data) return null;
      const file = await bucket().download((data as Row).path);
      if (file.error || !file.data) return null;
      return { ...toMeta(data as Row), blob: file.data };
    },
    url: async (id) => {
      const hit = links.get(id);
      if (hit && hit.until > Date.now()) return hit.url;
      const path = await pathOf(id);
      if (!path) return null;
      // Private bucket: short-lived signed links, renewed before they expire.
      const { data, error } = await bucket().createSignedUrl(path, 6 * 3600);
      if (error || !data) return null;
      links.set(id, { url: data.signedUrl, until: Date.now() + 5 * 3600 * 1000 });
      return data.signedUrl;
    },
  };
}
