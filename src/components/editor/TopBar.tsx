"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { EditorLogo } from "./EditorLogo";
import { Icon } from "./icons";
import { TemplateDialog } from "./Templates";
import { Dialog } from "@/components/cloud/ui";
import { PublishDialog } from "@/components/cloud/PublishDialog";
import { isBuilding, liveRelease, siteHost, usePublish } from "@/lib/cloud/publish";
import { hasOwnKey, ownBuilding, ownSite } from "@/lib/cloud/own-vercel";
import Link from "next/link";
import { useCloud } from "@/components/cloud/context";
import { ShareDialog } from "@/components/cloud/ShareDialog";
import { Avatar } from "@/components/cloud/CommentsPanel";
import { ROLE_LABELS, canEdit, cloudEnabled } from "@/lib/cloud/config";
import { useLive } from "@/lib/cloud/live";
import { pageName } from "@/lib/pages";
import { usePages } from "@/store/pages";
import { useUi, type Panel } from "@/store/ui";

/** A panel the editor can open. `place`: a tab above the left panel, or a button on that side of the top bar. */
export type PanelDef = { id: Panel; label: string; icon: string; place: "tab" | "left" | "right" };

/** Open a panel from the top bar; press again to go back to the layers. */
function PanelButtons({ panels, panel }: { panels: PanelDef[]; panel: Panel }) {
  const setPanel = useUi((s) => s.setPanel);
  if (!panels.length) return null;
  return (
    <div className="sb-panel-buttons" role="group" aria-label="Panels">
      {panels.map((p) => (
        <button key={p.id} className="sb-icon-btn" aria-label={p.label} title={p.label} aria-pressed={panel === p.id} onClick={() => setPanel(panel === p.id ? "layers" : p.id)}>
          <Icon name={p.icon} size={17} />
        </button>
      ))}
    </div>
  );
}

function EnvSwitch() {
  const env = useProject((s) => s.project.data.env);
  return (
    <div className="sb-segment" role="group" aria-label="Database shown in the builder">
      {(["dev", "prod"] as const).map((e) => (
        <button key={e} aria-pressed={env === e} onClick={() => useProject.getState().setEnv(e)}>
          {e === "dev" ? "Dev" : "Prod"}
        </button>
      ))}
    </div>
  );
}

/** Empty the current page in one step; Recent changes (or undo) brings it back. */
function ClearCanvas() {
  const empty = useEditor((s) => s.page.root.children.length === 0);
  const readOnly = useEditor((s) => s.readOnly);
  if (readOnly) return null;
  return (
    <button
      className="sb-bar-btn sb-bar-btn--danger"
      disabled={empty}
      title={empty ? "The canvas is already empty" : "Remove every element from this page"}
      onClick={() => {
        if (confirm("Clear the canvas? Every element on this page will be removed. You can bring it back from Recent changes.")) useEditor.getState().clearCanvas();
      }}
    >
      <Icon name="trash" size={13} />
      Clear
    </button>
  );
}

/** Pick a template to replace this page (and the pages of any template used before). */
function TemplateSwitch() {
  const readOnly = useEditor((s) => s.readOnly);
  const [open, setOpen] = useState(false);
  if (readOnly) return null;
  return (
    <>
      <button className="sb-bar-btn" title="Replace this page with a template" onClick={() => setOpen(true)}>
        <Icon name="blocks" size={13} />
        Template
      </button>
      {open && createPortal(<TemplateDialog onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}

/** Publishing needs a project in the team's database: this one is only in this browser. */
function PublishSignIn({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Publish" onClose={onClose}>
      <p className="sb-hint">
        {cloudEnabled
          ? "This project is saved only in this browser, so it can't be published. Log in with Google, make a project there, and Publish puts it online."
          : "Publishing needs the team's Supabase project. Set it up first: the steps are in docs/SUPABASE.md and docs/PUBLISHING.md."}
      </p>
      {cloudEnabled && (
        <Link className="sb-btn sb-btn--primary" href="/login">
          Log in
        </Link>
      )}
    </Dialog>
  );
}

export function TopBar({ panels, panel }: { panels: PanelDef[]; panel: Panel }) {
  const saveState = useEditor((s) => s.saveState);
  const preview = useEditor((s) => s.preview);
  const { setPreview } = useEditor.getState();
  const projectName = useProject((s) => s.project.settings.name);
  const projectSaveError = useProject((s) => s.saveError);
  const [exporting, setExporting] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const cloud = useCloud();
  const [sharing, setSharing] = useState(false);
  // Releases waiting for this person's approval.
  const waiting = usePublish((s) => (cloud?.role === "owner" ? s.list.filter((r) => r.review === "requested").length : 0));
  const pid = cloud?.projectId;
  useEffect(() => {
    if (pid) void usePublish.getState().load(pid);
  }, [pid]);
  // The Publish window follows builds while it's open. Keep following after it closes, so the site's link appears here.
  const building = usePublish((s) => s.projectId === pid && s.list.some(isBuilding));
  useEffect(() => {
    if (!pid || !building || publishing) return;
    let timer: ReturnType<typeof setTimeout>;
    let on = true;
    const tick = () => {
      timer = setTimeout(async () => {
        await usePublish.getState().refresh(pid);
        if (on) tick();
      }, 8000);
    };
    tick();
    return () => {
      on = false;
      clearTimeout(timer);
    };
  }, [pid, building, publishing]);
  const ownUrl = useOwnUrl(pid, publishing);
  const editable = !cloud || canEdit(cloud.role);
  const mode = useUi((s) => s.mode);
  const setMode = useUi((s) => s.setMode);
  const [exportNote, setExportNote] = useState<{ text: string; warnings: string[]; error?: boolean } | null>(null);

  const runExport = async () => {
    setExporting(true);
    setExportNote(null);
    try {
      // Loaded on demand: the compiler isn't needed until someone exports.
      const { exportSite } = await import("@/lib/export/download");
      const { pages, warnings: unread } = await usePages.getState().loadAll();
      const { fileName, warnings: left } = await exportSite(pages, useProject.getState().project);
      const warnings = [...unread, ...left];
      setExportNote({ text: `Downloaded ${fileName}. Keep it: Import project on the projects page brings this project back for editing. To run the site yourself, unzip it, then run npm install and npm run dev.`, warnings });
    } catch (e) {
      setExportNote({ text: `Export failed: ${(e as Error).message}`, warnings: [], error: true });
    } finally {
      setExporting(false);
    }
  };

  const save = {
    idle: { text: "Not saved yet", cls: "" },
    saving: { text: "Saving…", cls: "" },
    saved: { text: "Saved", cls: "sb-pill--ok" },
    error: { text: "Couldn't save", cls: "sb-pill--danger" },
  }[projectSaveError ? "error" : saveState];

  return (
    <header className="sb-topbar">
      <div className="sb-topbar-start">
        {cloud ? (
          <Link href="/projects" className="sb-icon-btn" aria-label="All projects" title="All projects">
            <Icon name="back" size={18} />
          </Link>
        ) : null}
        <EditorLogo />
        {editable && !preview && (
          <div className="sb-segment" role="group" aria-label="Workspace">
            {(["site", "motion", "app"] as const).map((m) => (
              <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>
                {{ site: "Design", motion: "Motion", app: "App" }[m]}
              </button>
            ))}
          </div>
        )}
        {!preview && <PanelButtons panels={panels.filter((p) => p.place === "left")} panel={panel} />}
      </div>
      <nav aria-label="Breadcrumb" className="sb-breadcrumb">
        <span className="sb-crumb">{projectName}</span>
        <span aria-hidden="true">/</span>
        <PageSwitch />
        {cloud && !canEdit(cloud.role) ? (
          <span className="sb-pill" title="Ask the owner for edit access">{ROLE_LABELS[cloud.role]}</span>
        ) : (
          <span className={`sb-pill ${save.cls}`} role="status" aria-live="polite">
            {save.text}
          </span>
        )}
        {editable && !preview && <TemplateSwitch />}
        {editable && !preview && <ClearCanvas />}
      </nav>
      <div className="sb-topbar-end">
        {editable && !preview && mode === "app" && <EnvSwitch />}
        {!preview && <PanelButtons panels={panels.filter((p) => p.place === "right")} panel={panel} />}
        {cloud && <Presence />}
        {cloud && (
          <button className="sb-btn" onClick={() => setSharing(true)}>
            Share
          </button>
        )}
        {sharing && <ShareDialog onClose={() => setSharing(false)} />}
        {preview ? (
          <button className="sb-btn" onClick={() => setPreview(false)}>
            Back to editing
          </button>
        ) : (
          <button className="sb-icon-btn" aria-label="Preview" title="Preview" onClick={() => setPreview(true)}>
            <Icon name="play" size={14} />
          </button>
        )}
        {pid && <SiteLink projectId={pid} own={ownUrl} tight={editable && !preview && mode === "app"} />}
        <button className={cloud ? "sb-btn sb-btn--primary" : "sb-btn"} onClick={() => setPublishing(true)} title={waiting ? "A version is waiting for your approval" : "Put the site online"}>
          Publish
          {waiting > 0 && <span className="sb-count">{waiting}</span>}
        </button>
        {publishing && (cloud ? <PublishDialog onClose={() => setPublishing(false)} /> : <PublishSignIn onClose={() => setPublishing(false)} />)}
        <button className={cloud ? "sb-btn" : "sb-btn sb-btn--primary"} onClick={runExport} disabled={exporting} title="Download the site as a Next.js project, with a copy you can import back">
          {exporting ? "Exporting…" : "Export"}
        </button>
      </div>
      {exportNote && (
        <div className="sb-toast" role={exportNote.error ? "alert" : "status"} data-error={exportNote.error || undefined}>
          <div>
            <p>{exportNote.text}</p>
            {exportNote.warnings.length > 0 && (
              <ul>
                {exportNote.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            )}
          </div>
          <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Dismiss" onClick={() => setExportNote(null)}>
            <Icon name="x" size={14} />
          </button>
        </div>
      )}
    </header>
  );
}

/** The address of the site published with the builder's own Vercel key. Checked again when the Publish window closes, and until its builds finish. */
function useOwnUrl(projectId: string | undefined, publishing: boolean): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!projectId || publishing) return;
    let timer: ReturnType<typeof setTimeout>;
    let on = true;
    const check = async () => {
      const site = await ownSite(projectId);
      if (!on) return;
      setUrl(site.url);
      if (ownBuilding(site)) timer = setTimeout(() => void check().catch(() => {}), 8000);
    };
    // Only a shortcut: the Publish window says what is wrong when Vercel can't be read.
    void hasOwnKey().then((has) => (has && on ? check() : undefined)).catch(() => {});
    return () => {
      on = false;
      clearTimeout(timer);
    };
  }, [projectId, publishing]);
  return url;
}

/** The live site's address, once there is one. */
function SiteLink({ projectId, own, tight }: { projectId: string; own: string | null; tight: boolean }) {
  const shared = usePublish((s) => (s.projectId === projectId ? liveRelease(s.list)?.live_url : null));
  const url = own ?? shared;
  if (!url) return null;
  return (
    <a className="sb-site-link" data-tight={tight || undefined} href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open the live site: ${siteHost(url)}`} title={`Open the live site: ${siteHost(url)}`}>
      <Icon name="external" size={14} />
      <span>{siteHost(url)}</span>
    </a>
  );
}

/** The open page; choose another to switch. */
function PageSwitch() {
  const pages = usePages((s) => s.list);
  const busy = usePages((s) => s.busy);
  const page = useEditor((s) => s.page);
  return (
    <select className="sb-page-switch" aria-label="Page" value={page.id} disabled={busy} onChange={(e) => void usePages.getState().open(e.target.value)}>
      {!pages.some((p) => p.id === page.id) && <option value={page.id}>{pageName(page)}</option>}
      {pages.map((p) => (
        <option key={p.id} value={p.id}>
          {pageName(p)}
        </option>
      ))}
    </select>
  );
}

/** Who else has this project open, and whether live editing is connected. */
function Presence() {
  const peers = useLive((s) => s.peers);
  const status = useLive((s) => s.status);
  // One avatar per person, even with several tabs open.
  const people = [...new Map(peers.map((p) => [p.userId, p])).values()];
  const label = {
    off: "Not connected",
    connecting: "Connecting…",
    live: people.length ? "Live" : "Live: only you here",
    offline: "Live editing is off: changes still save, but others won't see them until they reload",
  }[status];
  return (
    <div className="sb-presence" role="group" aria-label="People here">
      <span className="sb-live-dot" data-status={status} title={label} role="img" aria-label={label} />
      {people.slice(0, 4).map((p) => (
        <span key={p.userId} title={`${p.name} (${ROLE_LABELS[p.role].toLowerCase()})`} className="sb-presence-face">
          <Avatar name={p.name} id={p.userId} size={26} />
        </span>
      ))}
      {people.length > 4 && <span className="sb-pill">+{people.length - 4}</span>}
    </div>
  );
}
