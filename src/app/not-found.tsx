import Link from "next/link";

export default function NotFound() {
  return (
    <main className="sb-auth">
      <div className="sb-auth-card" role="alert">
        <h1>Page not found</h1>
        <p className="sb-hint">This address doesn&apos;t lead anywhere in the builder. The project may have moved, or the link is out of date.</p>
        <Link className="sb-btn" href="/">
          Go to start
        </Link>
      </div>
    </main>
  );
}
