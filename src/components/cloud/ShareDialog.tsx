"use client";

import { useEffect, useRef, useState } from "react";
import { ROLE_LABELS, type Role } from "@/lib/cloud/config";
import { removeMember, setLinkRole, setMemberRole, shareProject } from "@/lib/cloud/data";
import { useMembers } from "@/lib/cloud/members";
import { Icon } from "@/components/editor/icons";
import { Avatar } from "./CommentsPanel";
import { useCloud } from "./context";

const INVITE_ROLES: Role[] = ["editor", "commenter", "viewer"];

/** Who can open this project, and with what access. Only the owner changes it. */
export function ShareDialog({ onClose }: { onClose: () => void }) {
  const cloud = useCloud()!;
  const isOwner = cloud.role === "owner";
  const members = useMembers((s) => s.list);
  const loadError = useMembers((s) => s.error);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("editor");
  const [link, setLink] = useState<Role | null>(cloud.linkRole);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const reload = () => useMembers.getState().load(cloud.projectId);
  useEffect(() => {
    dialog.current?.showModal();
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = async (fn: () => Promise<void>, ok?: string) => {
    setBusy(true);
    setError(null);
    setNote(null);
    try {
      await fn();
      await reload();
      if (ok) setNote(ok);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const url = typeof location === "undefined" ? "" : `${location.origin}/p/${cloud.projectId}`;

  return (
    <dialog ref={dialog} className="sb-dialog" onClose={onClose} aria-labelledby="share-h">
      <div className="sb-dialog-head">
        <h2 id="share-h">Share project</h2>
        <button className="sb-icon-btn sb-icon-btn--sm" aria-label="Close" onClick={() => dialog.current?.close()}>
          <Icon name="x" size={14} />
        </button>
      </div>

      {isOwner && (
        <form
          className="sb-share-invite"
          onSubmit={(e) => {
            e.preventDefault();
            const who = email.trim();
            void act(async () => {
              await shareProject(cloud.projectId, who, role);
              setEmail("");
            }, `Shared with ${who}. They'll find it under Projects.`);
          }}
        >
          <label className="sb-field" style={{ flex: 1 }}>
            <span>Add by email</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@studio.com" />
          </label>
          <label className="sb-field">
            <span>Access</span>
            <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
              {INVITE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </label>
          <button className="sb-btn sb-btn--primary" type="submit" disabled={busy}>
            Share
          </button>
        </form>
      )}
      {isOwner && <p className="sb-hint">For this project only. They need to have signed in once. To give someone every project, invite them to the workspace from the projects page.</p>}
      {(error || loadError) && (
        <p className="sb-error" role="alert">
          {error ?? loadError}
        </p>
      )}
      {note && (
        <p className="sb-hint" role="status">
          {note}
        </p>
      )}

      <h3 className="sb-section-title">People with access</h3>
      <ul className="sb-member-list">
        {members.map((m) => {
          const me = m.userId === cloud.me.id;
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
              {m.via === "workspace" ? (
                <span className="sb-hint">{ROLE_LABELS[m.role]} · workspace</span>
              ) : isOwner && m.role !== "owner" ? (
                <>
                  <select
                    aria-label={`Access for ${m.name}`}
                    value={m.role}
                    disabled={busy}
                    onChange={(e) => void act(() => setMemberRole(cloud.projectId, m.userId, e.target.value as Role))}
                  >
                    {INVITE_ROLES.map((r) => (
                      <option key={r} value={r}>
                        {ROLE_LABELS[r]}
                      </option>
                    ))}
                  </select>
                  <button
                    className="sb-icon-btn sb-icon-btn--sm"
                    aria-label={`Remove ${m.name}`}
                    title="Remove"
                    disabled={busy}
                    onClick={() => confirm(`Remove ${m.name} from this project?`) && void act(() => removeMember(cloud.projectId, m.userId))}
                  >
                    <Icon name="x" size={14} />
                  </button>
                </>
              ) : (
                <span className="sb-hint">{ROLE_LABELS[m.role]}</span>
              )}
            </li>
          );
        })}
      </ul>

      <h3 className="sb-section-title">Link</h3>
      <div className="sb-share-link">
        <select
          aria-label="Anyone signed in with the link"
          value={link ?? ""}
          disabled={!isOwner || busy}
          onChange={(e) => {
            const v = (e.target.value || null) as Role | null;
            void act(async () => {
              await setLinkRole(cloud.projectId, v);
              setLink(v);
            });
          }}
        >
          <option value="">Only the people above</option>
          {INVITE_ROLES.map((r) => (
            <option key={r} value={r}>
              Anyone signed in with the link: {ROLE_LABELS[r].toLowerCase()}
            </option>
          ))}
        </select>
        <button
          className="sb-btn"
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(url);
              setNote("Link copied.");
            } catch {
              setNote(url);
            }
          }}
        >
          <Icon name="link" size={15} />
          Copy link
        </button>
      </div>
      {!isOwner && members.some((m) => m.userId === cloud.me.id && m.via === "project") && (
        <div className="sb-dialog-foot">
          <button
            className="sb-btn sb-btn--danger"
            onClick={() =>
              confirm("Leave this project? You'll need to be shared again to get back in.") &&
              void act(async () => {
                await removeMember(cloud.projectId, cloud.me.id);
                location.assign("/projects");
              })
            }
          >
            Leave project
          </button>
        </div>
      )}
    </dialog>
  );
}
