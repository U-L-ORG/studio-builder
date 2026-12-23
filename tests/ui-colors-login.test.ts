import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type User = { id: string; user_metadata: Record<string, unknown> };
const server = vi.hoisted(() => ({ user: null as unknown, tell: (_: unknown) => {}, fail: false }));
const signedIn = () => server.user as User | null;

vi.mock("@/lib/cloud/config", () => ({ cloudEnabled: true }));
vi.mock("@/lib/cloud/browser", () => ({
  supabase: () => ({
    auth: {
      getUser: async () => ({ data: { user: structuredClone(server.user) } }),
      updateUser: async ({ data }: { data: Record<string, unknown> }) => {
        if (server.fail) return { error: new Error("offline") };
        Object.assign(signedIn()!.user_metadata, data);
        return { error: null };
      },
      onAuthStateChange: (fn: (event: string, session: unknown) => void) => {
        server.tell = (user) => fn("CHANGED", user ? { user } : null);
        server.tell(server.user);
        return { data: { subscription: { unsubscribe: () => {} } } };
      },
    },
  }),
}));

import { DEFAULT_COLORS, chooseColors, followLogin, useUiColors } from "@/lib/ui-colors";

const lazar = (): User => ({ id: "a", user_metadata: { builder_colors: { base: "#17304f", accent: "#ff9d5c" } } });
const colors = () => useUiColors.getState().colors;
const login = async (u: User | null) => {
  server.user = u;
  server.tell(u);
  await vi.advanceTimersByTimeAsync(1);
};

describe("colours that follow the login", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    const kept = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => kept.set(k, v), removeItem: (k: string) => kept.delete(k) });
    const style = new Map<string, string>();
    vi.stubGlobal("document", { documentElement: { style: { setProperty: (k: string, v: string) => style.set(k, v), removeProperty: (k: string) => style.delete(k) } } });
    server.user = null;
    server.fail = false;
    followLogin();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("gives each person on the same computer their own", async () => {
    const a = lazar();
    const b: User = { id: "b", user_metadata: {} };
    await login(a);
    expect(colors().base).toBe("#17304f");
    await login(null);
    expect(colors()).toEqual(DEFAULT_COLORS);
    await login(b);
    expect(colors()).toEqual(DEFAULT_COLORS);
    chooseColors({ base: "#3a1f3f", accent: "#a5e075" });
    await vi.advanceTimersByTimeAsync(600);
    expect(useUiColors.getState().save).toBe("saved");
    expect(b.user_metadata.builder_colors).toEqual({ base: "#3a1f3f", accent: "#a5e075" });
    expect(a.user_metadata.builder_colors).toEqual({ base: "#17304f", accent: "#ff9d5c" });
  });

  it("saves once after dragging in the picker, and says when it couldn't", async () => {
    const a = lazar();
    await login(a);
    chooseColors({ base: "#111111", accent: "#ff9d5c" });
    chooseColors({ base: "#222222", accent: "#ff9d5c" });
    expect(colors().base).toBe("#222222");
    await vi.advanceTimersByTimeAsync(600);
    expect(a.user_metadata.builder_colors).toEqual({ base: "#222222", accent: "#ff9d5c" });
    server.fail = true;
    chooseColors({ base: "#333333", accent: "#ff9d5c" });
    await vi.advanceTimersByTimeAsync(600);
    expect(useUiColors.getState().save).toBe("error");
  });
});
