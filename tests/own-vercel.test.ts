import { afterEach, describe, expect, it, vi } from "vitest";
import { vercelWith } from "@/lib/vercel/api";
import { checkKey, KEEP_MS, pack, unpack, type Connection } from "@/lib/vercel/key";
import { checkFiles, goLive, readSite, siteName, stage } from "@/lib/vercel/site";

const PID = "11111111-2222-4333-8444-5555deadbeef";
const KEY = "vcp_abcdefghijklmnop1234";
const DATA = { data: { dev: { url: "https://dev.example", key: "pub-dev" }, prod: { url: "https://prod.example", key: "pub-prod" } } };
const FILES = [{ file: "package.json", data: "{}" }, { file: "public/assets/a.png", asset: "a_1", sha: "a".repeat(40), size: 3 }];

afterEach(() => vi.unstubAllGlobals());

type Call = { method: string; path: string; body: any; url: URL; auth: string };
/** A stand-in for Vercel: remembers projects and deployments, builds instantly. */
function fakeVercel(routes: (c: Call) => unknown = () => undefined) {
  const calls: Call[] = [];
  const projects: any[] = [];
  const deployments: any[] = [];
  vi.stubGlobal("fetch", async (url: URL, init: RequestInit) => {
    const c: Call = { method: init.method ?? "GET", path: url.pathname, url, body: typeof init.body === "string" ? JSON.parse(init.body) : init.body, auth: (init.headers as any).authorization };
    calls.push(c);
    const send = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status });
    const own = routes(c);
    if (own instanceof Response) return own;
    if (own !== undefined) return send(own);
    if (c.path === "/v10/projects") return send({ projects: projects.filter((p) => p.name.includes(url.searchParams.get("search"))) });
    if (c.path === "/v11/projects") return projects.push({ id: "prj_1", name: c.body.name }), send(projects.at(-1));
    if (c.path.startsWith("/v9/projects/")) return send(projects.find((p) => c.path.endsWith(p.id)));
    if (c.path === "/v7/deployments") return send({ deployments });
    if (c.path === "/v13/deployments") {
      const d = { uid: `dpl_${deployments.length + 1}`, id: `dpl_${deployments.length + 1}`, url: `d${deployments.length + 1}.vercel.app`, created: deployments.length + 1, readyState: "READY", target: c.body.target ?? null, meta: c.body.meta };
      deployments.push(d);
      if (d.target === "production") projects[0].targets = { production: { id: d.id } };
      return send(d);
    }
    if (c.path.startsWith("/v13/deployments/")) return send({ ...deployments.find((d) => c.path.endsWith(d.id)), alias: ["long-name-team.vercel.app", "shop.example"] });
    return send({});
  });
  return { calls, projects, deployments, created: () => calls.filter((c) => c.path === "/v13/deployments") };
}

describe("the key", () => {
  const c: Connection = { user: "u1", key: KEY, team: null, name: "Ana", until: 1000 };
  it("only opens for the person who connected it, until it runs out", () => {
    expect(unpack(pack(c), "u1", 999)).toEqual(c);
    expect(unpack(pack(c), "u2", 999)).toBeNull();
    expect(unpack(pack(c), "u1", 1000)).toBeNull();
    expect(unpack("nonsense", "u1", 0)).toBeNull();
    expect(unpack(undefined, "u1", 0)).toBeNull();
  });

  const account = (teams: object[], token: object = {}) => (r: Call) =>
    r.path === "/v2/teams" ? { teams } : r.path === "/v5/user/tokens/current" ? { token } : r.path === "/v2/user" ? { user: { username: "ana" } } : r.path === "/v9/projects" ? { projects: [] } : undefined;
  const two = [{ id: "t1", name: "One", slug: "one" }, { id: "t2", name: null, slug: "two" }];

  it("asks which account when it covers several, and takes only one of those", async () => {
    fakeVercel(account(two));
    const both = { teams: [{ id: "t1", name: "One" }, { id: "t2", name: "two" }] };
    expect(await checkKey(KEY, undefined, "u1", 0)).toEqual(both);
    expect(await checkKey(KEY, "t9", "u1", 0)).toEqual(both);
    expect(await checkKey(` ${KEY} `, "t2", "u1", 0)).toEqual({ user: "u1", key: KEY, team: "t2", name: "two", until: KEEP_MS });
  });

  it("uses a team key's own team, and forgets it no later than Vercel does", async () => {
    fakeVercel(account(two, { expiresAt: 5000, scopes: [{ type: "team", teamId: "t1" }] }));
    expect(await checkKey(KEY, undefined, "u1", 0)).toMatchObject({ team: "t1", until: 5000 });
  });

  it("works when the key may not read the person's details", async () => {
    const no = () => new Response(JSON.stringify({ error: { code: "forbidden" } }), { status: 403 });
    fakeVercel((r) => (r.path === "/v9/projects" ? { projects: [] } : no()));
    expect(await checkKey(KEY, undefined, "u1", 0)).toMatchObject({ team: null, name: "Your Vercel account" });
  });

  it("is refused when wrong, without being repeated in the message", async () => {
    await expect(checkKey("not a key", undefined, "u1")).rejects.toThrow("doesn't look like");
    fakeVercel(() => new Response(JSON.stringify({ error: { code: "forbidden", invalidToken: true, message: `bad ${KEY}` } }), { status: 403 }));
    const e = await checkKey(KEY, undefined, "u1").catch((e) => e);
    expect(e.badKey).toBe(true);
    expect(e.message).not.toContain(KEY);
  });
});

describe("publishing with your own key", () => {
  const who = { pid: PID, user: "u1" };
  const site = { name: "Kafić Åsa!", doc: DATA };

  it("holds the public address first, then stages, then goes live from the staged version", async () => {
    const v = fakeVercel();
    const vercel = vercelWith(KEY, "t1");
    await stage(vercel, who, site, checkFiles(FILES), " First ");
    expect(v.projects[0].name).toBe("kafic-asa-deadbeef");
    const [hold, staged] = v.created();
    expect(hold.body).toMatchObject({ target: "production", meta: { studioKind: "placeholder" } });
    expect(staged.body.target).toBeUndefined();
    expect(staged.body.files[1]).toEqual({ file: "public/assets/a.png", sha: "a".repeat(40), size: 3 });
    let now = await readSite(vercel, PID);
    expect(now).toMatchObject({ current: null, url: null, versions: [{ id: "dpl_2", note: "First", by: "u1", status: "ready", live: null }] });

    await goLive(vercel, who, site, "dpl_2");
    expect(v.created()[2].body).toMatchObject({ deploymentId: "dpl_2", target: "production", meta: { studioKind: "live", studioFrom: "dpl_2" } });
    now = await readSite(vercel, PID);
    expect(now).toMatchObject({ current: "dpl_2", url: "https://shop.example" });

    // The second time, under a new name: the same Vercel project, and no blank page over the live site.
    await stage(vercel, who, { ...site, name: "Renamed" }, checkFiles(FILES), "");
    expect(v.projects).toHaveLength(1);
    expect(v.created()).toHaveLength(4);
    expect(v.calls.every((c) => c.auth === `Bearer ${KEY}` && c.url.origin === "https://api.vercel.com" && c.url.searchParams.get("teamId") === "t1")).toBe(true);
  });

  it("gives staging the Dev database and the live site the Prod one", async () => {
    const v = fakeVercel();
    const vercel = vercelWith(KEY, null);
    await stage(vercel, who, site, checkFiles([...FILES, { file: "lib/data.ts", data: "" }]), "");
    await goLive(vercel, who, site, "dpl_2");
    const env = v.calls.filter((c) => c.path.endsWith("/env")).map((c) => [c.body[0].value, c.body[0].target]);
    expect(env).toEqual([["https://dev.example", ["preview"]], ["https://prod.example", ["production"]]]);
    await expect(goLive(vercel, who, { doc: {} }, "dpl_2")).rejects.toThrow("no Prod database");
  });

  it("only puts this project's staged versions live", async () => {
    const v = fakeVercel();
    const vercel = vercelWith(KEY, null);
    await stage(vercel, who, site, checkFiles(FILES), "");
    await expect(goLive(vercel, who, site, "dpl_1")).rejects.toThrow("no longer in Vercel");
    v.deployments[1].meta.studioProject = "other";
    await expect(goLive(vercel, who, site, "dpl_2")).rejects.toThrow("no longer in Vercel");
  });

  it("never shares a Vercel project with the studio account's site", () => {
    expect(siteName("Shop", PID)).toBe("shop-deadbeef");
    expect(siteName("Shop", PID)).not.toContain(PID.slice(0, 8));
    expect(siteName("!!!", PID)).toBe("site-deadbeef");
  });

  it("refuses files outside the site", () => {
    for (const file of ["../x", "/etc/x", "a/../b", "a\\b", "a//b", ""]) expect(() => checkFiles([{ file, data: "" }])).toThrow();
    expect(() => checkFiles([FILES[0], FILES[0]])).toThrow();
    expect(() => checkFiles([])).toThrow();
  });
});
