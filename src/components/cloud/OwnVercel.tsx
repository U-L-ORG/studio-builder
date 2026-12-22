"use client";

import { useCallback, useEffect, useState } from "react";
import { canEdit } from "@/lib/cloud/config";
import { useMembers } from "@/lib/cloud/members";
import { ownGoLive, ownSite, ownStage } from "@/lib/cloud/own-vercel";
import type { OwnSite, Version } from "@/lib/vercel/types";
import { flushProject, useProject } from "@/store/project";
import { usePages } from "@/store/pages";
import { useCloud } from "./context";
import { AskDialog } from "./ui";

const when = (at: number) => new Date(at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** The part of the Publish window that uses the key in PUBLISH_VERCEL_KEY. */
export function OwnVercel() {
  const cloud = useCloud()!;
  const pid = cloud.projectId;
  const members = useMembers((s) => s.list);
  const [site, setSite] = useState<OwnSite | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [ask, setAsk] = useState<Version | null>(null);
  const owner = cloud.role === "owner";
  const name = (id: string) => (id === cloud.me.id ? "you" : (members.find((m) => m.userId === id)?.name ?? "someone else"));
  const building = !!site?.versions.some((v) => v.status === "building" || v.live?.status === "building");

  const load = useCallback(() => ownSite(pid).then(setSite, (e: Error) => setError(e.message)), [pid]);
  useEffect(() => void load(), [load]);
  // Follow builds until they finish; each check starts after the last one ended.
  useEffect(() => {
    if (!building) return;
    const timer = setTimeout(load, 5000);
    return () => clearTimeout(timer);
    // `site` is new after every check, which plans the next one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [building, site]);

  const act = async (what: string, fn: () => Promise<unknown>) => {
    setBusy(what);
    setError(null);
    try {
      await fn();
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(null);
  };
  const stage = () =>
    act("stage", async () => {
      setWarnings([]);
      flushProject();
      const { pages, warnings: unread } = await usePages.getState().loadAll();
      const left = await ownStage(pid, pages, useProject.getState().project, note);
      setWarnings([...unread, ...left]);
      setNote("");
    });

  return (
    <div className="sb-stack">
      <div className="sb-live">
        <div>
          {site?.url ? (
            <a className="sb-link" href={site.url} target="_blank" rel="noopener noreferrer">
              {site.url.replace("https://", "")}
            </a>
          ) : (
            <strong>{site ? "Not live yet" : error ? "Not connected" : "Loading…"}</strong>
          )}
          {site?.account && <small className="sb-hint">Vercel account: {site.account}</small>}
        </div>
      </div>
      {canEdit(cloud.role) && (
        <form
          className="sb-share-invite"
          onSubmit={(e) => {
            e.preventDefault();
            void stage();
          }}
        >
          <label className="sb-field" style={{ flex: 1 }}>
            <span>What changed (optional)</span>
            <input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder="e.g. New pricing section" />
          </label>
          <button className="sb-btn sb-btn--primary" type="submit" disabled={!!busy || !site}>
            {busy === "stage" ? "Publishing…" : "Publish to staging"}
          </button>
        </form>
      )}
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      {warnings.length > 0 && (
        <div role="status">
          <p className="sb-hint">Published, with things to check:</p>
          <ul className="sb-hint">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      <h3 className="sb-section-title">Versions</h3>
      {site && !site.versions.length && <p className="sb-hint">Nothing published yet.</p>}
      <ul className="sb-releases">
        {site?.versions.map((v) => {
          const isLive = v.id === site.current;
          const [text, tone] =
            v.live?.status === "building"
              ? ["Going live…", ""]
              : isLive
                ? ["Live", "sb-pill--ok"]
                : v.live?.status === "failed"
                  ? ["Didn't go live", "sb-pill--danger"]
                  : v.status === "building"
                    ? ["Building…", ""]
                    : v.status === "failed"
                      ? ["Failed", "sb-pill--danger"]
                      : [v.live ? "Was live" : "Staging", ""];
          const problem = v.live?.error ?? v.error;
          return (
            <li key={v.id}>
              <div className="sb-release-head">
                <strong>{v.note || "No note"}</strong>
                <span className={`sb-pill ${tone}`}>{text}</span>
              </div>
              <small className="sb-hint">
                {when(v.at)}, by {name(v.by)}
              </small>
              {problem && <p className="sb-error">{problem}</p>}
              {v.status === "ready" && (
                <div className="sb-release-actions">
                  <a className="sb-btn" href={v.url} target="_blank" rel="noopener noreferrer">
                    Open staging
                  </a>
                  {owner && !isLive && v.live?.status !== "building" && (
                    <button className="sb-btn" disabled={!!busy} onClick={() => setAsk(v)}>
                      {v.live?.status === "ready" ? "Go back to this" : "Go live"}
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {ask && (
        <AskDialog
          title={site?.current ? "Replace the live site?" : "Put this version live?"}
          text={`Visitors will see the version from ${when(ask.at)} in a minute or two.${site?.current ? " You can go back to the current one later." : ""}`}
          action="Go live"
          onClose={() => setAsk(null)}
          onSubmit={async () => {
            await ownGoLive(pid, ask.id);
            await load();
          }}
        />
      )}
    </div>
  );
}
