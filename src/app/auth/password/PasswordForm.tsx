"use client";

import { useState } from "react";
import { supabase } from "@/lib/cloud/browser";
import { MIN_PASSWORD, passwordProblem } from "@/lib/cloud/password";

/** Sets a new password for whoever is signed in, and signs them out everywhere else. */
export function PasswordForm({ email }: { email: string }) {
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = passwordProblem(password, repeat);
    if (problem) return setError(problem);
    setSaving(true);
    setError(null);
    const { error } = await supabase().auth.updateUser({ password });
    if (error) {
      setError(error.message);
      return setSaving(false);
    }
    await supabase().auth.signOut({ scope: "others" });
    location.assign("/projects");
  };

  return (
    <form onSubmit={save} className="sb-stack" style={{ gap: 12 }}>
      <p className="sb-hint">
        For {email}. Use at least {MIN_PASSWORD} characters, and a password you don&apos;t use anywhere else.
      </p>
      {/* Lets password managers save the new password under the right account. */}
      <input type="email" autoComplete="username" value={email} readOnly hidden />
      <label className="sb-field">
        <span>New password</span>
        <input type="password" required autoComplete="new-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <label className="sb-field">
        <span>Repeat the password</span>
        <input type="password" required autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
      </label>
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      <button className="sb-btn sb-btn--primary" type="submit" disabled={saving || !password || !repeat}>
        {saving ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
