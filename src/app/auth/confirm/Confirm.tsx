"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/cloud/browser";

/**
 * Where a password link lands (sent from the Supabase dashboard: Authentication, Users, Send password recovery).
 * The session is in the part after #, so only this browser sees it. Next stop: choosing the password.
 */
export function Confirm() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    const code = new URLSearchParams(location.search).get("code");
    // Take the tokens out of the address bar right away, so they don't end up in history.
    history.replaceState(null, "", location.pathname);

    const failed = hash.get("error_description");
    if (failed) return setError(`${failed}.`);
    // TEMPORARY: Google sign-in on localhost (see LoginForm).
    if (code && process.env.NODE_ENV === "development") return location.replace(`/auth/callback?code=${encodeURIComponent(code)}&next=/auth/password`);
    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (!access_token || !refresh_token) return setError("This link is incomplete.");
    supabase()
      .auth.setSession({ access_token, refresh_token })
      .then(({ error }) => (error ? setError(error.message) : location.replace("/auth/password")));
  }, []);

  if (!error)
    return (
      <p className="sb-hint" role="status">
        Opening your account…
      </p>
    );
  return (
    <>
      <h1>This link didn&apos;t work</h1>
      <p className="sb-error" role="alert">
        {error} It may have expired or been used already. Ask for a new one to be sent from Supabase.
      </p>
      <Link className="sb-btn sb-btn--primary" href="/login">
        Go to sign-in
      </Link>
    </>
  );
}
