/** Supabase slows guessing down per network address but never locks an account, so length has to do the work. */
export const MIN_PASSWORD = 15;

/** What's wrong with a new password, in words for the person typing it. Null when it's fine. */
export function passwordProblem(password: string, repeat: string, email = ""): string | null {
  if (password.length < MIN_PASSWORD) return `Use at least ${MIN_PASSWORD} characters. Four or five random words work well.`;
  // Supabase stores a bcrypt hash, which can't take more than 72 bytes.
  if (new TextEncoder().encode(password).length > 72) return "Use a shorter password, 72 characters at most.";
  const plain = password.toLowerCase();
  const name = email.toLowerCase().split("@")[0];
  if (name.length > 3 && plain.includes(name)) return "Leave your email out of the password.";
  if (new Set(plain).size < 8 || /password|qwerty|12345|studio ?builder/.test(plain)) return "That's easy to guess. Try four or five random words.";
  if (password !== repeat) return "The two passwords aren't the same.";
  return null;
}

type AuthFailure = { status?: number; code?: string; message: string };

/** Why logging in with a password failed, without saying whether the email has an account. */
export function passwordLoginMessage(error: AuthFailure): string {
  if (error.status === 429) return "Too many tries. Wait a few minutes, then try again.";
  if (error.status === 400) return "Wrong email or password. If you haven't set a password yet, log in with Google first.";
  if (error.code === "email_provider_disabled") return "Password log-in is turned off. Use Google.";
  return "Couldn't log in. Check your connection and try again.";
}

/** Why saving a new password failed. */
export function setPasswordMessage(error: AuthFailure): string {
  if (error.status === 429) return "Too many tries. Wait a few minutes, then try again.";
  if (error.code === "same_password") return "That's already your password. Choose a different one.";
  if (error.code === "reauthentication_needed") return "Your log-in is more than a day old. Sign out, log in with Google again, then set the password.";
  if (error.code === "weak_password") return "Supabase says that password is too weak. Try a longer one.";
  return error.message;
}
