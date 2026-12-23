import { NextResponse, type NextRequest } from "next/server";
import { canEdit, cloudEnabled, type Role } from "@/lib/cloud/config";
import { serverSupabase } from "@/lib/cloud/server";
import { isTestAccount } from "@/lib/cloud/test-account";
import { Problem, vercelWith } from "@/lib/vercel/api";
import { accountName, formsMail, publishKey } from "@/lib/vercel/key";
import { checkFiles, goLive, liveAddresses, isSha, readSite, sendFile, stage, type SiteData } from "@/lib/vercel/site";

/** Publishing with the Vercel key in PUBLISH_VERCEL_KEY. The key stays on this server: the page only learns that there is one. */
export const maxDuration = 60;

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(req: NextRequest) {
  try {
    if (!cloudEnabled) throw new Problem("Publishing needs the team's Supabase project.", 404);
    // Only the builder's own pages may use the key.
    if (req.headers.get("sec-fetch-site") !== "same-origin" || !req.headers.get("content-type")?.startsWith("application/json")) throw new Problem("Unknown request.", 403);
    const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;

    const sb = await serverSupabase();
    const { data: auth } = await sb.auth.getUser();
    if (!auth.user) throw new Problem("Sign in again.", 401);
    const user = auth.user.id;

    const test = isTestAccount(auth.user);
    const mine = test ? null : publishKey();
    if (body.action === "status") return reply({ on: !!mine });
    if (test) throw new Problem("Publishing is off for test accounts.", 403);
    if (!mine) throw new Problem("Add PUBLISH_VERCEL_KEY to .env.local first.");
    const vercel = vercelWith(mine.key, mine.team);

    if (body.action === "sites") {
      const { data: rows, error } = await sb.rpc("my_projects");
      if (error) throw new Problem("Projects couldn't be read. Try again.", 502);
      // The account can hold sites of projects this person has no access to: leave those out.
      const all = await liveAddresses(vercel);
      return reply({ sites: Object.fromEntries((rows as { id: string }[]).flatMap((r) => (all.has(r.id) ? [[r.id, all.get(r.id)]] : []))) });
    }

    const pid = body.project;
    if (typeof pid !== "string" || !UUID.test(pid)) throw new Problem("Unknown request.");
    const { data: role } = await sb.rpc("project_role", { pid });
    if (!role) throw new Problem("This project isn't available.", 404);
    if (body.action === "list") {
      const [site, account] = await Promise.all([readSite(vercel, pid), accountName(vercel, mine.team)]);
      return reply({ ...site, account });
    }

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
      const { mail } = await stage(vercel, { pid, user }, { name: project.name, doc }, checkFiles(body.files), String(body.note ?? ""), formsMail());
      return reply({ ok: true, mail });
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
    return reply({ error: e.message }, e.status);
  }
}
