"use client";

import { useEffect, useRef, useState } from "react";
import type { Breakpoint } from "@/lib/schema";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { DEVICE_NAME, DEVICE_WIDTH } from "./Canvas";
import { EditorLogo } from "./EditorLogo";
import { Icon } from "./icons";
import { useExport } from "./use-export";
import { useFit } from "./use-fit";
import { Dialog, Menu } from "@/components/cloud/ui";
import { PublishDialog } from "@/components/cloud/PublishDialog";
import { isBuilding, liveRelease, siteHost, usePublish } from "@/lib/cloud/publish";
import { hasOwnKey, ownBuilding, ownSite } from "@/lib/cloud/own-vercel";
import Link from "next/link";
import { useCloud } from "@/components/cloud/context";
import { ShareDialog } from "@/components/cloud/ShareDialog";
import { Avatar } from "@/components/cloud/Avatar";
import { ROLE_LABELS, canEdit, cloudEnabled } from "@/lib/cloud/config";
import { useLive } from "@/lib/cloud/live";
import { pageName } from "@/lib/pages";
import { usePages } from "@/store/pages";
import { useUi, type Panel } from "@/store/ui";
import type { PanelDef } from "./Rail";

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
  const mayPublish = !cloud?.me.test;
  const mode = useUi((s) => s.mode);
  const { exporting, note: exportNote, runExport, dismiss } = useExport();
  // From a project card's Publish button: open the window, once, and only for people who can use it.
  useEffect(() => {
    const url = new URL(location.href);
    if (!pid || !editable || !mayPublish || !url.searchParams.has("publish")) return;
    url.searchParams.delete("publish");
    history.replaceState(history.state, "", url);
    setPublishing(true);
  }, [pid, editable, mayPublish]);

  const save = {
    idle: { text: "Not saved yet", cls: "" },
    saving: { text: "Saving…", cls: "" },
    saved: { text: "Saved", cls: "sb-pill--ok" },
    error: { text: "Couldn't save", cls: "sb-pill--danger" },
  }[projectSaveError ? "error" : saveState];

  const bar = panels.filter((p) => p.place === "bar");
  const { setPanel, closeDrawer } = useUi.getState();
  const closed = useUi((s) => s.drawerClosed);
  const top = useRef<HTMLElement>(null);
  useFit(top);

  return (
    <header ref={top} className="sb-topbar">
      <div className="sb-topbar-start">
        <EditorLogo />
        <strong className="sb-crumb" title={projectName}>
          {projectName}
        </strong>
        <PageSwitch manage={!preview && panels.some((p) => p.id === "pages")} />
        {cloud && !canEdit(cloud.role) ? (
          <span className="sb-pill" title="Ask the owner for edit access">{ROLE_LABELS[cloud.role]}</span>
        ) : (
          <span className={`sb-save ${save.cls}`} role="status" aria-live="polite">
            {save.text}
          </span>
        )}
      </div>
      <div className="sb-topbar-mid">
        {editable && !preview && <UndoRedo />}
        <Devices />
      </div>
      <div className="sb-topbar-end">
        {editable && !preview && mode === "app" && <EnvSwitch />}
        {cloud && <Presence />}
        {!preview &&
          bar.map((p) => {
            const on = panel === p.id && !closed;
            return (
              <button key={p.id} className="sb-btn sb-btn--quiet" aria-pressed={on} title={p.label} onClick={() => (on ? closeDrawer() : setPanel(p.id))}>
                <Icon name={p.icon} size={17} />
                <span className="sb-bar-word">{p.label}</span>
              </button>
            );
          })}
        {preview ? (
          <button className="sb-btn" onClick={() => setPreview(false)}>
            Back to editing
          </button>
        ) : (
          <button className="sb-btn" aria-label="Preview" title="Preview: see the page as visitors will" onClick={() => setPreview(true)}>
            <Icon name="play" size={14} />
            <span className="sb-bar-word2">Preview</span>
          </button>
        )}
        {cloud && (
          <button className="sb-btn" onClick={() => setSharing(true)}>
            Share
          </button>
        )}
        {sharing && <ShareDialog onClose={() => setSharing(false)} />}
        {pid && <SiteLink projectId={pid} own={ownUrl} />}
        {/* Without an account there is nothing to publish to, so the download is the main button. */}
        {!cloud && (
          <button className="sb-btn sb-btn--primary" onClick={() => void runExport()} disabled={exporting} title="Download the site as a Next.js project, with a copy you can import back">
            {exporting ? "Exporting…" : "Export"}
          </button>
        )}
        {mayPublish && (
          <button className={cloud ? "sb-btn sb-btn--primary" : "sb-btn"} onClick={() => setPublishing(true)} title={waiting ? "A version is waiting for your approval" : "Put the site online"}>
            Publish
            {waiting > 0 && <span className="sb-count">{waiting}</span>}
          </button>
        )}
        {publishing && (cloud ? <PublishDialog onClose={() => setPublishing(false)} /> : <PublishSignIn onClose={() => setPublishing(false)} />)}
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
          <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Dismiss" onClick={dismiss}>
            <Icon name="x" size={14} />
          </button>
        </div>
      )}
    </header>
  );
}

function UndoRedo() {
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const { undo, redo } = useEditor.getState();
  return (
    <>
      <button className="sb-btn sb-btn--quiet" aria-label="Undo" title="Undo (⌘Z)" disabled={!canUndo} onClick={undo}>
        <Icon name="undo" size={17} />
        <span className="sb-bar-word">Undo</span>
      </button>
      <button className="sb-btn sb-btn--quiet" aria-label="Redo" title="Redo (⇧⌘Z)" disabled={!canRedo} onClick={redo}>
        <Icon name="redo" size={17} />
        <span className="sb-bar-word">Redo</span>
      </button>
    </>
  );
}

/** The width the page is shown and edited at. */
function Devices() {
  const bp = useEditor((s) => s.breakpoint);
  const { setBreakpoint } = useEditor.getState();
  return (
    <div className="sb-devices" role="group" aria-label="Device">
      {(Object.keys(DEVICE_WIDTH) as Breakpoint[]).map((d) => (
        <button key={d} aria-label={`${DEVICE_NAME[d]}, ${DEVICE_WIDTH[d]} pixels`} title={`${DEVICE_NAME[d]} ${DEVICE_WIDTH[d]}`} aria-pressed={bp === d} onClick={() => setBreakpoint(d)}>
          <Icon name={d} size={17} />
          <span className="sb-bar-word">{DEVICE_NAME[d]}</span>
        </button>
      ))}
    </div>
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
function SiteLink({ projectId, own }: { projectId: string; own: string | null }) {
  const shared = usePublish((s) => (s.projectId === projectId ? liveRelease(s.list)?.live_url : null));
  const url = own ?? shared;
  if (!url) return null;
  return (
    <a className="sb-site-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open the live site: ${siteHost(url)}`} title={`Open the live site: ${siteHost(url)}`}>
      <Icon name="external" size={14} />
      <span>{siteHost(url)}</span>
    </a>
  );
}

/** The open page; choose another to switch. */
function PageSwitch({ manage }: { manage: boolean }) {
  const pages = usePages((s) => s.list);
  const busy = usePages((s) => s.busy);
  const page = useEditor((s) => s.page);
  const all = pages.some((p) => p.id === page.id) ? pages : [page, ...pages];
  return (
    <Menu
      label={`Page: ${pageName(page)}. Choose another`}
      className="sb-page-switch"
      below
      trigger={
        <>
          <Icon name="page" size={16} />
          <span>{pageName(page)}</span>
          <Icon name="chevron" size={14} />
        </>
      }
      items={[
        ...all.map((p) => ({
          label: pageName(p),
          icon: "page",
          checked: p.id === page.id,
          disabled: busy,
          run: () => {
            if (p.id !== page.id) void usePages.getState().open(p.id);
          },
        })),
        ...(manage ? ["line" as const, { label: "Manage pages", icon: "settings", run: () => useUi.getState().setPanel("pages") }] : []),
      ]}
    />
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
