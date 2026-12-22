"use client";

import { useEffect, useState } from "react";
import { authHash, signInMessage } from "@/lib/cloud/password";
import { NEXT_KEY, safeNext } from "@/lib/cloud/safe-next";
import { supabase } from "@/lib/cloud/browser";

/** Email and password, or Google for an account with the same email. Accounts are made by hand in Supabase, so there is no way to sign up here. */
export function LoginForm({ next, google, googleFailed }: { next: string; google: boolean; googleFailed: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(googleFailed ? "Google sign-in didn't work. Try again." : null);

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

  const withGoogle = async () => {
    setError(null);
    sessionStorage.setItem(NEXT_KEY, safeNext(next));
    // Always ask which account: people often have a personal one and a work one.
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
      {google && (
        <button className="sb-btn" type="button" onClick={withGoogle}>
          Continue with Google
        </button>
      )}
    </form>
  );
}
