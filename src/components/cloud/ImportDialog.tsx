"use client";

import { useEffect, useRef, useState } from "react";
import { formatBytes } from "@/lib/assets";
import { importProject } from "@/lib/cloud/data";
import { readProjectZip, type ProjectBundle } from "@/lib/project-file";
import { Dialog } from "./ui";

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** "Café" → "Café (imported)" when a project already has that name, so the two can be told apart. */
function freeName(name: string, taken: string[]): string {
  let free = name;
  for (let i = 1; taken.includes(free); i++) free = `${name} (imported${i > 1 ? ` ${i}` : ""})`;
  return free;
}

/** Choose (or drop) an exported zip and open it as a new project. Existing projects are never changed. */
export function ImportDialog({ taken, workspaceId, folderId, onOpen, onClose }: { taken: string[]; workspaceId?: string; folderId?: string | null; onOpen: (id: string) => void; onClose: () => void }) {
  const [bundle, setBundle] = useState<ProjectBundle | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  /** Set while importing; closing the dialog cancels the import. */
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

  const choose = async (file: File | undefined) => {
    if (!file || working.current) return;
    setBundle(null);
    setError(null);
    setBusy("Reading the zip…");
    try {
      const b = await readProjectZip(file);
      setBundle(b);
      setName(freeName(b.project.settings.name || "Untitled project", taken));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const run = async () => {
    if (!bundle || working.current) return;
    const job = new AbortController();
    working.current = job;
    setError(null);
    setBusy("Importing…");
    try {
      const id = await importProject(bundle, {
        name: name.trim(),
        workspaceId,
        folderId,
        signal: job.signal,
        onProgress: (done, total) => setBusy(done < total ? `Uploading file ${done + 1} of ${total}…` : "Adding the pages…"),
      });
      working.current = null;
      onOpen(id);
    } catch (e) {
      working.current = null;
      if (job.signal.aborted) return;
      setError(`The project couldn't be imported. ${(e as Error).message}`);
      setBusy(null);
    }
  };

  return (
    <Dialog title="Import project" onClose={onClose}>
      <form
        className="sb-stack"
        onSubmit={(e) => {
          e.preventDefault();
          void run();
        }}
      >
        <p className="sb-dialog-text">Choose a zip you downloaded with Export. It opens as a new project, ready to edit, and your other projects stay as they are.</p>
        <input ref={picker} type="file" accept=".zip,application/zip" hidden aria-label="Exported zip" onChange={(e) => (void choose(e.target.files?.[0]), (e.target.value = ""))} />
        <button
          type="button"
          className="sb-import-drop"
          data-over={over || undefined}
          disabled={!!busy}
          onClick={() => picker.current?.click()}
          onDragOver={(e) => (e.preventDefault(), setOver(true))}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void choose(e.dataTransfer.files[0]);
          }}
        >
          {bundle ? (
            <>
              <strong>{bundle.project.settings.name || "Untitled project"}</strong>
              <span>
                {count(bundle.pages.length, "page")}, {count(bundle.assets.length, "uploaded file")}
                {bundle.assets.length > 0 && ` (${formatBytes(bundle.assets.reduce((n, a) => n + a.size, 0))})`}. Click to choose another zip.
              </span>
            </>
          ) : (
            <>
              <strong>Choose a zip</strong>
              <span>or drop it here</span>
            </>
          )}
        </button>
        {bundle && (
          <label className="sb-field">
            <span>Name</span>
            <input required maxLength={120} value={name} disabled={!!busy} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        {!!bundle?.missing.length && (
          <p className="sb-error" role="status">
            {count(bundle.missing.length, "uploaded file")} {bundle.missing.length === 1 ? "is" : "are"} no longer in this zip and will be missing: {bundle.missing.join(", ")}.
          </p>
        )}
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
          <button type="submit" className="sb-btn sb-btn--primary" disabled={!bundle || !!busy || !name.trim()}>
            Import project
          </button>
        </div>
      </form>
    </Dialog>
  );
}
