"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/cloud/browser";
import { safeNext } from "@/lib/cloud/safe-next";

/** Where the emailed link lands. The session is in the part after #, so only this browser sees it. */
export function Confirm() {
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = new URLSearchParams(location.hash.slice(1));
    const query = new URLSearchParams(location.search);
    const next = safeNext(query.get("next"));
    // Take the tokens out of the address bar right away, so they don't end up in history.
    history.replaceState(null, "", location.pathname + location.search);

    const failed = hash.get("error_description") ?? query.get("error_description");
    if (failed) return setError(`${failed}.`);

    const access_token = hash.get("access_token");
    const refresh_token = hash.get("refresh_token");
    if (access_token && refresh_token) {
      supabase()
        .auth.setSession({ access_token, refresh_token })
        .then(({ error }) => (error ? setError(error.message) : location.replace(next)));
      return;
    }
    // Google, or a code link (older emails): the server route swaps it for a session.
    const code = query.get("code");
    if (code) return location.replace(`/auth/callback?code=${encodeURIComponent(code)}&next=${encodeURIComponent(next)}`);
    setError("This sign-in link is incomplete.");
  }, []);

  if (!error)
    return (
      <p className="sb-hint" role="status">
        Signing you in…
      </p>
    );
  return (
    <>
      <h1>Sign-in didn't work</h1>
      <p className="sb-error" role="alert">
        {error} If you used an emailed link, it may have expired or been used already.
      </p>
      <Link className="sb-btn sb-btn--primary" href="/login">
        Try again
      </Link>
    </>
  );
}
