"use client";

import * as Y from "yjs";
import { create } from "zustand";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { DEFAULT_PROJECT, type Project } from "@/lib/project";
import { useEditor } from "@/store/editor";
import { useProject } from "@/store/project";
import { refreshAssets } from "@/lib/assets";
import { supabase } from "./browser";
import { canEdit, type Role } from "./config";
import type { Me } from "./data";
import { applyDelta, diffNodes, fromNodes, indexBlocks, toNodes, type Delta, type Nodes } from "./nodes";

/**
 * Live editing and presence for one open page.
 * The page is mirrored in a Yjs document (one map entry per block, see nodes.ts) whose updates travel over a
 * private Supabase Realtime channel, "project:<id>". Only project members can join it (see the migration).
 * The database stays the saved copy: each editor saves the merged page as before.
 */

export type Peer = {
  key: string;
  userId: string;
  name: string;
  color: string;
  role: Role;
  selection: string[];
  cursor: { x: number; y: number } | null;
  bp: string;
  /** The page they have open. Cursor and selection only mean something on that page. */
  page: string;
};

type LiveState = {
  status: "off" | "connecting" | "live" | "offline";
  me: (Me & { color: string; key: string }) | null;
  role: Role | null;
  peers: Peer[];
  /** Bumped when someone adds, resolves or deletes a comment. */
  commentsTick: number;
  /** Bumped when someone adds, renames or deletes a page. */
  pagesTick: number;
};

export const useLive = create<LiveState>(() => ({ status: "off", me: null, role: null, peers: [], commentsTick: 0, pagesTick: 0 }));

/** Each person keeps one colour everywhere (derived from their id); the colours are tokens --who-1…8. */
export function colorFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return `var(--who-${(Math.abs(h) % 8) + 1})`;
}

const b64 = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/**
 * Every part of the project is shared. Each editor saves the whole project, so a part left out here would be
 * overwritten by whoever saves next with an older copy of it.
 */
const PROJECT_KEYS = Object.keys(DEFAULT_PROJECT) as (keyof Project)[];

let session: { stop: () => void; presence: (p: Partial<Pick<Peer, "selection" | "cursor" | "bp">>) => void; ping: (event: string) => void; openPage: (id: string) => void } | null = null;

/** Share the cursor (page coordinates) and selection with collaborators. */
export const setPresence = (p: Partial<Pick<Peer, "selection" | "cursor" | "bp">>) => session?.presence(p);
/** The editor opened another page: share that one from now on. */
export const openLivePage = (id: string) => session?.openPage(id);
/** Tell collaborators to reload comments or assets. */
export const pingPeers = (event: "comments" | "assets" | "pages") => session?.ping(event);

/** `joined` runs once this editor has the shared copy, which may be older than the saved one. */
export function startLive(opts: { projectId: string; me: Me; role: Role; joined?: () => void }): () => void {
  session?.stop();
  const { projectId, me, role } = opts;
  const sb = supabase();
  const key = `${me.id}:${Math.random().toString(36).slice(2, 8)}`;
  const color = colorFor(me.id);
  useLive.setState({ status: "connecting", me: { ...me, color, key }, role, peers: [] });

  const doc = new Y.Doc();
  // One map per page, all in one document: switching pages keeps everyone's copy in step.
  let pageId = useEditor.getState().page.id;
  let ynodes = doc.getMap<string>(`nodes:${pageId}`);
  const yproject = doc.getMap<string>("project");
  const editable = canEdit(role);
  let stopped = false;
  let ready = false;

  // ─── Outgoing Yjs updates: batched, and retried if the channel refuses them ───
  let pending: Uint8Array[] = [];
  let flushTimer: ReturnType<typeof setTimeout> | undefined;
  let channel: RealtimeChannel;
  const joined = () => useLive.getState().status === "live";
  const flush = async () => {
    flushTimer = undefined;
    if (!pending.length || stopped) return;
    if (!joined()) {
      flushTimer = setTimeout(flush, 1000);
      return;
    }
    const batch = Y.mergeUpdates(pending);
    pending = [];
    const res = await channel.send({ type: "broadcast", event: "y", payload: { u: b64(batch) } }).catch(() => "error");
    if (res !== "ok" && !stopped) {
      pending.unshift(batch);
      flushTimer = setTimeout(flush, 1000);
    }
  };
  doc.on("update", (u: Uint8Array, origin: unknown) => {
    if (origin === "remote") return;
    pending.push(u);
    if (!flushTimer) flushTimer = setTimeout(flush, 80);
  });

  // ─── Local page → Yjs ───
  let mirrored: Nodes = new Map();
  let mirroredProject: Partial<Record<(typeof PROJECT_KEYS)[number], string>> = {};
  let applyingRemote = false;

  const pushPage = () => {
    if (!ready || applyingRemote || !editable) return;
    const { page } = useEditor.getState();
    // Between opening a page and openPage() the editor already shows the new one.
    if (page.id !== pageId) return;
    const next = toNodes(page.root);
    const d = diffNodes(mirrored, next);
    mirrored = next;
    if (!d.size) return;
    doc.transact(() => {
      for (const [id, v] of d) v === null ? ynodes.delete(id) : ynodes.set(id, v);
    }, "local");
  };
  const pushProject = () => {
    if (!ready || applyingRemote || !editable) return;
    const p = useProject.getState().project;
    doc.transact(() => {
      for (const k of PROJECT_KEYS) {
        const v = JSON.stringify(p[k]);
        if (mirroredProject[k] !== v) {
          mirroredProject[k] = v;
          yproject.set(k, v);
        }
      }
    }, "local");
  };
  const unsubPage = useEditor.subscribe((s, prev) => s.page.root !== prev.page.root && pushPage());
  const unsubProject = useProject.subscribe((s, prev) => s.project !== prev.project && pushProject());

  // ─── Yjs → local page ───
  const onNodes = (e: Y.YMapEvent<string>, tx: Y.Transaction) => {
    if (tx.origin === "local" || !ready || useEditor.getState().page.id !== pageId) return;
    const delta: Delta = new Map();
    for (const id of e.keysChanged) delta.set(id, ynodes.get(id) ?? null);
    const ed = useEditor.getState();
    const root = fromNodes((id) => ynodes.get(id), ed.page.root.id, indexBlocks(ed.page.root));
    if (!root) return;
    applyingRemote = true;
    try {
      ed.applyRemote(root, (old) => applyDelta(old, delta));
      mirrored = toNodes(root);
    } finally {
      applyingRemote = false;
    }
  };
  ynodes.observe(onNodes);

  /** Take the shared copy of the open page if others have one, else share the saved one. */
  const joinPage = (others: boolean) => {
    if (ynodes.size && others) {
      const ed = useEditor.getState();
      const root = fromNodes((id) => ynodes.get(id), ed.page.root.id, indexBlocks(ed.page.root));
      if (root && root !== ed.page.root) {
        applyingRemote = true;
        ed.applyRemote(root, (b) => b);
        applyingRemote = false;
      }
      mirrored = toNodes(useEditor.getState().page.root);
    } else if (editable) {
      // Alone, the database is the newest copy: bring the shared one in line with it.
      mirrored = new Map(ynodes.entries());
      pushPage();
    }
  };
  const openPage = (id: string) => {
    if (id === pageId) return;
    ynodes.unobserve(onNodes);
    pageId = id;
    ynodes = doc.getMap<string>(`nodes:${id}`);
    ynodes.observe(onNodes);
    mine = { ...mine, page: id, selection: [], cursor: null };
    queueDoing();
    if (ready) joinPage(useLive.getState().peers.length > 0);
  };
  yproject.observe((_e, tx) => {
    if (tx.origin === "local" || !ready) return;
    const cur = useProject.getState().project;
    const next = { ...cur } as Project;
    for (const k of PROJECT_KEYS) {
      const v = yproject.get(k);
      if (!v || v === mirroredProject[k]) continue;
      try {
        (next as Record<string, unknown>)[k] = JSON.parse(v);
        mirroredProject[k] = v;
      } catch {}
    }
    applyingRemote = true;
    try {
      useProject.getState().applyRemote(next);
    } finally {
      applyingRemote = false;
    }
  });

  // ─── Channel ───
  // Who is here goes through presence, once per connection: Supabase closes a channel that updates presence often.
  // What they're doing (cursor, selection, breakpoint) changes constantly, so it goes as broadcasts.
  type Doing = Pick<Peer, "selection" | "cursor" | "bp" | "page">;
  let mine: Doing = { selection: [], cursor: null, bp: "desktop", page: pageId };
  const others = new Map<string, Doing>();
  let doingTimer: ReturnType<typeof setTimeout> | undefined;
  let lastDoing = 0;
  const sendDoing = () => {
    doingTimer = undefined;
    if (stopped || !joined() || !useLive.getState().peers.length) return;
    lastDoing = Date.now();
    void channel.send({ type: "broadcast", event: "doing", payload: { k: key, ...mine } });
  };
  // At most about 8 a second.
  const queueDoing = () => {
    if (!doingTimer) doingTimer = setTimeout(sendDoing, Math.max(0, 120 - (Date.now() - lastDoing)));
  };
  const IDLE: Doing = { selection: [], cursor: null, bp: "desktop", page: "" };

  const open = () => {
    channel = sb.channel(`project:${projectId}`, {
      config: { private: true, broadcast: { self: false }, presence: { key } },
    });
    channel
      .on("broadcast", { event: "y" }, ({ payload }) => {
        try {
          Y.applyUpdate(doc, unb64(payload.u), "remote");
        } catch {}
      })
      .on("broadcast", { event: "sync-req" }, ({ payload }) => {
        if (!ready) return;
        const u = Y.encodeStateAsUpdate(doc, unb64(payload.sv));
        if (u.length > 2) void channel.send({ type: "broadcast", event: "sync-res", payload: { to: payload.from, u: b64(u) } });
      })
      .on("broadcast", { event: "sync-res" }, ({ payload }) => {
        if (payload.to !== key) return;
        try {
          Y.applyUpdate(doc, unb64(payload.u), "remote");
        } catch {}
      })
      .on("broadcast", { event: "comments" }, () => useLive.setState((s) => ({ commentsTick: s.commentsTick + 1 })))
      .on("broadcast", { event: "pages" }, () => useLive.setState((s) => ({ pagesTick: s.pagesTick + 1 })))
      .on("broadcast", { event: "assets" }, () => refreshAssets())
      .on("broadcast", { event: "doing" }, ({ payload }) => {
        const { k, selection, cursor, bp, page } = payload;
        others.set(k, { selection, cursor, bp, page });
        useLive.setState((s) => ({ peers: s.peers.map((p) => (p.key === k ? { ...p, selection, cursor, bp, page } : p)) }));
      })
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState<Pick<Peer, "userId" | "name" | "color" | "role">>();
        const before = new Set(useLive.getState().peers.map((p) => p.key));
        const peers: Peer[] = [];
        for (const [k, metas] of Object.entries(state)) {
          if (k === key || !metas[0]) continue;
          const { userId, name, color, role } = metas[0];
          peers.push({ userId, name, color, role, ...(others.get(k) ?? IDLE), key: k });
        }
        for (const k of others.keys()) if (!state[k]) others.delete(k);
        useLive.setState({ peers });
        // Show newcomers where I am.
        if (peers.some((p) => !before.has(p.key))) queueDoing();
      });
  };

  const requestSync = () =>
    channel.send({ type: "broadcast", event: "sync-req", payload: { from: key, sv: b64(Y.encodeStateVector(doc)) } });

  let antiEntropy: ReturnType<typeof setInterval> | undefined;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let retries = 0;
  let liveSince = 0;
  const begin = async () => {
    await sb.realtime.setAuth();
    if (stopped) return;
    open();
    const current = channel;
    current.subscribe(async (status) => {
      if (stopped || channel !== current) return;
      if (status === "SUBSCRIBED") {
        liveSince = Date.now();
        useLive.setState({ status: "live" });
        void current.track({ userId: me.id, name: me.name, color, role });
        if (ready) {
          void requestSync();
          return;
        }
        // Ask anyone already editing for their copy first: it may have changes not saved yet.
        await requestSync();
        await new Promise((r) => setTimeout(r, 1200));
        if (stopped || ready) return;
        ready = true;
        if (yproject.size) {
          // Joined others: take the shared project too.
          const merged = { ...useProject.getState().project } as Record<string, unknown>;
          for (const k of PROJECT_KEYS) {
            const v = yproject.get(k);
            if (!v) continue;
            mirroredProject[k] = v;
            try {
              merged[k] = JSON.parse(v);
            } catch {}
          }
          applyingRemote = true;
          useProject.getState().applyRemote(merged as Project);
          applyingRemote = false;
          joinPage(true);
          opts.joined?.();
        } else {
          // First one here: share the saved copy.
          pushProject();
          joinPage(false);
        }
        antiEntropy = setInterval(() => {
          if (joined() && useLive.getState().peers.length) void requestSync();
        }, 15000);
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
        useLive.setState({ status: "offline" });
        // Errors and timeouts are retried by the client itself; a channel the server closed is not.
        if (status === "CLOSED" && !retryTimer) {
          // Back off if it keeps closing soon after connecting.
          if (liveSince && Date.now() - liveSince > 30000) retries = 0;
          retryTimer = setTimeout(async () => {
            retryTimer = undefined;
            await sb.removeChannel(current);
            if (!stopped) void begin();
          }, Math.min(30000, 1000 * 2 ** retries++));
        }
      }
    });
  };
  void begin();

  const stop = () => {
    stopped = true;
    clearTimeout(flushTimer);
    clearTimeout(doingTimer);
    clearTimeout(retryTimer);
    clearInterval(antiEntropy);
    unsubPage();
    unsubProject();
    if (channel) void sb.removeChannel(channel);
    doc.destroy();
    session = null;
    useLive.setState({ status: "off", peers: [], me: null, role: null });
  };

  session = {
    stop,
    openPage,
    presence: (p) => {
      mine = { ...mine, ...p };
      queueDoing();
    },
    ping: (event) => {
      if (joined()) void channel.send({ type: "broadcast", event, payload: {} });
    },
  };
  return stop;
}
