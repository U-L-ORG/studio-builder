"use client";

import { useEffect, useState } from "react";
import { canEdit } from "@/lib/cloud/config";
import { useMembers } from "@/lib/cloud/members";
import { declineRelease, goLive, isBuilding, liveRelease, publishToStaging, requestApproval, usePublish, type Release, type Setup } from "@/lib/cloud/publish";
import { vercelAccount } from "@/lib/cloud/own-vercel";
import type { Account } from "@/lib/vercel/types";
import { flushProject, useProject } from "@/store/project";
import { usePages } from "@/store/pages";
import { useCloud } from "./context";
import { OwnVercel } from "./OwnVercel";
import { AskDialog, Dialog } from "./ui";

const when = (iso: string) => new Date(iso).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const SETUP: Record<Exclude<Setup, null>, string> = {
  database: "The database needs an update: run supabase/migrations/0005_publishing.sql.",
  function: "The “publish” function isn't running in Supabase yet.",
  token: "Vercel isn't connected yet: the function needs a VERCEL_TOKEN secret.",
};

type Target = "studio" | "own";
const TARGET_KEY = (pid: string) => `sb-publish-to:${pid}`;
const savedTarget = (pid: string): Target | null => {
  try {
    const v = localStorage.getItem(TARGET_KEY(pid));
    return v === "own" || v === "studio" ? v : null;
  } catch {
    return null;
  }
};

/** Publish to staging, ask for approval, put a version live, or go back to an earlier one. */
export function PublishDialog({ onClose }: { onClose: () => void }) {
  const cloud = useCloud()!;
  const pid = cloud.projectId;
  const { list, loaded, setup, error: loadError } = usePublish();
  const members = useMembers((s) => s.list);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [ask, setAsk] = useState<{ kind: "live" | "decline"; release: Release } | null>(null);
  const [picked, setPicked] = useState<Target | null>(() => savedTarget(pid));
  // undefined: not known yet.
  const [account, setAccount] = useState<Account | null | undefined>(undefined);
  useEffect(() => void vercelAccount().then(setAccount, () => setAccount(null)), []);
  // A site stays where it was published. A new one goes to your own account once that is connected.
  const target: Target = picked ?? (account && loaded && !list.length ? "own" : "studio");
  const pick = (t: Target) => {
    setPicked(t);
    try {
      localStorage.setItem(TARGET_KEY(pid), t);
    } catch {
      // Only remembered until the window closes.
    }
  };
  const owner = cloud.role === "owner";
  const editor = canEdit(cloud.role);
  const live = liveRelease(list);
  const building = list.some(isBuilding);
  const name = (id: string | null) => (id === cloud.me.id ? "you" : (members.find((m) => m.userId === id)?.name ?? "someone who left"));

  useEffect(() => void usePublish.getState().refresh(pid), [pid]);
  // Follow builds until they finish; each check starts after the last one ended.
  useEffect(() => {
    if (!building) return;
    let timer: ReturnType<typeof setTimeout>;
    let on = true;
    const tick = () => {
      timer = setTimeout(async () => {
        await usePublish.getState().refresh(pid);
        if (on) tick();
      }, 4000);
    };
    tick();
    return () => {
      on = false;
      clearTimeout(timer);
    };
  }, [building, pid]);

  const act = async (what: string, fn: () => Promise<unknown>) => {
    setBusy(what);
    setError(null);
    try {
      await fn();
      await usePublish.getState().load(pid);
    } catch (e) {
      setError((e as Error).message || "Publishing isn't set up yet. See docs/PUBLISHING.md.");
    } finally {
      setBusy(null);
    }
  };
  const stage = () =>
    act("stage", async () => {
      setWarnings([]);
      flushProject();
      const { pages, warnings: unread } = await usePages.getState().loadAll();
      const left = await publishToStaging(pid, pages, useProject.getState().project, note);
      setWarnings([...unread, ...left]);
      setNote("");
    });

  if (ask)
    return (
      <AskDialog
        title={ask.kind === "decline" ? "Ask for changes" : live ? "Replace the live site?" : "Put this version live?"}
        text={ask.kind === "decline" ? "This version won't go live. The note is shown to the team." : `Visitors will see the version from ${when(ask.release.created_at)} in a minute or two.${live ? " You can go back to the current one later." : ""}`}
        field={ask.kind === "decline" ? "What should change?" : undefined}
        action={ask.kind === "decline" ? "Send" : "Go live"}
        onClose={() => setAsk(null)}
        onSubmit={async (text) => {
          if (ask.kind === "decline") await declineRelease(pid, ask.release.id, text);
          else await goLive(pid, ask.release.id);
          await usePublish.getState().load(pid);
        }}
      />
    );

  return (
    <Dialog title="Publish" onClose={onClose}>
      <div className="sb-segment" role="group" aria-label="Publish to">
        <button type="button" aria-pressed={target === "studio"} onClick={() => pick("studio")}>
          Studio account
        </button>
        <button type="button" aria-pressed={target === "own"} onClick={() => pick("own")}>
          My Vercel account
        </button>
      </div>
      {target === "own" ? (
        <>
          {live && <p className="sb-hint">This project is also live from the studio account. Publishing here makes a second site with its own address; the first one stays as it is.</p>}
          {account === undefined ? <p className="sb-hint">Loading…</p> : <OwnVercel account={account} onAccount={setAccount} />}
        </>
      ) : (
        <>
          <div className="sb-live">
            <div>
              {live?.live_url ? (
                <>
                  <a className="sb-link" href={live.live_url} target="_blank" rel="noopener noreferrer">
                    {live.live_url.replace("https://", "")}
                  </a>
                  <small className="sb-hint">
                    Live since {when(live.live_at!)}, by {name(live.live_by)}
                  </small>
                </>
              ) : (
                <>
                  <strong>Not live yet</strong>
                  <small className="sb-hint">Publish to staging, check it, then go live.</small>
                </>
              )}
            </div>
          </div>

          {setup && (
            <p className="sb-home-note" role="status" style={{ marginBottom: 0 }}>
              {SETUP[setup]} The steps are in <code>docs/PUBLISHING.md</code>.
            </p>
          )}
          {editor && !setup && (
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
              <button className="sb-btn sb-btn--primary" type="submit" disabled={!!busy || !loaded}>
                {busy === "stage" ? "Publishing…" : "Publish to staging"}
              </button>
            </form>
          )}
          {(error ?? loadError) && (
            <p className="sb-error" role="alert">
              {error ?? loadError}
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
          {!loaded && <p className="sb-hint">Loading…</p>}
          {loaded && !list.length && <p className="sb-hint">Nothing published yet.</p>}
          <ul className="sb-releases">
            {list.map((r) => {
              const isLive = r.id === live?.id;
              const [text, tone] = isLive
                ? r.live_status === "ready"
                  ? ["Live", "sb-pill--ok"]
                  : ["", ""]
                : r.live_status === "building"
                  ? ["Going live…", ""]
                  : r.live_status === "failed"
                    ? ["Didn't go live", "sb-pill--danger"]
                    : r.stage_status === "building"
                      ? ["Building…", ""]
                      : r.stage_status === "failed"
                        ? ["Failed", "sb-pill--danger"]
                        : r.review === "requested"
                          ? ["Waiting for approval", ""]
                          : r.review === "declined"
                            ? ["Changes wanted", "sb-pill--danger"]
                            : r.live_status === "ready"
                              ? ["Was live", ""]
                              : ["Staging", ""];
              const problem = r.live_status === "failed" ? r.live_error : r.stage_status === "failed" ? r.stage_error : null;
              const ready = r.stage_status === "ready";
              return (
                <li key={r.id}>
                  <div className="sb-release-head">
                    <strong>{r.note || "No note"}</strong>
                    <span className={`sb-pill ${tone}`}>{text}</span>
                  </div>
                  <small className="sb-hint">
                    {when(r.created_at)}, by {name(r.created_by)}
                    {r.review === "requested" && ` · approval asked by ${name(r.review_by)}`}
                    {r.review === "declined" && r.review_note && ` · ${name(r.review_by)}: “${r.review_note}”`}
                  </small>
                  {problem && <p className="sb-error">{problem}</p>}
                  {ready && (
                    <div className="sb-release-actions">
                      <a className="sb-btn" href={r.stage_url} target="_blank" rel="noopener noreferrer">
                        Open staging
                      </a>
                      {owner && !isLive && r.live_status !== "building" && (
                        <button className={r.review === "requested" ? "sb-btn sb-btn--primary" : "sb-btn"} disabled={!!busy} onClick={() => setAsk({ kind: "live", release: r })}>
                          {r.review === "requested" ? "Approve and go live" : r.live_status === "ready" ? "Go back to this" : "Go live"}
                        </button>
                      )}
                      {owner && r.review === "requested" && (
                        <button className="sb-btn" disabled={!!busy} onClick={() => setAsk({ kind: "decline", release: r })}>
                          Ask for changes
                        </button>
                      )}
                      {!owner && editor && !isLive && r.review !== "requested" && r.live_status !== "building" && (
                        <button className="sb-btn" disabled={!!busy} onClick={() => void act(r.id, () => requestApproval(pid, r.id))}>
                          Ask to go live
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Dialog>
  );
}
