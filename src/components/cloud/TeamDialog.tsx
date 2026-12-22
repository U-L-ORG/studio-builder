"use client";

import { useCallback, useEffect, useState } from "react";
import {
  TEAM_ROLE_LABELS,
  cancelInvite,
  deleteWorkspace,
  inviteToWorkspace,
  inviteUrl,
  isAdmin,
  loadTeam,
  removeTeammate,
  renameWorkspace,
  setTeamRole,
  setWorkspaceLink,
  type Team,
  type TeamRole,
  type Workspace,
} from "@/lib/cloud/workspaces";
import { Icon } from "@/components/editor/icons";
import { Avatar } from "./CommentsPanel";
import { AskDialog, Dialog } from "./ui";

const ROLES: TeamRole[] = ["admin", "editor", "commenter", "viewer"];
const LINK_ROLES: TeamRole[] = ["editor", "commenter", "viewer"];
const roleOptions = (roles: TeamRole[]) =>
  roles.map((r) => (
    <option key={r} value={r}>
      {TEAM_ROLE_LABELS[r]}
    </option>
  ));

/** People in a workspace, its invite link, name and deletion. `onChange` refreshes the page behind it. */
export function TeamDialog({ workspace: ws, meId, onChange, onClose }: { workspace: Workspace; meId: string; onChange: () => void; onClose: () => void }) {
  const admin = isAdmin(ws.role);
  const [team, setTeam] = useState<Team | null>(null);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("editor");
  const [name, setName] = useState(ws.name);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [sure, setSure] = useState<{ title: string; text: string; action: string; run: () => Promise<void> } | null>(null);

  const reload = useCallback(() => loadTeam(ws.id).then(setTeam, (e) => setError((e as Error).message)), [ws.id]);
  useEffect(() => void reload(), [reload]);

  const act = async (fn: () => Promise<string | void>) => {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      const said = await fn();
      await reload();
      if (said) setNote(said);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const copy = async (token: string) => {
    const url = inviteUrl(token);
    return navigator.clipboard.writeText(url).then(
      () => "Invite link copied.",
      () => url,
    );
  };

  if (sure) return <AskDialog title={sure.title} text={sure.text} action={sure.action} danger onSubmit={sure.run} onClose={() => setSure(null)} />;

  return (
    <Dialog title={ws.name} onClose={onClose}>
      {admin && (
        <>
          <form
            className="sb-share-invite"
            onSubmit={(e) => {
              e.preventDefault();
              const who = email.trim();
              void act(async () => {
                const done = await inviteToWorkspace(ws.id, who, role);
                setEmail("");
                return done === "added" ? `${who} can now open every project here.` : `${who} joins when they first sign in with that email. If they have no account yet, add one in Supabase under Authentication, Users.`;
              });
            }}
          >
            <label className="sb-field" style={{ flex: 1 }}>
              <span>Invite by email</span>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@studio.com" />
            </label>
            <label className="sb-field">
              <span>Access</span>
              <select value={role} onChange={(e) => setRole(e.target.value as TeamRole)}>
                {roleOptions(ROLES)}
              </select>
            </label>
            <button className="sb-btn sb-btn--primary" type="submit" disabled={busy}>
              Invite
            </button>
          </form>
          <p className="sb-hint">They get every project in this workspace. Admins also manage people and can archive, move and delete projects.</p>
        </>
      )}
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      {note && (
        <p className="sb-hint" role="status">
          {note}
        </p>
      )}

      <h3 className="sb-section-title">People</h3>
      {!team && !error && <p className="sb-hint">Loading…</p>}
      <ul className="sb-member-list">
        {team?.people.map((m) => {
          const me = m.userId === meId;
          return (
            <li key={m.userId}>
              <Avatar name={m.name} id={m.userId} size={28} />
              <span className="sb-member-who">
                <strong>
                  {m.name}
                  {me && " (you)"}
                </strong>
                <small>{m.email}</small>
              </span>
              {admin && !me && m.role !== "owner" ? (
                <>
                  <select aria-label={`Access for ${m.name}`} value={m.role} disabled={busy} onChange={(e) => void act(() => setTeamRole(ws.id, m.userId, e.target.value as TeamRole))}>
                    {roleOptions(ROLES)}
                  </select>
                  <button
                    className="sb-icon-btn sb-icon-btn--sm"
                    aria-label={`Remove ${m.name}`}
                    title="Remove"
                    disabled={busy}
                    onClick={() =>
                      setSure({
                        title: `Remove ${m.name}?`,
                        text: "They lose access to every project in this workspace. Projects they made stay here and go to the workspace's owner.",
                        action: "Remove",
                        run: async () => {
                          await removeTeammate(ws.id, m.userId);
                          await reload();
                        },
                      })
                    }
                  >
                    <Icon name="x" size={14} />
                  </button>
                </>
              ) : (
                <span className="sb-hint">{TEAM_ROLE_LABELS[m.role]}</span>
              )}
            </li>
          );
        })}
        {team?.invites.map((i) => (
          <li key={i.email}>
            <span className="sb-member-who">
              <strong>{i.email}</strong>
              <small>Invited, hasn&apos;t signed in yet</small>
            </span>
            <span className="sb-hint">{TEAM_ROLE_LABELS[i.role]}</span>
            <button className="sb-icon-btn sb-icon-btn--sm" aria-label={`Cancel the invite for ${i.email}`} title="Cancel invite" disabled={busy} onClick={() => void act(() => cancelInvite(ws.id, i.email))}>
              <Icon name="x" size={14} />
            </button>
          </li>
        ))}
      </ul>

      {admin && team && (
        <>
          <h3 className="sb-section-title">Invite link</h3>
          <div className="sb-share-link">
            <select
              aria-label="Who can join with the link"
              value={team.link?.role ?? ""}
              disabled={busy}
              onChange={(e) => {
                const r = (e.target.value || null) as TeamRole | null;
                void act(async () => {
                  await setWorkspaceLink(ws.id, r);
                  return r ? "New link made. Any older link stopped working." : "The link is off.";
                });
              }}
            >
              <option value="">Off</option>
              {LINK_ROLES.map((r) => (
                <option key={r} value={r}>
                  Anyone with the link joins: {TEAM_ROLE_LABELS[r].toLowerCase()}
                </option>
              ))}
            </select>
            <button className="sb-btn" type="button" disabled={!team.link} onClick={async () => setNote(await copy(team.link!.token))}>
              <Icon name="link" size={15} />
              Copy link
            </button>
          </div>

          <h3 className="sb-section-title">Workspace</h3>
          <form
            className="sb-share-link"
            onSubmit={(e) => {
              e.preventDefault();
              void act(async () => {
                await renameWorkspace(ws.id, name.trim());
                onChange();
                return "Renamed.";
              });
            }}
          >
            <input className="sb-input" aria-label="Workspace name" required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
            <button className="sb-btn" type="submit" disabled={busy || !name.trim() || name.trim() === ws.name}>
              Rename
            </button>
          </form>
        </>
      )}
      <div className="sb-dialog-foot">
        {ws.role === "owner" ? (
          <button
            className="sb-btn sb-btn--danger"
            onClick={() =>
              setSure({
                title: `Delete ${ws.name}?`,
                text: "Only an empty workspace can be deleted. Its folders and invites go, and its people lose it. This can't be undone.",
                action: "Delete workspace",
                run: async () => {
                  await deleteWorkspace(ws.id);
                  onChange();
                  onClose();
                },
              })
            }
          >
            Delete workspace
          </button>
        ) : (
          <button
            className="sb-btn sb-btn--danger"
            onClick={() =>
              setSure({
                title: `Leave ${ws.name}?`,
                text: "You lose access to every project in it. Projects you made there stay and go to the workspace's owner.",
                action: "Leave",
                run: async () => {
                  await removeTeammate(ws.id, meId);
                  onChange();
                  onClose();
                },
              })
            }
          >
            Leave workspace
          </button>
        )}
      </div>
    </Dialog>
  );
}
