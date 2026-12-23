"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { setAssetBackend } from "@/lib/assets";
import { canEdit } from "@/lib/cloud/config";
import { assetBackend, currentUser, loadProject, pageBackend, savePage, savedName, saveProject, versionBackend } from "@/lib/cloud/data";
import type { CloudInfo } from "./context";
import { openLivePage, pingPeers, startLive, useLive } from "@/lib/cloud/live";
import { useComments } from "@/lib/cloud/comments";
import { useMembers } from "@/lib/cloud/members";
import { EditorShell } from "@/components/editor/EditorShell";
import { flushPage, setPageSaver, useEditor } from "@/store/editor";
import { flushProject, setProjectSaver, useProject } from "@/store/project";
import { setPageBackend, usePages } from "@/store/pages";
import { setVersionBackend } from "@/store/versions";
import { refreshCopies } from "@/lib/components";
import { sortPages } from "@/lib/pages";


/** Loads a project from the database, wires saving, files, history and live editing, then shows the editor. */
export function CloudEditor({ projectId }: { projectId: string }) {
  const pageId = useEditor((s) => s.page.id);
  const [state, setState] = useState<{ kind: "loading" } | { kind: "missing" } | { kind: "error"; message: string } | { kind: "ready"; info: Omit<CloudInfo, "pageId">; warning: string | null }>({
    kind: "loading",
  });

  useEffect(() => {
    let stopLive: (() => void) | null = null;
    let cancelled = false;
    // It may have been renamed on the projects page, in another tab or by someone else.
    const syncName = () => void useProject.getState().syncName(() => savedName(projectId)).catch(() => {});
    (async () => {
      try {
        const [me, loaded] = await Promise.all([currentUser(), loadProject(projectId)]);
        if (cancelled) return;
        if (!me) return location.assign(`/login?next=/p/${projectId}`);
        if (!loaded) return setState({ kind: "missing" });
        const readOnly = !canEdit(loaded.role);
        // Reopen the page in the address bar, so reloading doesn't go back to Home.
        const pages = pageBackend(projectId);
        const wanted = new URLSearchParams(location.search).get("page");
        const first = loaded.pages.find((p) => p.id === wanted) ?? loaded.pages.find((p) => p.route === "/")!;
        const { page, warning } = await pages.load(first.id);
        if (cancelled) return;
        const opened = (id: string) => {
          setVersionBackend(versionBackend(id), id);
          void useComments.getState().load(projectId, id);
        };
        setPageBackend(pages, {
          opened: (p) => {
            opened(p.id);
            openLivePage(p.id);
            history.replaceState(null, "", p.route === "/" ? location.pathname : `?page=${p.id}`);
          },
          changed: () => pingPeers("pages"),
        });
        usePages.setState({ list: sortPages(loaded.pages) });
        setPageSaver({ save: savePage, delay: 1200 });
        setProjectSaver({ save: (p, name) => saveProject(projectId, p, name), delay: 1200 });
        const files = assetBackend(projectId);
        setAssetBackend({
          ...files,
          // Tell collaborators to refresh their Assets panel.
          upload: async (...a) => {
            await files.upload(...a);
            pingPeers("assets");
          },
          remove: async (id) => {
            await files.remove(id);
            pingPeers("assets");
          },
        });
        useEditor.getState().hydrate({ ...page, root: refreshCopies(page.root, loaded.project.components) }, { readOnly });
        useProject.getState().hydrate(loaded.project, { readOnly });
        stopLive = startLive({ projectId, me, role: loaded.role, joined: syncName });
        window.addEventListener("focus", syncName);
        void useMembers.getState().load(projectId);
        opened(page.id);
        setState({ kind: "ready", info: { projectId, role: loaded.role, linkRole: loaded.linkRole, me }, warning: loaded.warning ?? warning });
      } catch (e) {
        if (!cancelled) setState({ kind: "error", message: (e as Error).message });
      }
    })();
    return () => {
      cancelled = true;
      window.removeEventListener("focus", syncName);
      // Send changes still waiting for autosave before the savers go away.
      void flushPage();
      flushProject();
      stopLive?.();
      setPageSaver(null);
      setProjectSaver(null);
      setVersionBackend(null);
      setPageBackend(null);
      setAssetBackend(null);
    };
  }, [projectId]);

  const ready = state.kind === "ready" ? state.info : null;
  const info = useMemo<CloudInfo | null>(() => ready && { ...ready, pageId }, [ready, pageId]);

  if (state.kind === "loading") return <Notice title="Opening project…" />;
  if (state.kind === "missing")
    return (
      <Notice title="This project isn't available">
        It doesn't exist, or it hasn't been shared with you. Ask its owner to share it with your email.
      </Notice>
    );
  if (state.kind === "error")
    return (
      <Notice title="The project couldn't be opened">
        {state.message}. Check your connection and reload.
      </Notice>
    );
  return (
    <>
      <PeerSync projectId={info!.projectId} pageId={info!.pageId} />
      <EditorShell cloud={info!} warning={state.warning} />
    </>
  );
}

/** Reload comments (for the canvas pins too) and the page list when a collaborator changes them. */
function PeerSync({ projectId, pageId }: { projectId: string; pageId: string }) {
  const tick = useLive((s) => s.commentsTick);
  useEffect(() => {
    if (tick) void useComments.getState().load(projectId, pageId);
  }, [tick, projectId, pageId]);
  const pagesTick = useLive((s) => s.pagesTick);
  useEffect(() => {
    if (pagesTick) void usePages.getState().refresh();
  }, [pagesTick]);
  return null;
}

function Notice({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <main className="sb-auth">
      <div className="sb-auth-card" role={children ? "alert" : "status"}>
        <h1>{title}</h1>
        {children && <p className="sb-hint">{children}</p>}
        {children && (
          <Link className="sb-btn" href="/projects">
            All projects
          </Link>
        )}
      </div>
    </main>
  );
}
