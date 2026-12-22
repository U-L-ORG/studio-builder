"use client";

import type { Folder, Workspace } from "@/lib/cloud/workspaces";

export type Place = { ws: string; folder: string };

/** Choose a workspace and one of its folders ("" for none). */
export function PlaceFields({ workspaces, folders, value, disabled, onChange }: { workspaces: Workspace[]; folders: Folder[]; value: Place; disabled?: boolean; onChange: (p: Place) => void }) {
  return (
    <>
      <label className="sb-field">
        <span>Workspace</span>
        <select value={value.ws} disabled={disabled || workspaces.length < 2} onChange={(e) => onChange({ ws: e.target.value, folder: "" })}>
          {workspaces.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </label>
      <label className="sb-field">
        <span>Folder</span>
        <select value={value.folder} disabled={disabled} onChange={(e) => onChange({ ...value, folder: e.target.value })}>
          <option value="">No folder</option>
          {folders
            .filter((f) => f.workspaceId === value.ws)
            .map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
        </select>
      </label>
    </>
  );
}
