export const MIN_PASSWORD = 12;

/** What's wrong with a new password, in words for the person typing it. Null when it's fine. */
export function passwordProblem(password: string, repeat: string): string | null {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters.`;
  if (password !== repeat) return "The two passwords aren't the same.";
  return null;
}

/** Supabase's sign-in errors, without saying whether the email has an account. */
export function signInMessage(error: { status?: number; code?: string; message: string }): string {
  if (error.status === 429) return "Too many tries. Wait a few minutes, then try again.";
  if (error.code === "invalid_credentials") return "Wrong email or password.";
  if (error.code === "email_not_confirmed") return "This account isn't confirmed yet. Confirm it in Supabase under Authentication, Users.";
  return error.message;
}

/** The part after # when a password link from Supabase lands somewhere other than /auth/confirm. Null for any other #. */
export function authHash(hash: string): string | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  return p.has("access_token") || p.has("error_description") ? hash : null;
}
