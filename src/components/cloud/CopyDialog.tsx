"use client";

import { useEffect, useRef, useState } from "react";
import { copyProject } from "@/lib/cloud/data";
import { canAdd, type Home, type HomeProject } from "@/lib/cloud/workspaces";
import { copyName } from "@/lib/project-file";
import { PlaceFields, type Place } from "./PlaceFields";
import { Dialog } from "./ui";

/** Copy a project into another workspace, or beside itself. The original is only read. */
export function CopyDialog({ project: p, home, onDone, onClose }: { project: HomeProject; home: Home; onDone: (to: Place) => Promise<void>; onClose: () => void }) {
  const targets = home.workspaces.filter((w) => canAdd(w.role));
  const nameIn = (ws: string) => copyName(p.name, home.projects.filter((x) => x.workspaceId === ws).map((x) => x.name));
  const [to, setTo] = useState<Place>({ ws: (targets.find((w) => w.id !== p.workspaceId) ?? targets[0]).id, folder: "" });
  /** null until the person types one: it then follows the chosen workspace. */
  const [typed, setTyped] = useState<string | null>(null);
  const name = typed ?? nameIn(to.ws);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Set while copying; closing the dialog cancels the copy. */
  const working = useRef<AbortController | null>(null);

  // Closing the tab halfway would leave an unfinished project behind.
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => void (working.current && e.preventDefault());
    window.addEventListener("beforeunload", leave);
    return () => {
      window.removeEventListener("beforeunload", leave);
      working.current?.abort();
    };
  }, []);

  const run = async () => {
    if (working.current) return;
    const job = new AbortController();
    working.current = job;
    setError(null);
    setBusy("Copying…");
    try {
      await copyProject(p.id, {
        name: name.trim(),
        workspaceId: to.ws,
        folderId: to.folder || null,
        signal: job.signal,
        onProgress: (done, total) => setBusy(done < total ? `Copying file ${done + 1} of ${total}…` : "Adding the pages…"),
      });
      working.current = null;
      await onDone(to);
      onClose();
    } catch (e) {
      working.current = null;
      if (job.signal.aborted) return;
      setError(`The project couldn't be copied. ${(e as Error).message}`);
      setBusy(null);
    }
  };

  return (
    <Dialog title={`Copy “${p.name}”`} onClose={onClose}>
      <form
        className="sb-stack"
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
      >
        <PlaceFields workspaces={targets} folders={home.folders} value={to} disabled={!!busy} onChange={setTo} />
        <label className="sb-field">
          <span>Name</span>
          <input required maxLength={120} value={name} disabled={!!busy} onChange={(e) => setTyped(e.target.value)} />
        </label>
        <p className="sb-hint">
          Everyone in {targets.find((w) => w.id === to.ws)?.name} gets access to the copy. Pages, design and files are copied; comments, history and the published site aren&apos;t. If the site has a database, both projects use the same one.
        </p>
        {error && (
          <p className="sb-error" role="alert">
            {error}
          </p>
        )}
        <div className="sb-dialog-foot">
          {busy && (
            <p className="sb-hint sb-import-busy" role="status">
              {busy}
            </p>
          )}
          <button type="button" className="sb-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="sb-btn sb-btn--primary" disabled={!!busy || !name.trim()}>
            Copy project
          </button>
        </div>
      </form>
    </Dialog>
  );
}
