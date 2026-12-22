"use client";

import { useEffect, useState } from "react";
import { authHash, signInMessage } from "@/lib/cloud/password";
import { safeNext } from "@/lib/cloud/safe-next";
import { supabase } from "@/lib/cloud/browser";

/** Email and password only. Accounts are made by hand in Supabase, so there is no way to sign up here. */
export function LoginForm({ next, google }: { next: string; google: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Password links sent from the Supabase dashboard open the site's home page, which leads here.
  useEffect(() => {
    const hash = authHash(location.hash);
    if (hash) location.replace(`/auth/confirm${hash}`);
  }, []);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError(null);
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (!error) return location.assign(safeNext(next));
    setError(signInMessage(error));
    setPassword("");
    setChecking(false);
  };

  // TEMPORARY, localhost only: a way in for accounts that have no password yet. It leads to the page that sets one.
  // Remove once everyone has a password, with src/app/auth/callback and the Google lines in Confirm.tsx and page.tsx.
  const withGoogle = async () => {
    setError(null);
    const { error } = await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: new URL("/auth/confirm", location.origin).toString(), queryParams: { prompt: "select_account" } } });
    if (error) setError(error.message);
  };

  return (
    <form onSubmit={signIn} className="sb-stack" style={{ gap: 12 }}>
      <label className="sb-field">
        <span>Email</span>
        <input type="email" required autoComplete="username" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label className="sb-field">
        <span>Password</span>
        <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      <button className="sb-btn sb-btn--primary" type="submit" disabled={checking || !email.trim() || !password}>
        {checking ? "Signing in…" : "Sign in"}
      </button>
      {google && process.env.NODE_ENV === "development" && (
        <button className="sb-btn" type="button" onClick={withGoogle}>
          No password yet? Continue with Google
        </button>
      )}
    </form>
  );
}
