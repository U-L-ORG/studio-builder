import { NextResponse, type NextRequest } from "next/server";
import { DEV_ADMIN_COOKIE, credentialsMatch, devAdminEnabled, devAdminToken, isLocalRequest } from "@/lib/cloud/dev-admin";

/**
 * TEMPORARY: remove before the live version (see docs/SUPABASE.md, "Temporary: local Admin Login").
 *
 * The Admin Login form posts here. If the email and password match DEV_ADMIN_EMAIL and DEV_ADMIN_PASSWORD
 * from .env.local, it sets a cookie that opens the local editor at /local (no Supabase account involved).
 * Answers 404 unless running `next dev` on localhost with both values set, so production builds never have it.
 */
export async function POST(req: NextRequest) {
  if (!devAdminEnabled()) return new NextResponse(null, { status: 404 });
  if (!isLocalRequest(req.headers))
    return NextResponse.json({ error: "Admin Login only works at http://localhost:3000, not a network address. Open that link instead." }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!(await credentialsMatch(email, password))) return NextResponse.json({ error: "Wrong email or password." }, { status: 401 });

  const res = NextResponse.json({ ok: true, next: "/local" });
  res.cookies.set(DEV_ADMIN_COOKIE, (await devAdminToken())!, { httpOnly: true, sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}

/** Signs the local admin out. */
export async function DELETE() {
  const res = new NextResponse(null, { status: 204 });
  res.cookies.delete(DEV_ADMIN_COOKIE);
  return res;
}
