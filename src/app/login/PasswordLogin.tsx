"use client";

import { useState } from "react";
import { supabase } from "@/lib/cloud/browser";
import { passwordLoginMessage } from "@/lib/cloud/password";
import { safeNext } from "@/lib/cloud/safe-next";

/** The second way in, for a computer without your Google account. Closed until asked for, so Google stays the main one. */
export function PasswordLogin({ next }: { next: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError(null);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (!error) return location.assign(safeNext(next));
    setError(passwordLoginMessage(error));
    setPassword("");
    setChecking(false);
  };

  if (!open)
    return (
      <button className="sb-login-other" type="button" onClick={() => setOpen(true)}>
        Use email and password
      </button>
    );
  return (
    <form onSubmit={logIn} className="sb-login-form">
      <label className="sb-field">
        <span>Email</span>
        <input type="email" required autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="sb-field">
        <span>Password</span>
        <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <p className="sb-login-error" role="alert">
          {error}
        </p>
      )}
      <button className="sb-btn" type="submit" disabled={checking}>
        {checking ? "Logging in…" : "Log in"}
      </button>
      <p className="sb-login-hint">On a shared computer, sign out when you&apos;re done.</p>
    </form>
  );
}
