import { pixabay } from "./pixabay";
import type { StockProvider } from "./types";

/** Stock libraries, in order of preference. The first one with a key in the environment is used. Add Pexels here later. */
export const PROVIDERS: StockProvider[] = [pixabay];

export function activeProvider(env: Record<string, string | undefined> = process.env): { provider: StockProvider; key: string } | null {
  for (const p of PROVIDERS) {
    const key = env[p.envKey]?.trim();
    // The .env.example placeholder counts as no key.
    if (key && !key.startsWith("your-")) return { provider: p, key };
  }
  return null;
}

/** A download URL is only fetched when it's https and on one of a provider's file hosts (so the route can't be used to fetch anything else). */
export function allowedFile(url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
  return PROVIDERS.some((p) => p.fileHosts.includes(u.hostname));
}
