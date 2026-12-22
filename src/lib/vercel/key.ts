import type { Team } from "./types";
import { Problem, vercelWith } from "./api";

/**
 * Where a person's Vercel key lives: in a cookie in their own browser that page code can't read (HttpOnly), sent only to /api/vercel.
 * It isn't in the database, the project or an export. It is tied to the account that connected it, so somebody else who
 * signs in on the same computer can't use it.
 */
export const KEY_COOKIE = "sb_vercel";
export const KEY_PATH = "/api/vercel";
export const KEEP_MS = 30 * 24 * 60 * 60 * 1000;

export type Connection = { user: string; key: string; team: string | null; name: string; until: number };

export const pack = (c: Connection) => Buffer.from(JSON.stringify(c)).toString("base64url");

/** The connection in a cookie, if it belongs to this user and hasn't run out. */
export function unpack(value: string | undefined, user: string, now = Date.now()): Connection | null {
  if (!value) return null;
  try {
    const c = JSON.parse(Buffer.from(value, "base64url").toString()) as Connection;
    return c.user === user && typeof c.key === "string" && c.key && c.until > now ? c : null;
  } catch {
    return null;
  }
}

const quiet = <T>(p: Promise<T | null>) =>
  p.catch((e: unknown) => {
    // What a limited key may not read isn't needed. A key that doesn't work at all is.
    if (e instanceof Problem && e.badKey) throw e;
    return null;
  });

type Token = { token?: { expiresAt?: number; scopes?: { type: string; teamId?: string }[] } };

/** Check a key and find the account it publishes to. A key for several teams needs a choice first. */
export async function checkKey(input: unknown, team: unknown, user: string, now = Date.now()): Promise<Connection | { teams: Team[] }> {
  const key = typeof input === "string" ? input.trim() : "";
  if (!/^[A-Za-z0-9_-]{16,200}$/.test(key)) throw new Problem("That doesn't look like a Vercel key. Copy the whole key and paste it again.");
  const vercel = vercelWith(key, null);
  const [, info, list] = await Promise.all([
    vercel("/v9/projects?limit=1"),
    quiet(vercel<Token>("/v5/user/tokens/current")),
    quiet(vercel<{ teams?: { id: string; name?: string | null; slug: string }[] }>("/v2/teams?limit=100")),
  ]);
  const scopes = info?.token?.scopes ?? [];
  const only = scopes.length && scopes.every((s) => s.type === "team") ? scopes.map((s) => s.teamId) : null;
  const teams = (list?.teams ?? []).filter((t) => !only || only.includes(t.id)).map((t) => ({ id: t.id, name: t.name || t.slug }));
  const chosen = teams.length === 1 ? teams[0] : teams.find((t) => t.id === team);
  if (teams.length > 1 && !chosen) return { teams };
  let name = chosen?.name;
  if (!name) {
    const me = await quiet(vercel<{ user?: { name?: string | null; username?: string } }>("/v2/user"));
    name = me?.user?.name || me?.user?.username || "Your Vercel account";
  }
  const until = Math.min(now + KEEP_MS, info?.token?.expiresAt ?? Infinity);
  // Cookies hold about 4 KB, so the name is cut.
  return { user, key, team: chosen?.id ?? null, name: name.slice(0, 80), until };
}
