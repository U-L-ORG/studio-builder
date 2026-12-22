/** Why a Google log-in failed. Travels in the address (/login?error=…), so the page only ever shows its own words. */
export type LoginError = "no-account" | "cancelled" | "failed";

/** Reads what Supabase adds to /auth/confirm when Google log-in fails. Null when nothing failed. */
export function loginErrorFrom(query: URLSearchParams, hash: URLSearchParams): LoginError | null {
  const get = (key: string) => query.get(key) ?? hash.get(key);
  // Sign-ups are closed in Supabase, so an unknown Google account ends here.
  if (get("error_code") === "signup_disabled") return "no-account";
  if (get("error") === "access_denied") return "cancelled";
  return get("error") || get("error_code") || get("error_description") ? "failed" : null;
}

const MESSAGES: Record<LoginError, { title: string; text: string }> = {
  "no-account": { title: "This Google account doesn't have access", text: "Choose the Google account the studio added for you, or ask for this one to be added." },
  cancelled: { title: "Log-in wasn't finished", text: "Google closed before you chose an account. Try again when you're ready." },
  failed: { title: "Google log-in didn't work", text: "Try again. If it keeps failing, check your connection or use another browser." },
};

export function loginMessage(error: string | null | undefined): { title: string; text: string } | null {
  if (!error) return null;
  return Object.hasOwn(MESSAGES, error) ? MESSAGES[error as LoginError] : MESSAGES.failed;
}
