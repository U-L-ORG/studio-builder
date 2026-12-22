"use client";

import { useState } from "react";
import { supabase } from "@/lib/cloud/browser";
import { MIN_PASSWORD, passwordProblem, setPasswordMessage } from "@/lib/cloud/password";

/** Sets a new password for whoever is logged in, and signs them out everywhere else. Google keeps working. */
export function PasswordForm({ email }: { email: string }) {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = passwordProblem(password, repeat, email);
    if (problem) return setError(problem);
    setSaving(true);
    setError(null);
    const { error } = await supabase().auth.updateUser({ password });
    if (error) {
      setError(setPasswordMessage(error));
      return setSaving(false);
    }
    await supabase().auth.signOut({ scope: "others" });
    location.assign("/projects");
  };

  return (
    <form onSubmit={save} className="sb-login-form">
      <label className="sb-field">
        <span>Email</span>
        {/* Also lets password managers save the new password under the right account. */}
        <input type="email" autoComplete="username" value={email} readOnly />
      </label>
      <label className="sb-field">
        <span>New password</span>
        <input type="password" required autoComplete="new-password" autoFocus aria-describedby="password-hint" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label className="sb-field">
        <span>Repeat the password</span>
        <input type="password" required autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
      </label>
      <p className="sb-login-hint" id="password-hint">
        At least {MIN_PASSWORD} characters, and not used anywhere else. Your other devices will be signed out.
      </p>
      {error && (
        <p className="sb-login-error" role="alert">
          {error}
        </p>
      )}
      <button className="sb-btn sb-btn--primary" type="submit" disabled={saving || !password || !repeat}>
        {saving ? "Saving…" : "Set password"}
      </button>
      <a className="sb-btn" href="/projects">
        Back to projects
      </a>
    </form>
  );
}
