"use client";

import { DEFAULT_PROJECT, parseProject, type Project } from "@/lib/project";
import { PageSchema, type Block } from "@/lib/schema";
import { supabase } from "./browser";
import type { Role } from "./config";
import { listProjects, noFunction } from "./data";

/** Team workspaces: everyone in one can open all its projects. Rules live in supabase/migrations/0004_team_workspaces.sql. */

const fail = (error: { message: string } | null) => {
  if (error) throw new Error(error.message);
};

export type TeamRole = "owner" | "admin" | "editor" | "commenter" | "viewer";
export const TEAM_ROLE_LABELS: Record<TeamRole, string> = { owner: "Owner", admin: "Admin", editor: "Can edit", commenter: "Can comment", viewer: "Can view" };
export const isAdmin = (r: TeamRole | undefined) => r === "owner" || r === "admin";
export const canAdd = (r: TeamRole | undefined) => isAdmin(r) || r === "editor";

export type Workspace = { id: string; name: string; role: TeamRole };
export type Folder = { id: string; workspaceId: string; name: string };
export type HomeProject = {
  id: string;
  name: string;
  role: Role;
  workspaceId: string | null;
  folderId: string | null;
  archived: boolean;
  updatedAt: string;
  viewedAt: string | null;
};
/** `ready` is false while the database is missing the workspaces migration: projects still list, the rest stays hidden. */
export type Home = { ready: boolean; workspaces: Workspace[]; folders: Folder[]; projects: HomeProject[] };

export async function loadHome(): Promise<Home> {
  const sb = supabase();
  // Invites sent to this email before the person first signed in.
  const invites = await sb.rpc("accept_invites");
  if (noFunction(invites.error)) {
    const old = await listProjects();
    return { ready: false, workspaces: [], folders: [], projects: old.map((p) => ({ ...p, workspaceId: null, folderId: null, archived: false, viewedAt: null })) };
  }
  fail(invites.error);
  const { data: auth } = await sb.auth.getUser();
  const [spaces, folders, projects] = await Promise.all([
    sb.from("workspace_members").select("role, workspaces(id, name)").eq("user_id", auth.user?.id ?? ""),
    sb.from("folders").select("id, workspace_id, name").order("name"),
    sb.rpc("my_projects"),
  ]);
  fail(spaces.error ?? folders.error ?? projects.error);
  type Space = { role: TeamRole; workspaces: { id: string; name: string } | null };
  type Row = { id: string; name: string; role: Role; workspace_id: string; folder_id: string | null; archived_at: string | null; updated_at: string; viewed_at: string | null };
  return {
    ready: true,
    workspaces: (spaces.data as unknown as Space[])
      .flatMap((s) => (s.workspaces ? [{ ...s.workspaces, role: s.role }] : []))
      .sort((a, b) => a.name.localeCompare(b.name)),
    folders: (folders.data ?? []).map((f) => ({ id: f.id, workspaceId: f.workspace_id, name: f.name })),
    projects: ((projects.data ?? []) as Row[]).map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      workspaceId: p.workspace_id,
      folderId: p.folder_id,
      archived: !!p.archived_at,
      updatedAt: p.updated_at,
      viewedAt: p.viewed_at,
    })),
  };
}

const rpc = async <T>(name: string, args: Record<string, unknown>): Promise<T> => {
  const { data, error } = await supabase().rpc(name, args);
  fail(error);
  return data as T;
};

/** Updates and deletes that the access rules filter out change nothing and report no error, so check for that. */
const changed = ({ data, error }: { data: unknown[] | null; error: { message: string } | null }) => {
  fail(error);
  if (!data?.length) throw new Error("You don't have access to change that.");
};

export const createWorkspace = (name: string) => rpc<string>("create_workspace", { p_name: name });
export const deleteWorkspace = (ws: string) => rpc<void>("delete_workspace", { ws });
export const renameWorkspace = async (ws: string, name: string) => changed(await supabase().from("workspaces").update({ name }).eq("id", ws).select("id"));

export const createFolder = async (ws: string, name: string) => changed(await supabase().from("folders").insert({ workspace_id: ws, name }).select("id"));
export const renameFolder = async (id: string, name: string) => changed(await supabase().from("folders").update({ name }).eq("id", id).select("id"));
export const deleteFolder = async (id: string) => changed(await supabase().from("folders").delete().eq("id", id).select("id"));

export const renameProject = async (id: string, name: string) => changed(await supabase().from("projects").update({ name }).eq("id", id).select("id"));
export const fileProject = async (id: string, folder: string | null) => changed(await supabase().from("projects").update({ folder_id: folder }).eq("id", id).select("id"));
export const archiveProject = async (id: string, on: boolean) =>
  changed(await supabase().from("projects").update({ archived_at: on ? new Date().toISOString() : null }).eq("id", id).select("id"));
export const moveProject = (id: string, ws: string) => rpc<void>("move_project", { pid: id, ws });

// ─── People ───

export type Teammate = { userId: string; name: string; email: string; role: TeamRole };
export type Team = { people: Teammate[]; invites: { email: string; role: TeamRole }[]; link: { token: string; role: TeamRole } | null };

/** Invites and the link come back empty for people who aren't admins. */
export async function loadTeam(ws: string): Promise<Team> {
  const sb = supabase();
  const [people, invites, link] = await Promise.all([
    sb.from("workspace_members").select("user_id, role, profiles(email, display_name)").eq("workspace_id", ws),
    sb.from("workspace_invites").select("email, role").eq("workspace_id", ws).order("email"),
    sb.from("workspace_links").select("token, role").eq("workspace_id", ws).maybeSingle(),
  ]);
  fail(people.error ?? invites.error ?? link.error);
  type Row = { user_id: string; role: TeamRole; profiles: { email: string | null; display_name: string | null } | null };
  const order = Object.keys(TEAM_ROLE_LABELS);
  return {
    people: (people.data as unknown as Row[])
      .map((r) => ({ userId: r.user_id, role: r.role, email: r.profiles?.email ?? "", name: r.profiles?.display_name || (r.profiles?.email ?? "").split("@")[0] || "Someone" }))
      .sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role) || a.name.localeCompare(b.name)),
    invites: (invites.data ?? []) as Team["invites"],
    link: (link.data as Team["link"]) ?? null,
  };
}

export const inviteToWorkspace = (ws: string, email: string, role: TeamRole) => rpc<"added" | "invited">("invite_to_workspace", { ws, p_email: email, p_role: role });
export const cancelInvite = async (ws: string, email: string) => changed(await supabase().from("workspace_invites").delete().eq("workspace_id", ws).eq("email", email).select("email"));
export const setTeamRole = async (ws: string, user: string, role: TeamRole) =>
  changed(await supabase().from("workspace_members").update({ role }).eq("workspace_id", ws).eq("user_id", user).select("user_id"));
export const removeTeammate = async (ws: string, user: string) => {
  // No rows come back after leaving: the person can no longer see the workspace.
  const { error } = await supabase().from("workspace_members").delete().eq("workspace_id", ws).eq("user_id", user);
  fail(error);
};
export const inviteUrl = (token: string) => `${location.origin}/join/${token}`;
export const setWorkspaceLink = (ws: string, role: TeamRole | null) => rpc<string | null>("set_workspace_link", { ws, p_role: role });
export const joinWorkspace = (token: string) => rpc<string | null>("join_workspace", { p_token: token });

// ─── Thumbnails ───

/** What a card draws: the top of the home page with the project's theme. No database connection, so cards never load site data. */
export async function loadThumb(id: string): Promise<{ project: Project; root: Block } | null> {
  const sb = supabase();
  const [proj, page] = await Promise.all([
    sb.from("projects").select("theme:doc->theme, collections:doc->collections").eq("id", id).maybeSingle(),
    sb.from("pages").select("tree").eq("project_id", id).eq("route", "/").maybeSingle(),
  ]);
  if (!proj.data || !page.data) return null;
  try {
    const d = proj.data as { theme: unknown; collections: unknown };
    const project = parseProject({ ...DEFAULT_PROJECT, theme: d.theme ?? DEFAULT_PROJECT.theme, collections: d.collections ?? [] });
    const { root } = PageSchema.parse({ ...(page.data.tree as object), id, route: "/" });
    return { project, root };
  } catch {
    return null;
  }
}
