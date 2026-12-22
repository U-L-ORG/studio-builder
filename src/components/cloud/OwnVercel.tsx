"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { canEdit } from "@/lib/cloud/config";
import { useMembers } from "@/lib/cloud/members";
import { connectVercel, disconnectVercel, Disconnected, ownGoLive, ownSite, ownStage } from "@/lib/cloud/own-vercel";
import type { Account, Site, Team, Version } from "@/lib/vercel/types";
import { flushProject, useProject } from "@/store/project";
import { usePages } from "@/store/pages";
import { useCloud } from "./context";
import { AskDialog } from "./ui";

const when = (at: number) => new Date(at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const TOKENS = "https://vercel.com/account/tokens";

/** The part of the Publish window that uses the person's own Vercel account. */
export function OwnVercel({ account, onAccount }: { account: Account | null; onAccount: (a: Account | null) => void }) {
  const [notice, setNotice] = useState<string | null>(null);
  if (!account)
    return (
      <Connect
        notice={notice}
        onConnected={(a) => {
          setNotice(null);
          onAccount(a);
        }}
      />
    );
  return (
    <Versions
      account={account}
      onLost={(why) => {
        setNotice(why);
        onAccount(null);
      }}
    />
  );
}

function Connect({ notice, onConnected }: { notice: string | null; onConnected: (a: Account) => void }) {
  const [key, setKey] = useState("");
  const [teams, setTeams] = useState<Team[] | null>(null);
  const [team, setTeam] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(notice);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const found = await connectVercel(key, team || undefined);
      if ("account" in found) return onConnected(found.account);
      setTeams(found.teams);
      setTeam(found.teams[0].id);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <form className="sb-stack" onSubmit={submit} autoComplete="off">
      <p className="sb-dialog-text">Connect your Vercel account with an API key (Vercel calls it a token). The site then goes to that account.</p>
      <ol className="sb-steps">
        <li>
          Open{" "}
          <a className="sb-link" href={TOKENS} target="_blank" rel="noopener noreferrer">
            your tokens in Vercel
          </a>{" "}
          and type any name.
        </li>
        <li>Under Scope, pick your team, then All Projects.</li>
        <li>Pick when it expires, press Create, and copy the key. Vercel shows it once.</li>
      </ol>
      <label className="sb-field">
        <span>Vercel API key</span>
        <input
          type="password"
          required
          autoComplete="off"
          spellCheck={false}
          maxLength={200}
          value={key}
          onChange={(e) => {
            setKey(e.target.value);
            setTeams(null);
            setTeam("");
          }}
        />
      </label>
      {teams && (
        <label className="sb-field">
          <span>This key works for several accounts. Publish to</span>
          <select value={team} onChange={(e) => setTeam(e.target.value)}>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      <small className="sb-hint">The key stays in this browser for up to 30 days, or until you disconnect or sign out. It isn&apos;t saved in the project, an export or the team&apos;s database.</small>
      <div className="sb-dialog-foot">
        <button className="sb-btn sb-btn--primary" type="submit" disabled={busy || !key.trim()}>
          {busy ? "Connecting…" : "Connect"}
        </button>
      </div>
    </form>
  );
}

function Versions({ account, onLost }: { account: Account; onLost: (why: string | null) => void }) {
  const cloud = useCloud()!;
  const pid = cloud.projectId;
  const members = useMembers((s) => s.list);
  const [site, setSite] = useState<Site | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [ask, setAsk] = useState<Version | null>(null);
  const owner = cloud.role === "owner";
  const name = (id: string) => (id === cloud.me.id ? "you" : (members.find((m) => m.userId === id)?.name ?? "someone else"));
  const building = !!site?.versions.some((v) => v.status === "building" || v.live?.status === "building");

  const failed = useCallback(
    (e: unknown) => {
      if (e instanceof Disconnected) onLost(e.message);
      else setError((e as Error).message);
    },
    [onLost],
  );
  const load = useCallback(() => ownSite(pid).then(setSite, failed), [pid, failed]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void load(), [pid]);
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
      failed(e);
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
            <strong>{site ? "Not live yet" : "Loading…"}</strong>
          )}
          <small className="sb-hint">
            Vercel account: {account.name}. Connected until {new Date(account.until).toLocaleDateString([], { day: "numeric", month: "short" })}.
          </small>
        </div>
        <button className="sb-btn" disabled={!!busy} onClick={() => void disconnectVercel().then(() => onLost(null), failed)}>
          Disconnect
        </button>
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
      {site && !site.versions.length && <p className="sb-hint">Nothing published to this account yet.</p>}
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
