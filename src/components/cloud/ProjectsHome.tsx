"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { setAssetBackend } from "@/lib/assets";
import { TemplateGallery } from "@/components/editor/TemplateGallery";
import type { SiteTemplate } from "@/lib/templates";
import { ROLE_LABELS, canEdit } from "@/lib/cloud/config";
import { anyAssetBackend, createProject, currentUser, deleteProject, signOut, type Me } from "@/lib/cloud/data";
import {
  archiveProject,
  canAdd,
  createFolder,
  createWorkspace,
  deleteFolder,
  fileProject,
  inviteUrl,
  isAdmin,
  loadHome,
  loadTeam,
  moveProject,
  renameFolder,
  renameProject,
  type Folder,
  type Home,
  type HomeProject,
} from "@/lib/cloud/workspaces";
import { liveSites, siteHost } from "@/lib/cloud/publish";
import { ownSites } from "@/lib/cloud/own-vercel";
import { MANUAL_URL } from "@/lib/manual";
import { HomeLogo } from "@/components/HomeLogo";
import { UiColorsDialog } from "@/components/UiColors";
import { Icon } from "@/components/editor/icons";
import { AccountDialog } from "./AccountDialog";
import { Avatar } from "./Avatar";
import { CopyDialog } from "./CopyDialog";
import { ImportDialog } from "./ImportDialog";
import { PlaceFields } from "./PlaceFields";
import { ProjectThumb } from "./ProjectThumb";
import { TeamDialog } from "./TeamDialog";
import { AskDialog, Menu, type MenuItem } from "./ui";

const ago = (iso: string) => {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)}d ago`;
  return new Date(iso).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
};

const SORTS = {
  viewed: { label: "Last viewed by me", by: (a: HomeProject, b: HomeProject) => (b.viewedAt ?? "").localeCompare(a.viewedAt ?? "") || b.updatedAt.localeCompare(a.updatedAt) },
  edited: { label: "Last edited", by: (a: HomeProject, b: HomeProject) => b.updatedAt.localeCompare(a.updatedAt) },
  name: { label: "Name", by: (a: HomeProject, b: HomeProject) => a.name.localeCompare(b.name) },
};
type Sort = keyof typeof SORTS;

/** "all", "archive", "shared" (projects of workspaces this person isn't in) or a folder's id. */
type View = string;
type Ask =
  | { kind: "account" | "colors" | "team" | "workspace" | "project" | "import" | "folder" }
  | { kind: "renameFolder" | "deleteFolder"; folder: Folder }
  | { kind: "rename" | "move" | "copy" | "delete"; project: HomeProject };

const DRAG = "application/x-sb-project";

/** The team's home: workspaces, folders and projects. */
export function ProjectsHome() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [home, setHome] = useState<Home | null>(null);
  /** Addresses of the live sites, by project. */
  const [sites, setSites] = useState<Record<string, string>>({});
  /** Whether both places sites are published to have answered. Until then a card doesn't say "Not published". */
  const [sitesKnown, setSitesKnown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wsId, setWsId] = useState<string | null>(null);
  const [view, setView] = useState<View>("all");
  const [sort, setSort] = useState<Sort>("viewed");
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  /** The starter template picked in the New project dialog (null: blank). */
  const [template, setTemplate] = useState<SiteTemplate | null>(null);

  const load = useCallback(
    () =>
      loadHome().then(
        (h) => {
          setHome(h);
          setError(null);
        },
        (e) => setError(`Projects couldn't be loaded: ${(e as Error).message}`),
      ),
    [],
  );
  useEffect(() => {
    setAssetBackend(anyAssetBackend());
    void currentUser().then(setMe);
    void load();
    // From the shared account first, then the builder's own key: that is where Publish sends sites when there is one.
    void Promise.all([
      liveSites().then((s) => setSites((own) => ({ ...s, ...own }))),
      ownSites().then((s) => setSites((shared) => ({ ...shared, ...s }))),
    ]).then(() => setSitesKnown(true), () => {});
    const saved = localStorage.getItem("sb:sort");
    if (saved && saved in SORTS) setSort(saved as Sort);
    setWsId(new URLSearchParams(location.search).get("w") ?? localStorage.getItem("sb:workspace"));
    return () => setAssetBackend(null);
  }, [load]);

  const projects = home?.projects ?? [];
  const spaces = home?.workspaces ?? [];
  // The one picked last, else the one worked in last.
  const latest = [...projects].sort(SORTS.viewed.by).find((p) => spaces.some((w) => w.id === p.workspaceId));
  const ws = spaces.find((w) => w.id === wsId) ?? spaces.find((w) => w.id === latest?.workspaceId) ?? spaces[0];
  const folders = (home?.folders ?? []).filter((f) => f.workspaceId === ws?.id);
  const mayAdd = canAdd(ws?.role);
  const shared = projects.filter((p) => !spaces.some((w) => w.id === p.workspaceId));
  const folder = folders.find((f) => f.id === view);
  // A folder can disappear, or belong to the workspace just left.
  const at: View = !home?.ready ? "all" : folder || view === "archive" || (view === "shared" && shared.length) ? view : "all";

  const inWs = home?.ready ? projects.filter((p) => p.workspaceId === ws?.id) : projects;
  const words = q.trim().toLowerCase();
  const list = (at === "shared" ? shared : inWs)
    .filter((p) => (words ? p.name.toLowerCase().includes(words) && (at !== "shared" ? at === "archive" || !p.archived : true) : at === "shared" || (p.archived === (at === "archive") && (!folder || p.folderId === folder.id))))
    .sort(SORTS[sort].by);

  const pick = (id: string) => {
    setWsId(id);
    setView("all");
    localStorage.setItem("sb:workspace", id);
    history.replaceState(null, "", "/projects");
  };
  const run = (fn: () => Promise<unknown>) =>
    fn()
      .then(load)
      .catch((e) => setError((e as Error).message));
  const close = () => setAsk(null);
  /** Copies the invite link. While it's off (or the browser refuses), opens the dialog where it's turned on. */
  const copyLink = async () => {
    try {
      const { link } = await loadTeam(ws!.id);
      if (!link) return setAsk({ kind: "team" });
      await navigator.clipboard.writeText(inviteUrl(link.token));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setAsk({ kind: "team" });
    }
  };

  const leave = async () => {
    await signOut();
    location.assign("/login");
  };

  const projectMenu = (p: HomeProject): MenuItem[] => {
    const own = p.role === "owner";
    const mayFile = home!.ready && at !== "shared" && mayAdd;
    return [
      { label: "Open in new tab", icon: "external", run: () => window.open(`/p/${p.id}`, "_blank", "noopener") },
      ...(sites[p.id] ? [{ label: "Open live site", icon: "external", run: () => window.open(sites[p.id], "_blank", "noopener") }] : []),
      ...(canEdit(p.role) ? [{ label: "Rename", icon: "rename", run: () => setAsk({ kind: "rename", project: p }) }] : []),
      ...(mayFile || (own && home!.ready) ? [{ label: "Move to…", icon: "folder", run: () => setAsk({ kind: "move", project: p }) }] : []),
      ...(canEdit(p.role) && spaces.some((w) => canAdd(w.role)) ? [{ label: "Copy to…", icon: "copy", run: () => setAsk({ kind: "copy", project: p }) }] : []),
      ...(own && home!.ready ? [{ label: p.archived ? "Restore" : "Archive", icon: "archive", run: () => void run(() => archiveProject(p.id, !p.archived)) }] : []),
      ...(own ? (["line", { label: "Delete…", icon: "trash", danger: true, run: () => setAsk({ kind: "delete", project: p }) }] as MenuItem[]) : []),
    ];
  };

  const navItem = (id: View, icon: string, label: string, count?: number) => (
    <button
      className="sb-rail-btn"
      aria-current={(at === id && !words) || undefined}
      title={count === undefined ? undefined : `${label}: ${count} ${count === 1 ? "project" : "projects"}`}
      onClick={() => {
        setView(id);
        setQ("");
      }}
    >
      <Icon name={icon} size={23} />
      <span>{label}</span>
      {!!count && <small>{count}</small>}
    </button>
  );

  return (
    <div className="sb-home">
      <header className="sb-home-top">
        <div className="sb-topbar-start">
          <HomeLogo />
          {home?.ready && ws ? (
            <Menu
              label={`Workspace: ${ws.name}`}
              className="sb-home-ws"
              trigger={
                <>
                  <strong>{ws.name}</strong>
                  <Icon name="chevron" size={15} />
                </>
              }
              items={[
                ...spaces.map((w) => ({ label: w.name, checked: w.id === ws.id, run: () => pick(w.id) })),
                "line",
                { label: "New workspace…", icon: "plus", run: () => setAsk({ kind: "workspace" }) },
                { label: "People and settings…", icon: "settings", run: () => setAsk({ kind: "team" }) },
              ]}
            />
          ) : (
            <strong className="sb-home-ws">Studio Builder</strong>
          )}
        </div>
        <label className="sb-search">
          <Icon name="search" size={17} />
          <span className="sb-visually-hidden">Search projects</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search projects" />
        </label>
        <div className="sb-topbar-end">
          {home?.ready && ws && (
            <>
              <button className="sb-btn sb-btn--quiet" onClick={() => setAsk({ kind: "team" })}>
                <Icon name="users" size={18} />
                <span className="sb-bar-word">{isAdmin(ws.role) ? "Invite your team" : "See your team"}</span>
              </button>
              {isAdmin(ws.role) && (
                <button className="sb-btn sb-btn--quiet" title="Copy the invite link" onClick={() => void copyLink()}>
                  <Icon name={copied ? "check" : "link"} size={17} />
                  <span className="sb-bar-word">{copied ? "Copied" : "Copy link"}</span>
                </button>
              )}
            </>
          )}
          {me && (
            <Menu
              label={`Account: ${me.email}`}
              className="sb-home-me"
              align="right"
              trigger={
                <>
                  <Avatar name={me.name} id={me.id} size={30} />
                  <span>{me.name}</span>
                </>
              }
              items={[
                { label: "Account settings…", icon: "settings", run: () => setAsk({ kind: "account" }) },
                { label: "Builder colours…", icon: "theme", run: () => setAsk({ kind: "colors" }) },
                { label: "Sign out", icon: "back", run: () => void leave() },
              ]}
            />
          )}
        </div>
      </header>
      <div className="sb-home-body">
        <nav className="sb-rail" aria-label="Projects">
          <div className="sb-rail-list">
            {navItem("all", "grid", "All")}
            {shared.length > 0 && home?.ready && navItem("shared", "share", "Shared with me", shared.length)}
            {folders.map((f) => (
              <div
                key={f.id}
                className="sb-home-folder"
                onDragOver={(e) => {
                  if (!mayAdd || !e.dataTransfer.types.includes(DRAG)) return;
                  e.preventDefault();
                  e.currentTarget.dataset.over = "";
                }}
                onDragLeave={(e) => delete e.currentTarget.dataset.over}
                onDrop={(e) => {
                  delete e.currentTarget.dataset.over;
                  const id = e.dataTransfer.getData(DRAG);
                  if (id) void run(() => fileProject(id, f.id));
                }}
              >
                {navItem(f.id, "folder", f.name, inWs.filter((p) => p.folderId === f.id && !p.archived).length)}
                {mayAdd && (
                  <Menu
                    label={`Folder options: ${f.name}`}
                    className="sb-icon-btn sb-icon-btn--sm"
                    beside
                    trigger={<Icon name="more" size={15} />}
                    items={[
                      { label: "Rename", icon: "rename", run: () => setAsk({ kind: "renameFolder", folder: f }) },
                      { label: "Delete folder…", icon: "trash", danger: true, run: () => setAsk({ kind: "deleteFolder", folder: f }) },
                    ]}
                  />
                )}
              </div>
            ))}
            {home?.ready && navItem("archive", "archive", "Archive")}
            {home?.ready && mayAdd && (
              <button className="sb-rail-btn" onClick={() => setAsk({ kind: "folder" })}>
                <Icon name="plus" size={23} />
                <span>New folder</span>
              </button>
            )}
          </div>
          <a className="sb-rail-btn" href={MANUAL_URL} target="_blank" rel="noopener" title="The manual, in a new tab">
            <Icon name="help" size={23} />
            <span>Help</span>
          </a>
          {me && (
            <button className="sb-rail-btn" onClick={() => setAsk({ kind: "account" })}>
              <Icon name="settings" size={23} />
              <span>Settings</span>
            </button>
          )}
        </nav>

        <main className="sb-home-main">
          {home && !home.ready && (
            <p className="sb-home-note" role="status">
              Workspaces, folders and the archive need a database update: run <code>supabase/migrations/0004_team_workspaces.sql</code>. Your projects work as before until then.
            </p>
          )}
          <header className="sb-home-head">
            <h1>{words ? `Results for “${q.trim()}”` : at === "archive" ? "Archive" : at === "shared" ? "Shared with me" : (folder?.name ?? "All projects")}</h1>
            <select
              className="sb-home-sort"
              aria-label="Sort by"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as Sort);
                localStorage.setItem("sb:sort", e.target.value);
              }}
            >
              {Object.entries(SORTS).map(([k, s]) => (
                <option key={k} value={k}>
                  {s.label}
                </option>
              ))}
            </select>
            {(mayAdd || (home && !home.ready)) && (
              <>
                <button className="sb-btn" title="Open a zip from the Export button as a new project" onClick={() => setAsk({ kind: "import" })}>
                  <Icon name="upload" size={17} />
                  Import project
                </button>
                <button className="sb-btn sb-btn--primary" onClick={() => setAsk({ kind: "project" })}>
                  <Icon name="plus" size={17} />
                  New project
                </button>
              </>
            )}
          </header>
          {error && (
            <p className="sb-error" role="alert">
              {error}
            </p>
          )}
          {!home && !error && <p className="sb-hint">Loading…</p>}
          {home && !list.length && (
            <div className="sb-home-empty">
              <strong>{words ? "No projects match" : at === "archive" ? "Nothing archived" : folder ? "This folder is empty" : "No projects yet"}</strong>
              <span>
                {words
                  ? "Try another name, or look in the archive."
                  : at === "archive"
                    ? "Archive finished projects to keep the list short. They stay here and still open."
                    : folder
                      ? "Drag a project onto the folder, or choose Move to… in its menu."
                      : mayAdd || !home.ready
                        ? "Create the first one, or invite your team to bring theirs."
                        : "Projects people add to this workspace show up here."}
              </span>
            </div>
          )}
          <ul className="sb-home-grid">
            {list.map((p) => (
              <li
                key={p.id}
                className="sb-card"
                draggable={mayAdd && at !== "shared"}
                onDragStart={(e) => {
                  e.dataTransfer.setData(DRAG, p.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
              >
                {/* Beside the link, not in it: the page drawn here has links of its own. */}
                <ProjectThumb id={p.id} version={p.updatedAt} />
                <Link href={`/p/${p.id}`} className="sb-card-link" draggable={false}>
                  <strong>{p.name}</strong>
                  <small>
                    {p.viewedAt && sort !== "edited" ? `Viewed ${ago(p.viewedAt)}` : `Edited ${ago(p.updatedAt)}`}
                    {p.role !== "owner" && ` · ${ROLE_LABELS[p.role]}`}
                  </small>
                </Link>
                {(sites[p.id] || (sitesKnown && me && !me.test)) && (
                  <span className="sb-card-state" data-live={!!sites[p.id] || undefined}>
                    {sites[p.id] ? "Live" : "Not published"}
                  </span>
                )}
                <div className="sb-card-row">
                  <Link href={`/p/${p.id}`} className="sb-btn sb-btn--plain" draggable={false} aria-label={`${canEdit(p.role) ? "Edit" : "Open"} ${p.name}`}>
                    {canEdit(p.role) ? "Edit" : "Open"}
                  </Link>
                  {sites[p.id] ? (
                    <a className="sb-btn" href={sites[p.id]} target="_blank" rel="noopener noreferrer" draggable={false} title={`Open the live site: ${siteHost(sites[p.id])}`}>
                      <Icon name="external" size={15} />
                      Access Live URL
                    </a>
                  ) : (
                    canEdit(p.role) &&
                    sitesKnown &&
                    me &&
                    !me.test && (
                      <Link href={`/p/${p.id}?publish`} className="sb-btn" draggable={false} aria-label={`Publish ${p.name}`}>
                        Publish
                      </Link>
                    )
                  )}
                  <Menu label={`Options for ${p.name}`} className="sb-icon-btn" align="right" trigger={<Icon name="more" size={18} />} items={projectMenu(p)} />
                </div>
              </li>
            ))}
          </ul>
        </main>
      </div>

      {ask?.kind === "account" && me && <AccountDialog me={me} onChange={setMe} onClose={close} />}
      {ask?.kind === "colors" && <UiColorsDialog onClose={close} />}
      {ask?.kind === "team" && ws && me && <TeamDialog key={ws.id} workspace={ws} meId={me.id} onChange={load} onClose={close} />}
      {ask?.kind === "workspace" && (
        <AskDialog
          title="New workspace"
          field="Name"
          action="Create"
          text="For a team or a client. Everyone you invite sees all its projects."
          onClose={close}
          onSubmit={async (name) => {
            const id = await createWorkspace(name);
            await load();
            pick(id);
          }}
        />
      )}
      {ask?.kind === "project" && (
        <AskDialog
          title="New project"
          field="Name"
          initial="Untitled project"
          action="Create"
          onClose={close}
          onSubmit={async (name) => {
            router.push(`/p/${await createProject(name, home?.ready ? ws?.id : undefined, folder?.id, template)}`);
          }}
        >
          <div className="sb-field sb-tpl-dialog">
            <span>Start from</span>
            <TemplateGallery blank picked={template} onPick={setTemplate} />
          </div>
        </AskDialog>
      )}
      {ask?.kind === "import" && (
        <ImportDialog taken={projects.map((p) => p.name)} workspaceId={home?.ready ? ws?.id : undefined} folderId={folder?.id} onOpen={(id) => router.push(`/p/${id}`)} onClose={close} />
      )}
      {ask?.kind === "folder" && ws && (
        <AskDialog
          title="New folder"
          field="Name"
          action="Create"
          onClose={close}
          onSubmit={async (name) => {
            await createFolder(ws.id, name);
            await load();
          }}
        />
      )}
      {ask?.kind === "renameFolder" && (
        <AskDialog
          title="Rename folder"
          field="Name"
          initial={ask.folder.name}
          action="Rename"
          onClose={close}
          onSubmit={async (name) => {
            await renameFolder(ask.folder.id, name);
            await load();
          }}
        />
      )}
      {ask?.kind === "deleteFolder" && (
        <AskDialog
          title={`Delete “${ask.folder.name}”?`}
          text="Its projects stay in the workspace, under All projects."
          action="Delete folder"
          danger
          onClose={close}
          onSubmit={async () => {
            await deleteFolder(ask.folder.id);
            await load();
          }}
        />
      )}
      {ask?.kind === "rename" && (
        <AskDialog
          title="Rename project"
          field="Name"
          initial={ask.project.name}
          action="Rename"
          onClose={close}
          onSubmit={async (name) => {
            await renameProject(ask.project.id, name);
            await load();
          }}
        />
      )}
      {ask?.kind === "move" && <MoveDialog project={ask.project} home={home!} onDone={load} onClose={close} />}
      {ask?.kind === "copy" && (
        <CopyDialog
          project={ask.project}
          home={home!}
          onDone={async (to) => {
            await load();
            // Show it where it landed.
            pick(to.ws);
            if (to.folder) setView(to.folder);
            setQ("");
          }}
          onClose={close}
        />
      )}
      {ask?.kind === "delete" && (
        <AskDialog
          title={`Delete “${ask.project.name}” for everyone?`}
          text={`Its pages, versions, comments and files are removed. This can't be undone.${home?.ready && !ask.project.archived ? " To only get it out of the way, archive it instead." : ""}`}
          action="Delete project"
          danger
          onClose={close}
          onSubmit={async () => {
            await deleteProject(ask.project.id);
            await load();
          }}
        />
      )}
    </div>
  );
}

/** Put a project in a folder, or in another workspace. */
function MoveDialog({ project: p, home, onDone, onClose }: { project: HomeProject; home: Home; onDone: () => Promise<void>; onClose: () => void }) {
  const here = home.workspaces.find((w) => w.id === p.workspaceId);
  // Changing workspace changes who has access, so only its owner or an admin can.
  const targets = home.workspaces.filter((w) => w.id === here?.id || (p.role === "owner" && canAdd(w.role)));
  const [to, setTo] = useState({ ws: here?.id ?? targets[0]?.id ?? "", folder: p.folderId ?? "" });
  const { ws, folder } = to;
  const leaving = ws !== p.workspaceId;
  return (
    <AskDialog
      title={`Move “${p.name}”`}
      action="Move"
      onClose={onClose}
      onSubmit={async () => {
        if (leaving) await moveProject(p.id, ws);
        if (leaving ? folder : folder !== (p.folderId ?? "")) await fileProject(p.id, folder || null);
        await onDone();
      }}
    >
      <PlaceFields workspaces={targets} folders={home.folders} value={to} onChange={setTo} />
      {leaving && <p className="sb-hint">Everyone in {targets.find((w) => w.id === ws)?.name} gets access. People who only had it through the old workspace lose it.</p>}
    </AskDialog>
  );
}
