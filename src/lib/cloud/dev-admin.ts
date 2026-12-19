/**
 * TEMPORARY: remove before the live version (see docs/SUPABASE.md, "Temporary: local Admin Login").
 *
 * Local Admin Login checks DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD from .env.local and, on a match,
 * sets an httpOnly cookie that opens the local editor (projects saved in this browser) at /local.
 * Works only under `next dev` on localhost. Shared by the route, the middleware and the /local page,
 * so it uses Web Crypto (available in both the Node and Edge runtimes).
 */
export const DEV_ADMIN_COOKIE = "sb-dev-admin";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]", "::1"]);
const hostOf = (h: string | null) => (h ?? "").split(",")[0].trim().replace(/:\d+$/, "").toLowerCase();

/** True only in `next dev` with both values set. Production builds always get false. */
export const devAdminEnabled = () =>
  process.env.NODE_ENV === "development" && !!process.env.DEV_ADMIN_EMAIL?.trim() && !!process.env.DEV_ADMIN_PASSWORD;

/** The request was made to localhost (checks the Host header and any proxy's forwarded host). */
export function isLocalRequest(headers: Headers): boolean {
  const forwarded = headers.get("x-forwarded-host");
  return LOCAL_HOSTS.has(hostOf(headers.get("host"))) && (!forwarded || LOCAL_HOSTS.has(hostOf(forwarded)));
}

async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Cookie value: changes whenever the email or password in .env.local changes, which signs the old cookie out. */
export async function devAdminToken(): Promise<string | null> {
  if (!devAdminEnabled()) return null;
  return sha256Hex(`studio-builder-dev-admin\n${process.env.DEV_ADMIN_EMAIL!.trim().toLowerCase()}\n${process.env.DEV_ADMIN_PASSWORD}`);
}

/** Compares in constant time (both sides are SHA-256 hex of the same length). */
export async function credentialsMatch(email: string, password: string): Promise<boolean> {
  const expected = await devAdminToken();
  if (!expected) return false;
  const given = await sha256Hex(`studio-builder-dev-admin\n${email.trim().toLowerCase()}\n${password}`);
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

/** The visitor holds a valid Admin Login cookie, on localhost, in dev mode. */
export async function hasDevAdmin(cookie: string | undefined, headers: Headers): Promise<boolean> {
  if (!cookie || !isLocalRequest(headers)) return false;
  const expected = await devAdminToken();
  return !!expected && cookie === expected;
}
