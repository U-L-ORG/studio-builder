import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * The importer opens addresses people type, from the builder's server. It only goes to public
 * websites: never this machine, the office network or cloud metadata addresses.
 * IMPORT_ALLOW_PRIVATE=1 lifts that (for trying it on a site running on this computer).
 */

const allowPrivate = () => process.env.IMPORT_ALLOW_PRIVATE === "1";

function privateV4(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
}
function privateV6(ip: string): boolean {
  const v = ip.toLowerCase();
  if (v === "::" || v === "::1") return true;
  const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return privateV4(mapped[1]);
  return /^(fc|fd|fe8|fe9|fea|feb|ff)/.test(v);
}
export const privateIp = (ip: string) => (isIP(ip) === 4 ? privateV4(ip) : privateV6(ip));

const cache = new Map<string, Promise<boolean>>();

/** True when the host name points only at public addresses. */
export function publicHost(host: string): Promise<boolean> {
  if (allowPrivate()) return Promise.resolve(true);
  const h = host.replace(/^\[|\]$/g, "").toLowerCase();
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal")) return Promise.resolve(false);
  if (isIP(h)) return Promise.resolve(!privateIp(h));
  let hit = cache.get(h);
  if (!hit) {
    hit = lookup(h, { all: true })
      .then((list) => list.length > 0 && list.every((a) => !privateIp(a.address)))
      .catch(() => false);
    cache.set(h, hit);
    if (cache.size > 500) cache.delete(cache.keys().next().value!);
  }
  return hit;
}

/** A typed address as a full http(s) URL, or null. "acme.com" → "https://acme.com/". */
export function normaliseUrl(input: string): URL | null {
  const t = input.trim();
  if (!t) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (u.username || u.password) return null;
    if (!u.hostname.includes(".") && !allowPrivate()) return null;
    u.hash = "";
    return u;
  } catch {
    return null;
  }
}

/** Is this address on a public web server we may fetch? */
export async function safeUrl(url: string): Promise<boolean> {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    if (u.port && !["80", "443", "8080", "8443"].includes(u.port) && !allowPrivate()) return false;
    return await publicHost(u.hostname);
  } catch {
    return false;
  }
}

/** fetch() that checks every redirect hop too. */
export async function safeFetch(url: string, init: RequestInit = {}, hops = 5): Promise<Response | null> {
  let at = url;
  for (let i = 0; i <= hops; i++) {
    if (!(await safeUrl(at))) return null;
    const res = await fetch(at, { ...init, redirect: "manual" }).catch(() => null);
    if (!res) return null;
    const next = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!next) return res;
    at = new URL(next, at).toString();
  }
  return null;
}
