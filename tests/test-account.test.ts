import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isTestAccount } from "@/lib/cloud/test-account";

const PID = "11111111-2222-4333-8444-5555deadbeef";
const auth = vi.hoisted(() => ({ user: null as object | null }));
vi.mock("@/lib/cloud/config", async (real) => ({ ...(await real<object>()), cloudEnabled: true }));
vi.mock("@/lib/cloud/server", () => ({
  serverSupabase: async () => ({ auth: { getUser: async () => ({ data: { user: auth.user } }) }, rpc: async (name: string) => ({ data: name === "my_projects" ? [] : "owner", error: null }) }),
}));

describe("a test account", () => {
  it("is known by its app metadata only, which people can't change themselves", () => {
    expect(isTestAccount({ app_metadata: { test_account: true } })).toBe(true);
    expect(isTestAccount({ app_metadata: {}, user_metadata: { test_account: true } } as object)).toBe(false);
    expect(isTestAccount({ app_metadata: { test_account: "false" } })).toBe(false);
    expect(isTestAccount(null)).toBe(false);
  });

  describe("asking the server to publish", () => {
    const vercel = vi.fn(async () => new Response("{}"));
    beforeEach(() => {
      vi.stubEnv("PUBLISH_VERCEL_KEY", "vcp_abcdefghijklmnop1234");
      vi.stubGlobal("fetch", vercel);
      vercel.mockClear();
    });
    afterEach(() => {
      vi.unstubAllEnvs();
      vi.unstubAllGlobals();
    });
    const ask = async (body: object) => {
      const { POST } = await import("@/app/api/vercel/route");
      const res = await POST(new Request("http://localhost/api/vercel", { method: "POST", headers: { "sec-fetch-site": "same-origin", "content-type": "application/json" }, body: JSON.stringify(body) }) as never);
      return { status: res.status, body: await res.json() };
    };

    it("is refused for every action, even on its own project, and Vercel is never called", async () => {
      auth.user = { id: "t", app_metadata: { test_account: true } };
      expect(await ask({ action: "status" })).toEqual({ status: 200, body: { on: false } });
      for (const action of ["sites", "list", "asset", "stage", "live"]) expect((await ask({ action, project: PID, files: [{ file: "a", data: "" }] })).status, action).toBe(403);
      expect(vercel).not.toHaveBeenCalled();
    });

    it("still works for everyone else", async () => {
      auth.user = { id: "u", app_metadata: { provider: "google" } };
      expect((await ask({ action: "status" })).body).toEqual({ on: true });
      await ask({ action: "list", project: PID });
      expect(vercel).toHaveBeenCalled();
    });
  });
});
