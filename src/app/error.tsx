"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Anything a page throws while it renders. Unsaved edits may be lost, so say what to do next. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="sb-auth">
      <div className="sb-auth-card" role="alert">
        <h1>Something went wrong</h1>
        <p className="sb-hint">
          The builder hit an error it couldn&apos;t recover from. Changes are saved as you go, so trying again usually brings back your work.
        </p>
        {error.digest && <p className="sb-hint">Error code: {error.digest}</p>}
        <button className="sb-btn" onClick={reset}>
          Try again
        </button>
        <Link className="sb-btn" href="/">
          Go to start
        </Link>
      </div>
    </main>
  );
}
