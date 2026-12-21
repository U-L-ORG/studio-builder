"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { setAssetBackend } from "@/lib/assets";
import { TemplateGallery } from "@/components/editor/Templates";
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
import { Icon } from "@/components/editor/icons";
import { Avatar } from "./CommentsPanel";
import { ProjectThumb } from "./ProjectThumb";
import { TeamDialog } from "./TeamDialog";
import { AskDialog, Menu, type MenuItem } from "./ui";

const ago = (iso: string) => {
  const s = (Date.now() - Date.parse(iso)) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`;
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
  | { kind: "team" | "workspace" | "project" | "folder" }
  | { kind: "renameFolder" | "deleteFolder"; folder: Folder }
  | { kind: "rename" | "move" | "delete"; project: HomeProject };

const DRAG = "application/x-sb-project";

/** The team's home: workspaces, folders and projects. */
export function ProjectsHome() {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [home, setHome] = useState<Home | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [wsId, setWsId] = useState<string | null>(null);
  const [view, setView] = useState<View>("all");
  const [sort, setSort] = useState<Sort>("viewed");
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState<Ask | null>(null);
  /** The starter template picked in the New project dialog (null: blank). */
  const [template, setTemplate] = useState<string | null>(null);
  /** A live website to import into the new project instead ("" for none). */
  const [importUrl, setImportUrl] = useState("");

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
      ...(canEdit(p.role) ? [{ label: "Rename", icon: "rename", run: () => setAsk({ kind: "rename", project: p }) }] : []),
      ...(mayFile || (own && home!.ready) ? [{ label: "Move to…", icon: "folder", run: () => setAsk({ kind: "move", project: p }) }] : []),
      ...(own && home!.ready ? [{ label: p.archived ? "Restore" : "Archive", icon: "archive", run: () => void run(() => archiveProject(p.id, !p.archived)) }] : []),
      ...(own ? (["line", { label: "Delete…", icon: "trash", danger: true, run: () => setAsk({ kind: "delete", project: p }) }] as MenuItem[]) : []),
    ];
  };

  const navItem = (id: View, icon: string, label: string, count?: number) => (
    <button
      className="sb-home-nav-item"
      aria-current={(at === id && !words) || undefined}
      onClick={() => {
        setView(id);
        setQ("");
      }}
    >
      <Icon name={icon} size={16} />
      <span>{label}</span>
      {!!count && <small>{count}</small>}
    </button>
  );

  return (
    <div className="sb-home">
      <aside className="sb-home-side">
        {home?.ready && ws ? (
          <Menu
            label={`Workspace: ${ws.name}`}
            className="sb-home-ws"
            trigger={
              <>
                <span className="sb-home-ws-letter" aria-hidden="true">
                  {ws.name[0].toUpperCase()}
                </span>
                <strong>{ws.name}</strong>
                <Icon name="chevron" size={14} />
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
          <div className="sb-home-ws">
            <span className="sb-logo" aria-hidden="true">
              SB
            </span>
            <strong>Studio Builder</strong>
          </div>
        )}
        <label className="sb-search">
          <Icon name="search" size={14} />
          <span className="sb-visually-hidden">Search projects</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" />
        </label>
        <nav className="sb-home-nav" aria-label="Projects">
          <h2>Projects</h2>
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
                  align="right"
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
            <button className="sb-home-nav-item" onClick={() => setAsk({ kind: "folder" })}>
              <Icon name="plus" size={16} />
              <span>New folder…</span>
            </button>
          )}
        </nav>
        <div className="sb-home-foot">
          {home?.ready && ws && (
            <div className="sb-home-invite">
              <button className="sb-btn" onClick={() => setAsk({ kind: "team" })}>
                <Icon name="users" size={15} />
                {isAdmin(ws.role) ? "Invite your team" : "See your team"}
              </button>
              {isAdmin(ws.role) && (
                <button className="sb-btn" onClick={() => void copyLink()}>
                  {copied ? "Copied" : "Copy link"}
                </button>
              )}
            </div>
          )}
          {me && (
            <Menu
              label={`Account: ${me.email}`}
              className="sb-home-me"
              trigger={
                <>
                  <Avatar name={me.name} id={me.id} size={24} />
                  <span>{me.email}</span>
                </>
              }
              items={[{ label: "Sign out", icon: "back", run: () => void leave() }]}
            />
          )}
        </div>
      </aside>

      <main className="sb-home-main">
        {home && !home.ready && (
          <p className="sb-home-note" role="status">
            Workspaces, folders and the archive need a database update: run <code>supabase/migrations/0004_team_workspaces.sql</code>. Your projects work as before until then.
          </p>
        )}
        <header className="sb-home-head">
          <h1>{words ? `Results for “${q.trim()}”` : at === "archive" ? "Archive" : at === "shared" ? "Shared with me" : (folder?.name ?? "All")}</h1>
          <select
            className="sb-input"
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
            <button className="sb-btn sb-btn--primary" onClick={() => setAsk({ kind: "project" })}>
              New project
            </button>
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
              <Menu label={`Options for ${p.name}`} className="sb-icon-btn sb-icon-btn--sm" align="right" trigger={<Icon name="more" size={16} />} items={projectMenu(p)} />
            </li>
          ))}
        </ul>
      </main>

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
            const url = importUrl.trim();
            const id = await createProject(name, home?.ready ? ws?.id : undefined, folder?.id, url ? null : template);
            // The editor starts the import as it opens.
            router.push(`/p/${id}${url ? `?import=${encodeURIComponent(url)}` : ""}`);
          }}
        >
          <label className="sb-field">
            <span>Import from a live website</span>
            <input type="text" inputMode="url" placeholder="clientsite.com (optional)" value={importUrl} onChange={(e) => setImportUrl(e.target.value)} />
            <small className="sb-hint">Copies every page of the site, with its text, pictures, colours and fonts. Only for sites your client owns or lets you use.</small>
          </label>
          {!importUrl.trim() && (
            <div className="sb-field sb-tpl-dialog">
              <span>Or start from</span>
              <TemplateGallery blank picked={template} onPick={setTemplate} />
            </div>
          )}
        </AskDialog>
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
          text="Its projects stay in the workspace, under All."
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
  const [ws, setWs] = useState(here?.id ?? targets[0]?.id ?? "");
  const [folder, setFolder] = useState(p.folderId ?? "");
  const folders = home.folders.filter((f) => f.workspaceId === ws);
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
      <label className="sb-field">
        <span>Workspace</span>
        <select
          value={ws}
          disabled={targets.length < 2}
          onChange={(e) => {
            setWs(e.target.value);
            setFolder("");
          }}
        >
          {targets.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </label>
      <label className="sb-field">
        <span>Folder</span>
        <select value={folder} onChange={(e) => setFolder(e.target.value)}>
          <option value="">No folder</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>
      </label>
      {leaving && <p className="sb-hint">Everyone in {targets.find((w) => w.id === ws)?.name} gets access. People who only had it through the old workspace lose it.</p>}
    </AskDialog>
  );
}
