/** Shown while a server page (projects list, an editor route) is on its way. */
export default function Loading() {
  return (
    <main className="sb-auth">
      <div className="sb-auth-card" role="status" aria-live="polite">
        <h1>Loading…</h1>
      </div>
    </main>
  );
}
