import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_PROJECT, type Project } from "@/lib/project";

/** Stands in for Supabase Realtime: what one channel sends, the others receive. */
type Handler = { type: string; event: string; fn: (m: { payload: unknown }) => void };
type FakeChannel = { key: string; handlers: Handler[]; meta: object | null };
const channels: FakeChannel[] = [];
const presence = () => channels.forEach((c) => c.handlers.filter((h) => h.type === "presence").forEach((h) => h.fn({ payload: null })));

vi.mock("@/lib/cloud/browser", () => ({
  supabase: () => ({
    realtime: { setAuth: async () => {} },
    removeChannel: async () => {},
    channel: (_name: string, opts: { config: { presence: { key: string } } }) => {
      const me: FakeChannel = { key: opts.config.presence.key, handlers: [], meta: null };
      const api = {
        on: (type: string, f: { event: string }, fn: Handler["fn"]) => (me.handlers.push({ type, event: f.event, fn }), api),
        subscribe: (fn: (s: string) => void) => (channels.push(me), queueMicrotask(() => fn("SUBSCRIBED")), api),
        track: async (meta: object) => ((me.meta = meta), presence()),
        untrack: async () => {},
        unsubscribe: async () => {},
        presenceState: () => Object.fromEntries(channels.filter((c) => c.meta).map((c) => [c.key, [c.meta]])),
        send: async (m: { event: string; payload: unknown }) => {
          const sent = JSON.parse(JSON.stringify(m.payload));
          for (const c of channels) if (c !== me) for (const h of c.handlers) if (h.type === "broadcast" && h.event === m.event) h.fn({ payload: sent });
          return "ok";
        },
      };
      return api;
    },
  }),
}));

/** An editor in its own tab: its own stores, on the shared channel. */
async function openEditor(name: string, project: Project) {
  vi.resetModules();
  const { useProject, setProjectSaver } = await import("@/store/project");
  const { startLive, useLive } = await import("@/lib/cloud/live");
  setProjectSaver({ save: async () => {}, delay: 60_000 });
  useProject.getState().hydrate(structuredClone(project), { readOnly: false });
  const stop = startLive({ projectId: "p", me: { id: name, email: "", name, test: false }, role: "editor" });
  await vi.advanceTimersByTimeAsync(2000);
  expect(useLive.getState().status).toBe("live");
  return { store: useProject, stop };
}

describe("two people in one project", () => {
  afterEach(() => vi.useRealTimers());

  it("shares every part of the project, so neither saves over the other", async () => {
    vi.useFakeTimers();
    const a = await openEditor("ana", DEFAULT_PROJECT);
    const b = await openEditor("ben", DEFAULT_PROJECT);
    const settle = () => vi.advanceTimersByTimeAsync(1000);

    a.store.getState().addStyle("Primary", "button", { radius: 9 });
    a.store.getState().setVariables([{ name: "plan", value: "pro" }]);
    a.store.getState().setConsent({ enabled: true });
    await settle();
    // Ben changes something else; what he saves is the whole project.
    b.store.getState().updateSettings({ siteTitle: "From Ben" });
    await settle();

    const [pa, pb] = [a, b].map((x) => x.store.getState().project);
    expect(pb.styles.map((s) => s.name)).toEqual(["Primary"]);
    expect(pb.variables).toEqual([{ name: "plan", value: "pro" }]);
    expect(pb.consent.enabled).toBe(true);
    expect(pa.settings.siteTitle).toBe("From Ben");
    expect(pa).toEqual(pb);

    // Someone who opens the project from an older saved copy gets the unsaved changes too.
    const c = await openEditor("cy", DEFAULT_PROJECT);
    expect(c.store.getState().project).toEqual(pa);
    [a, b, c].forEach((x) => x.stop());
  });
});
