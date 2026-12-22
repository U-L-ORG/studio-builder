"use client";

import { useEffect } from "react";
import { loginErrorFrom } from "@/lib/cloud/login-error";
import { NEXT_KEY, safeNext } from "@/lib/cloud/safe-next";

/** Where Google comes back to. A code goes on to be swapped for a session; anything else returns to the log-in page with the reason. */
export function Confirm() {
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const code = query.get("code");
    const error = loginErrorFrom(query, new URLSearchParams(location.hash.slice(1)));
    const next = encodeURIComponent(safeNext(sessionStorage.getItem(NEXT_KEY)));
    if (code && !error) location.replace(`/auth/callback?code=${encodeURIComponent(code)}&next=${next}`);
    else location.replace(`/login?error=${error ?? "failed"}&next=${next}`);
  }, []);

  return (
    <div role="status">
      <h1>Opening your projects…</h1>
    </div>
  );
}
