"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { labelsFor } from "@/lib/blocks";
import { useComments } from "@/lib/cloud/comments";
import { canComment } from "@/lib/cloud/config";
import type { Comment, Member } from "@/lib/cloud/data";
import { colorFor as colorOf } from "@/lib/cloud/live";
import { useMembers } from "@/lib/cloud/members";
import { findBlock } from "@/lib/tree";
import { useEditor } from "@/store/editor";
import { Icon } from "@/components/editor/icons";
import { useCloud } from "./context";

const when = (iso: string) => {
  const d = new Date(iso);
  const s = (Date.now() - d.getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (new Date().toDateString() === d.toDateString()) return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return d.toLocaleDateString([], { day: "numeric", month: "short" });
};

/** "@Name" for a member, as typed into comments. Spaces become dots so the mention stays one word. */
const handle = (m: Member) => `@${m.name.replace(/\s+/g, ".")}`;

/** Comments pinned to blocks: write, reply, resolve; @mention people in the project. */
export function CommentsPanel() {
  const cloud = useCloud()!;
  const { list, error, focus, load, add } = useComments();
  const members = useMembers((s) => s.list);
  const selection = useEditor((s) => s.selection);
  const root = useEditor((s) => s.page.root);
  const labels = labelsFor(root);
  const [filter, setFilter] = useState<"open" | "resolved">("open");
  const [onlyBlock, setOnlyBlock] = useState(false);
  const mayComment = canComment(cloud.role);

  useEffect(() => {
    void load(cloud.projectId, cloud.pageId);
  }, [cloud.projectId, cloud.pageId, load]);
  useEffect(() => {
    void useMembers.getState().load(cloud.projectId);
  }, [cloud.projectId]);
  useEffect(() => {
    if (focus) {
      setOnlyBlock(true);
      setFilter("open");
    }
  }, [focus]);

  const target = selection.length === 1 && selection[0] !== root.id ? selection[0] : null;
  const threads = list.filter((c) => !c.parentId && (filter === "resolved" ? c.resolved : !c.resolved) && (!onlyBlock || !target || c.blockId === target));
  const replies = (id: string) => list.filter((c) => c.parentId === id);
  const byId = useMemo(() => new Map(members.map((m) => [m.userId, m])), [members]);

  return (
    <div className="sb-panel">
      <div className="sb-panel-head">
        <h2 className="sb-panel-title">Comments</h2>
        <div className="sb-segment" role="group" aria-label="Show">
          <button aria-pressed={filter === "open"} onClick={() => setFilter("open")}>
            Open
          </button>
          <button aria-pressed={filter === "resolved"} onClick={() => setFilter("resolved")}>
            Resolved
          </button>
        </div>
        {target && (
          <label className="sb-check">
            <input type="checkbox" checked={onlyBlock} onChange={(e) => setOnlyBlock(e.target.checked)} />
            Only {labels.get(target) ?? "this block"}
          </label>
        )}
        {mayComment && (
          <Composer
            key={target ?? "page"}
            members={members}
            placeholder={target ? `Comment on ${labels.get(target) ?? "this block"}…` : "Comment on the page… select a block to pin it there"}
            submit={(body) => add({ blockId: target, parentId: null, body })}
          />
        )}
        {error && (
          <p className="sb-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="sb-panel-body">
        {threads.length === 0 ? (
          <p className="sb-hint">
            {filter === "resolved" ? "No resolved comments." : onlyBlock && target ? "No open comments on this block." : "No open comments on this page."}
          </p>
        ) : (
          <ol className="sb-thread-list">
            {threads.map((c) => (
              <Thread key={c.id} c={c} replies={replies(c.id)} byId={byId} members={members} labels={labels} mayComment={mayComment} />
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}

function Thread({
  c,
  replies,
  byId,
  members,
  labels,
  mayComment,
}: {
  c: Comment;
  replies: Comment[];
  byId: Map<string, Member>;
  members: Member[];
  labels: Map<string, string>;
  mayComment: boolean;
}) {
  const cloud = useCloud()!;
  const { add, resolve } = useComments.getState();
  const [replying, setReplying] = useState(false);
  const exists = useEditor((s) => (c.blockId ? !!findBlock(s.page.root, c.blockId) : true));
  const goTo = () => {
    if (!c.blockId || !exists) return;
    useEditor.getState().select(c.blockId);
    document.querySelector(`[data-block-id="${CSS.escape(c.blockId)}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" });
  };
  return (
    <li className="sb-thread" data-resolved={c.resolved || undefined}>
      <div className="sb-thread-top">
        {c.blockId ? (
          <button className="sb-link" onClick={goTo} disabled={!exists} title={exists ? "Select this block" : undefined}>
            {exists ? (labels.get(c.blockId) ?? "Block") : "Deleted block"}
          </button>
        ) : (
          <span className="sb-hint">Page</span>
        )}
        {mayComment && (
          <button className="sb-btn sb-btn--sm" onClick={() => resolve(c.id, !c.resolved)}>
            <Icon name={c.resolved ? "back" : "check"} size={14} />
            {c.resolved ? "Reopen" : "Resolve"}
          </button>
        )}
      </div>
      <Message c={c} byId={byId} members={members} mine={c.authorId === cloud.me.id} owner={cloud.role === "owner"} />
      {replies.map((r) => (
        <Message key={r.id} c={r} byId={byId} members={members} mine={r.authorId === cloud.me.id} owner={cloud.role === "owner"} reply />
      ))}
      {mayComment &&
        (replying ? (
          <Composer
            members={members}
            placeholder="Reply…"
            autoFocus
            onCancel={() => setReplying(false)}
            submit={async (body) => {
              const ok = await add({ blockId: c.blockId, parentId: c.id, body });
              if (ok) setReplying(false);
              return ok;
            }}
          />
        ) : (
          <button className="sb-link" onClick={() => setReplying(true)}>
            Reply
          </button>
        ))}
    </li>
  );
}

function Message({ c, byId, members, mine, owner, reply }: { c: Comment; byId: Map<string, Member>; members: Member[]; mine: boolean; owner: boolean; reply?: boolean }) {
  const author = byId.get(c.authorId);
  return (
    <div className="sb-msg" data-reply={reply || undefined}>
      <div className="sb-msg-head">
        <Avatar name={author?.name ?? "?"} id={c.authorId} />
        <strong>{mine ? "You" : (author?.name ?? "Former member")}</strong>
        <small>{when(c.createdAt)}</small>
        {(mine || owner) && (
          <button
            className="sb-icon-btn sb-icon-btn--sm"
            aria-label="Delete comment"
            title="Delete"
            onClick={() => {
              if (confirm(reply ? "Delete this reply?" : "Delete this comment and its replies?")) void useComments.getState().remove(c.id);
            }}
          >
            <Icon name="trash" size={13} />
          </button>
        )}
      </div>
      <p className="sb-msg-body">{withMentions(c.body, members)}</p>
    </div>
  );
}

/** Highlight @mentions of people in the project. */
function withMentions(body: string, members: Member[]) {
  const handles = new Set(members.map((m) => handle(m).toLowerCase()));
  return body.split(/(@[\w.\-]+)/g).map((part, i) =>
    part.startsWith("@") && handles.has(part.toLowerCase()) ? (
      <mark key={i} className="sb-mention">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export function Avatar({ name, id, size = 22 }: { name: string; id: string; size?: number }) {
  return (
    <span className="sb-avatar" style={{ width: size, height: size, ["--who" as string]: colorOf(id) }} aria-hidden="true">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function Composer({
  members,
  placeholder,
  submit,
  autoFocus,
  onCancel,
}: {
  members: Member[];
  placeholder: string;
  submit: (body: string) => Promise<boolean>;
  autoFocus?: boolean;
  onCancel?: () => void;
}) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const suggestions = query === null ? [] : members.filter((m) => handle(m).toLowerCase().startsWith(`@${query.toLowerCase()}`)).slice(0, 5);

  const onChange = (v: string, caret: number) => {
    setBody(v);
    const m = /@([\w.\-]*)$/.exec(v.slice(0, caret));
    setQuery(m ? m[1] : null);
  };
  const pick = (m: Member) => {
    const el = area.current!;
    const caret = el.selectionStart;
    const before = body.slice(0, caret).replace(/@([\w.\-]*)$/, `${handle(m)} `);
    const next = before + body.slice(caret);
    setBody(next);
    setQuery(null);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(before.length, before.length);
    });
  };
  const send = async () => {
    const text = body.trim();
    if (!text || busy) return;
    setBusy(true);
    if (await submit(text)) setBody("");
    setBusy(false);
  };

  return (
    <div className="sb-composer">
      <textarea
        ref={area}
        rows={2}
        value={body}
        maxLength={5000}
        placeholder={placeholder}
        aria-label={placeholder}
        autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value, e.target.selectionStart)}
        onKeyDown={(e) => {
          if (suggestions.length && (e.key === "Enter" || e.key === "Tab")) {
            e.preventDefault();
            pick(suggestions[0]);
          } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            void send();
          } else if (e.key === "Escape") {
            if (query !== null) setQuery(null);
            else onCancel?.();
          }
        }}
      />
      {suggestions.length > 0 && (
        <ul className="sb-mention-list" role="listbox" aria-label="Mention someone">
          {suggestions.map((m, i) => (
            <li key={m.userId} role="option" aria-selected={i === 0}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(m)}>
                <Avatar name={m.name} id={m.userId} size={18} />
                {m.name} <small>{m.email}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="sb-composer-actions">
        <small className="sb-hint">@ to mention · ⌘↩ to send</small>
        {onCancel && (
          <button className="sb-btn sb-btn--sm" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="sb-btn sb-btn--primary sb-btn--sm" onClick={send} disabled={!body.trim() || busy}>
          {busy ? "Sending…" : "Send"}
        </button>
      </div>
    </div>
  );
}
