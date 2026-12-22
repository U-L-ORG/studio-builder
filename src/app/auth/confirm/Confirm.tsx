"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/cloud/browser";
import { NEXT_KEY, safeNext } from "@/lib/cloud/safe-next";

/**
 * Where Google sign-in comes back to, and where a password link lands (sent from the Supabase dashboard:
 * Authentication, Users, Send password recovery). A password link's session is in the part after #, so only
 * this browser sees it. Next stop for those: choosing the password.
 */
export function Confirm() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    const query = new URLSearchParams(location.search);
    // Take the tokens out of the address bar right away, so they don't end up in history.
    history.replaceState(null, "", location.pathname);

    if ((query.get("error_code") ?? hash.get("error_code")) === "signup_disabled") return setError("There is no Studio Builder account for this email. Ask for one to be added in Supabase, or use another email.");
    const failed = query.get("error_description") ?? hash.get("error_description");
    if (failed) return setError(`${failed}. If you used a link, it may have expired or been used already.`);
    const code = query.get("code");
    if (code) {
      const next = safeNext(sessionStorage.getItem(NEXT_KEY));
      sessionStorage.removeItem(NEXT_KEY);
      return location.replace(`/auth/callback?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`);
    }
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
      <h1>Sign-in didn&apos;t work</h1>
      <p className="sb-error" role="alert">
        {error}
      </p>
      <Link className="sb-btn sb-btn--primary" href="/login">
        Go to sign-in
      </Link>
    </>
  );
}
