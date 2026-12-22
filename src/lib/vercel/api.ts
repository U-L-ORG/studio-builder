/** Calls to Vercel's API with the builder's publishing key. Server only. The key goes to api.vercel.com and nowhere else: never log it or put it in an error. */

const API = "https://api.vercel.com";

/** A message meant for the person publishing. */
export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
    /** The key itself doesn't work. */
    readonly badKey = false,
  ) {
    super(message);
  }
}

type Options = { method?: string; body?: BodyInit; headers?: Record<string, string>; /** Return null on 404 instead of failing. */ missing?: boolean };
export type Vercel = <T>(path: string, opts?: Options) => Promise<T | null>;

export function vercelWith(key: string, team: string | null): Vercel {
  return async <T>(path: string, opts: Options = {}) => {
    const url = new URL(API + path);
    if (team) url.searchParams.set("teamId", team);
    let res: Response;
    try {
      res = await fetch(url, {
        method: opts.method ?? "GET",
        headers: { authorization: `Bearer ${key}`, ...(typeof opts.body === "string" ? { "content-type": "application/json" } : {}), ...opts.headers },
        body: opts.body,
        cache: "no-store",
      });
    } catch {
      throw new Problem("Vercel couldn't be reached. Try again in a moment.", 502);
    }
    const text = await res.text();
    if (res.ok) return (text ? JSON.parse(text) : null) as T;
    if (res.status === 404 && opts.missing) return null;
    let error: { code?: string; message?: string; invalidToken?: boolean } = {};
    try {
      error = JSON.parse(text).error ?? {};
    } catch {
      // Not JSON: the status says enough.
    }
    if (res.status === 401 || error.invalidToken) throw new Problem("Vercel didn't accept the key. It may have expired or been deleted. Put a new one in PUBLISH_VERCEL_KEY.", 502, true);
    if (res.status === 403) throw new Problem("This key isn't allowed to do that. In Vercel, make a key whose scope is a team with “All Projects”, and put it in PUBLISH_VERCEL_KEY.", 502);
    if (res.status === 429) throw new Problem("Vercel's limit is reached. Try again later.", 502);
    if (error.code === "missing_files") throw new Problem("Some uploaded files didn't reach Vercel. Publish to staging again.", 409);
    throw new Problem(`Vercel: ${error.message ?? `something went wrong (${res.status})`}`, 502);
  };
}

export const post = <T>(vercel: Vercel, path: string, body: unknown) => vercel<T>(path, { method: "POST", body: JSON.stringify(body) }) as Promise<T>;
