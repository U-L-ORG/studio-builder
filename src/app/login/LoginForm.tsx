"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/cloud/config";
import { safeNext } from "@/lib/cloud/safe-next";
import { supabase } from "@/lib/cloud/browser";

/**
 * Sends the sign-in email. It uses Supabase's "implicit" link: the session arrives in the link itself
 * (after the #, never sent to a server), so the link works in whichever browser opens it.
 * The default (PKCE) link only works in the browser that asked for it, which trips people up
 * when Gmail opens links in another browser.
 */
const sender = () => createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false } });

export function LoginForm({ next, linkError, google }: { next: string; linkError: boolean; google: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "admin">("idle");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(linkError ? "That sign-in link didn't work. It may have expired or been used already. Ask for a new one here." : null);

  const [leaving, setLeaving] = useState(false);
  const withGoogle = async () => {
    setLeaving(true);
    setError(null);
    const redirect = new URL("/auth/confirm", location.origin);
    redirect.searchParams.set("next", safeNext(next));
    // Always ask which account: people often have a personal one and a work one.
    const { error } = await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect.toString(), queryParams: { prompt: "select_account" } } });
    if (error) {
      setError(error.message);
      setLeaving(false);
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError(null);
    const redirect = new URL("/auth/confirm", location.origin);
    redirect.searchParams.set("next", safeNext(next));
    const { error } = await sender().auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: redirect.toString() } });
    if (error) {
      setError(error.status === 429 ? "Too many sign-in emails were sent. Supabase's built-in mailer allows only a few an hour; try again later, or open the last email's link if it's still recent." : error.message);
      setState("idle");
    } else setState("sent");
  };

  // The email carries a link and a code: type the code here, or open the link in any browser.
  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError(null);
    const { error } = await supabase().auth.verifyOtp({ email: email.trim(), token: code, type: "email" });
    if (error) {
      setError(/expired|invalid/i.test(error.message) ? "That code is wrong or has expired. Use the code from the latest email, or send a new one." : error.message);
      setChecking(false);
    } else location.assign(safeNext(next));
  };

  // TEMPORARY, remove before the live version: local Admin Login (dev mode on localhost only).
  // The server checks the email and password against .env.local and opens the local editor at /local
  // (projects saved in this browser, not Supabase). See src/lib/cloud/dev-admin.ts.
  const adminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError(null);
    const res = await fetch("/auth/dev-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim(), password }),
    }).catch(() => null);
    if (res?.ok) return location.assign("/local");
    const { error } = res ? ((await res.json().catch(() => ({}))) as { error?: string }) : {};
    setError(
      res?.status === 404
        ? "Admin Login is off. Set DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD in .env.local, then restart npm run dev."
        : (error ?? "Admin Login failed."),
    );
    setChecking(false);
  };

  const back = () => {
    setState("idle");
    setPassword("");
    setCode("");
    setError(null);
  };

  if (process.env.NODE_ENV === "development" && state === "admin") {
    return (
      <form onSubmit={adminLogin} className="sb-stack" style={{ gap: 12 }}>
        <label className="sb-field">
          <span>Admin email</span>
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
        <button className="sb-link" type="button" onClick={back}>
          Back to email link sign-in
        </button>
      </form>
    );
  }

  if (state === "sent") {
    return (
      <form onSubmit={verify} className="sb-stack" style={{ gap: 12 }}>
        <p className="sb-auth-sent" role="status">
          We emailed <strong>{email}</strong>. Type the code from the email, or open its link in the browser where you want to use Studio Builder.
        </p>
        <label className="sb-field">
          <span>Code from the email</span>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 10))}
          />
        </label>
        {error && (
          <p className="sb-error" role="alert">
            {error}
          </p>
        )}
        <button className="sb-btn sb-btn--primary" type="submit" disabled={checking || code.length < 6}>
          {checking ? "Checking…" : "Sign in"}
        </button>
        <button
          className="sb-link"
          type="button"
          onClick={() => {
            setState("idle");
            setCode("");
            setError(null);
          }}
        >
          Use a different email, or send a new one
        </button>
      </form>
    );
  }
  return (
    <form onSubmit={send} className="sb-stack" style={{ gap: 12 }}>
      {google && (
        <>
          <button className="sb-btn sb-btn--primary" type="button" disabled={leaving} onClick={withGoogle}>
            {leaving ? "Opening Google…" : "Continue with Google"}
          </button>
          <p className="sb-auth-or">or</p>
        </>
      )}
      <label className="sb-field">
        <span>Work email</span>
        <input type="email" required autoComplete="email" autoFocus={!google} value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {error && (
        <p className="sb-error" role="alert">
          {error}
        </p>
      )}
      <button className={google ? "sb-btn" : "sb-btn sb-btn--primary"} type="submit" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Email me a link"}
      </button>
      {/* TEMPORARY, remove before the live version: local Admin Login, dev mode only. */}
      {process.env.NODE_ENV === "development" && (
        <button
          className="sb-btn"
          type="button"
          onClick={() => {
            setState("admin");
            setError(null);
          }}
        >
          Admin Login
        </button>
      )}
    </form>
  );
}
