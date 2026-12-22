/** Where to go after Google sign-in, kept in this tab: the address Google returns to must match Supabase's list exactly. */
export const NEXT_KEY = "sb:next";

/** Only follow redirects within this site (blocks "//evil.com" and absolute URLs). */
export function safeNext(next: string | null | undefined, fallback = "/projects"): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
