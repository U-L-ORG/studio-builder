"use client";

/** Last resort when the root layout itself fails, so it brings its own html and plain styles. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "system-ui, sans-serif" }}>
        <main style={{ maxWidth: 380, padding: 32 }} role="alert">
          <h1 style={{ fontSize: 20 }}>Studio Builder couldn&apos;t start</h1>
          <p>Reload the page. If it keeps happening, tell the team what you were doing.</p>
          <button onClick={reset}>Try again</button>
        </main>
      </body>
    </html>
  );
}
