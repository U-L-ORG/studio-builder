"use client";

import Link from "next/link";
import { useState } from "react";
import { joinWorkspace } from "@/lib/cloud/workspaces";

/** Asks first, so just opening a link never adds anyone to a workspace. */
export function JoinWorkspace({ token }: { token: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const join = async () => {
    setBusy(true);
    setError(null);
    try {
      const ws = await joinWorkspace(token);
      if (ws) return location.assign(`/projects?w=${ws}`);
      setError("This invite link is off or was replaced. Ask for a new one.");
    } catch (e) {
      const text = (e as Error).message;
      setError(/uuid/i.test(text) ? "This invite link isn't complete. Copy it again." : text);
    }
    setBusy(false);
  };
  return (
    <main className="sb-auth">
      <div className="sb-auth-card">
        <h1>Join this workspace?</h1>
        <p className="sb-hint">You&apos;ll be able to open all its projects, and people in it will see your name and email.</p>
        {error && (
          <p className="sb-error" role="alert">
            {error}
          </p>
        )}
        <button className="sb-btn sb-btn--primary" disabled={busy} onClick={() => void join()}>
          {busy ? "Joining…" : "Join workspace"}
        </button>
        <Link className="sb-link" href="/projects">
          Go to my projects
        </Link>
      </div>
    </main>
  );
}
