import type { Page } from "./schema";

/**
 * Who can see a page, kept on the page's root block (root.props.access) like its SEO fields,
 * so it saves with the page in both local and cloud projects.
 * - "public": everyone.
 * - "password": visitors type the site password first. The exported site reads it from the
 *   SITE_PASSWORD environment variable (Vercel › Settings › Environment Variables), so it is
 *   never in the page JSON or the exported code.
 * Member accounts (signed-in visitors, roles) come later, with each customer's own database.
 */
export type PageAccess = "public" | "password";

export function pageAccess(root: Page["root"]): PageAccess {
  return root.props.access === "password" ? "password" : "public";
}

export const isLocked = (page: Pick<Page, "root">) => pageAccess(page.root) === "password";

/** Name of the environment variable that holds the site password. */
export const PASSWORD_ENV = "SITE_PASSWORD";

/** The exported password page's address: /unlock, or another free one if the site has a page there. */
export function unlockRoute(routes: Iterable<string>): string {
  const taken = new Set(routes);
  for (const r of ["/unlock", "/site-unlock", "/password"]) if (!taken.has(r)) return r;
  let n = 2;
  while (taken.has(`/unlock-${n}`)) n++;
  return `/unlock-${n}`;
}

const js = (s: string) => JSON.stringify(s);

/** lib/site-pass.ts: the cookie that proves the visitor typed the password. Runs in middleware (edge) and the route handler. */
export function sitePassLib(unlock: string): string {
  return `/**
 * The site password. Set ${PASSWORD_ENV} in your hosting settings
 * (Vercel › Project › Settings › Environment Variables), then redeploy.
 * Changing it signs everyone out.
 */
export const COOKIE = "site-pass";
export const UNLOCK = ${js(unlock)};

export const sitePassword = () => process.env.${PASSWORD_ENV} ?? "";

/** What the cookie holds: a hash of the password, never the password itself. */
export async function passToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(\`studio-site-pass:\${password}\`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Only addresses on this site, so the form can't send visitors elsewhere. */
export function safeNext(v: unknown): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/\\\\") ? s : "/";
}
`;
}

/** middleware.ts: sends visitors without the cookie to the password page. */
export function middlewareSource(routes: string[]): string {
  return `import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, UNLOCK, passToken, sitePassword } from "./lib/site-pass";

/** Password-protected pages: visitors who haven't typed the site password go to the password page. */
export async function middleware(req: NextRequest) {
  const password = sitePassword();
  const cookie = req.cookies.get(COOKIE)?.value;
  if (password && cookie && cookie === (await passToken(password))) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = UNLOCK;
  url.search = \`?next=\${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}\`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ${JSON.stringify(routes)},
};
`;
}

/** app/api/site-pass/route.ts: checks the typed password and sets the cookie. */
export const SITE_PASS_ROUTE = `import { NextResponse } from "next/server";
import { COOKIE, UNLOCK, passToken, safeNext, sitePassword } from "../../../lib/site-pass";

export async function POST(req: Request) {
  const form = await req.formData();
  const next = safeNext(form.get("next"));
  const password = sitePassword();
  const ok = password !== "" && (await passToken(String(form.get("password") ?? ""))) === (await passToken(password));
  if (!ok) {
    // A short wait makes guessing slow.
    await new Promise((r) => setTimeout(r, 600));
    const back = new URL(UNLOCK, req.url);
    back.searchParams.set("next", next);
    back.searchParams.set("error", password ? "wrong" : "unset");
    return NextResponse.redirect(back, 303);
  }
  const res = NextResponse.redirect(new URL(next, req.url), 303);
  res.cookies.set(COOKIE, await passToken(password), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}
`;

/** The password page itself. */
export function unlockPageSource(up: string, siteTitle: string): string {
  return `import type { Metadata } from "next";
import { safeNext } from "${up}lib/site-pass";

export const metadata: Metadata = {
  title: ${js(siteTitle ? `Password · ${siteTitle}` : "Password")},
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  wrong: "That password isn't right. Try again.",
  unset: "This page isn't open yet: the site password hasn't been set.",
};

export default async function Unlock({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const message = error ? ERRORS[error] : "";
  return (
    <main className="unlock">
      <form className="unlock-card" method="post" action="/api/site-pass">
        <h1 className="unlock-title">This page is private</h1>
        <p className="unlock-text">Type the password to see it.</p>
        <input type="hidden" name="next" value={safeNext(next)} />
        <label className="unlock-field">
          <span>Password</span>
          <input type="password" name="password" required autoFocus autoComplete="current-password" aria-invalid={message ? true : undefined} aria-describedby={message ? "unlock-error" : undefined} />
        </label>
        {message ? (
          <p className="unlock-error" id="unlock-error" role="alert">
            {message}
          </p>
        ) : null}
        <button className="unlock-button" type="submit">
          Open page
        </button>
      </form>
    </main>
  );
}
`;
}

/** Styles for the password page, from the site's theme. */
export const UNLOCK_CSS = `.unlock {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px var(--page-margin);
}

.unlock-card {
  width: 100%;
  max-width: 400px;
  display: grid;
  gap: 16px;
  padding: 32px;
  background: var(--site-surface);
  color: var(--site-text);
  border-radius: var(--site-radius);
}

.unlock-title {
  margin: 0;
  font-family: var(--site-font-heading);
  font-size: 1.6em;
  line-height: 1.2;
}

.unlock-text {
  margin: 0;
  color: var(--site-muted);
}

.unlock-field {
  display: grid;
  gap: 6px;
  font-weight: 500;
}

.unlock-field input {
  font: inherit;
  padding: 10px 12px;
  border: 1px solid var(--site-muted);
  border-radius: var(--site-radius);
  background: var(--site-background);
  color: var(--site-text);
}

.unlock-error {
  margin: 0;
  color: var(--site-danger);
}

.unlock-button {
  font: inherit;
  font-weight: 600;
  padding: 12px 18px;
  border: 0;
  border-radius: var(--site-radius);
  background: var(--site-accent);
  color: var(--site-onAccent);
  cursor: pointer;
}`;
