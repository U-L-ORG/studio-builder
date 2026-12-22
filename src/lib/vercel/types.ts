/** Publishing with a person's own Vercel key: what the server (src/app/api/vercel) and the Publish window say to each other. */

export type Status = "building" | "ready" | "failed";
export type Account = { name: string; /** When this browser forgets the key, in ms. */ until: number };
export type Team = { id: string; name: string };
/** One staged copy of the site, and the last time it was put live. */
export type Version = {
  id: string;
  note: string;
  by: string;
  at: number;
  url: string;
  status: Status;
  error: string | null;
  live: { status: Status; error: string | null; at: number; by: string } | null;
};
export type Site = { versions: Version[]; /** The version visitors see now. */ current: string | null; url: string | null };
export type OutFile = { file: string; data: string } | { file: string; asset: string; sha: string; size: number };

/** Vercel refuses requests to the builder above 4.5 MB. */
export const MAX_BODY = 4_300_000;
