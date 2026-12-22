import { NextResponse, type NextRequest } from "next/server";
import { canEdit, cloudEnabled, type Role } from "@/lib/cloud/config";
import { serverSupabase } from "@/lib/cloud/server";
import { Problem, vercelWith } from "@/lib/vercel/api";
import { checkKey, KEY_COOKIE, KEY_PATH, pack, unpack } from "@/lib/vercel/key";
import { checkFiles, goLive, isSha, readSite, sendFile, stage, type SiteData } from "@/lib/vercel/site";

/** Publishing with a person's own Vercel key. The key is read from their cookie here and never sent back to the page. */
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
const forget = (res: NextResponse) => {
  res.cookies.set(KEY_COOKIE, "", { path: KEY_PATH, maxAge: 0 });
  return res;
};

export async function POST(req: NextRequest) {
  try {
    if (!cloudEnabled) throw new Problem("Publishing needs the team's Supabase project.", 404);
    // Only the builder's own pages may use the key.
    if (req.headers.get("sec-fetch-site") !== "same-origin" || !req.headers.get("content-type")?.startsWith("application/json")) throw new Problem("Unknown request.", 403);
    const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    if (body.action === "disconnect") return forget(reply({ account: null }));

    const sb = await serverSupabase();
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) throw new Problem("Sign in again.", 401);
    const user = auth.user.id;

    if (body.action === "connect") {
      const found = await checkKey(body.key, body.team, user);
      if ("teams" in found) return reply(found);
      const res = reply({ account: { name: found.name, until: found.until } });
      res.cookies.set(KEY_COOKIE, pack(found), { path: KEY_PATH, httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", expires: new Date(found.until) });
      return res;
    }

    const mine = unpack(req.cookies.get(KEY_COOKIE)?.value, user);
    if (body.action === "status") return reply({ account: mine && { name: mine.name, until: mine.until } });
    if (!mine) throw new Problem("Connect your Vercel account first.", 400, true);

    const pid = body.project;
    if (typeof pid !== "string" || !UUID.test(pid)) throw new Problem("Unknown request.");
    const { data: role } = await sb.rpc("project_role", { pid });
    if (!role) throw new Problem("This project isn't available.", 404);
    const vercel = vercelWith(mine.key, mine.team);
    if (body.action === "list") return reply(await readSite(vercel, pid));

    if (!canEdit(role as Role)) throw new Problem("You need edit access to publish.", 403);
    if (body.action === "asset") {
      if (typeof body.asset !== "string" || !isSha(body.sha)) throw new Problem("Unknown request.");
      const { data: row } = await sb.from("assets").select("path").eq("id", body.asset).eq("project_id", pid).maybeSingle();
      const { data: file } = row ? await sb.storage.from("assets").download(row.path) : { data: null };
      if (!file) throw new Problem("An uploaded file couldn't be read. Try again.", 502);
      await sendFile(vercel, body.sha, await file.arrayBuffer());
      return reply({ ok: true });
    }

    const { data: project } = await sb.from("projects").select("name, doc").eq("id", pid).maybeSingle();
    if (!project) throw new Problem("This project isn't available.", 404);
    const doc = (project.doc ?? {}) as SiteData;
    if (body.action === "stage") {
      await stage(vercel, { pid, user }, { name: project.name, doc }, checkFiles(body.files), String(body.note ?? ""));
      return reply({ ok: true });
    }
    if (body.action === "live") {
      if (role !== "owner") throw new Problem("Only the project's owner or a workspace admin can put a site live.", 403);
      await goLive(vercel, { pid, user }, { doc }, body.version);
      return reply({ ok: true });
    }
    throw new Problem("Unknown request.");
  } catch (e) {
    if (!(e instanceof Problem)) {
      // Only the kind of error: its text could hold what was sent.
      console.error("vercel publishing", e instanceof Error ? e.name : "error");
      return reply({ error: "Publishing stopped unexpectedly. Try again." }, 500);
    }
    const res = reply({ error: e.message, disconnected: e.badKey || undefined }, e.status);
    return e.badKey ? forget(res) : res;
  }
}
