import { Problem, type Vercel } from "./api";

/**
 * The Vercel key sites are published with: PUBLISH_VERCEL_KEY in .env.local, or in the builder's own Vercel project when it runs
 * online. Server only: never prefix it with NEXT_PUBLIC_, and never send it to the page.
 * PUBLISH_VERCEL_TEAM (team_…) is only for a key that covers several teams, to publish to another one than its default.
 */
export function publishKey(env: Record<string, string | undefined> = process.env): { key: string; team: string | null } | null {
  const key = env.PUBLISH_VERCEL_KEY?.trim();
  return key && !key.startsWith("your-") ? { key, team: env.PUBLISH_VERCEL_TEAM?.trim() || null } : null;
}

/**
 * What sites email their contact form messages with: RESEND_API_KEY and FORMS_FROM on the builder's server. Every site with a
 * contact form gets them as hidden settings of its own Vercel project. Without the key, messages are only saved.
 */
export function formsMail(env: Record<string, string | undefined> = process.env): { key: string; from: string } | null {
  const key = env.RESEND_API_KEY?.trim();
  return key && !key.startsWith("your-") ? { key, from: env.FORMS_FROM?.trim() || "" } : null;
}

/** The account the key publishes to, for the Publish window. Null if the key may not read it. */
export async function accountName(vercel: Vercel, team: string | null): Promise<string | null> {
  const read = <T>(path: string) =>
    vercel<T>(path).catch((e: unknown) => {
      // A key that doesn't work at all must be said. What a limited key may not read isn't needed.
      if (e instanceof Problem && e.badKey) throw e;
      return null;
    });
  const [mine, me] = await Promise.all([read<{ teams?: { id: string; name?: string | null; slug: string }[] }>("/v2/teams?limit=100"), read<{ user?: { username?: string; defaultTeamId?: string | null } }>("/v2/user")]);
  const teams = mine?.teams ?? [];
  const at = teams.find((t) => t.id === (team ?? me?.user?.defaultTeamId)) ?? (teams.length === 1 ? teams[0] : undefined);
  return at ? at.name || at.slug : team ? null : (me?.user?.username ?? null);
}
