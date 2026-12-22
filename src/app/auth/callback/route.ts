import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase } from "@/lib/cloud/server";
import { safeNext } from "@/lib/cloud/safe-next";

/** TEMPORARY: Google sign-in on localhost lands here (see LoginForm). Not part of the online builder. */
export async function GET(req: NextRequest) {
  if (process.env.NODE_ENV !== "development") return new NextResponse(null, { status: 404 });
  const code = req.nextUrl.searchParams.get("code");
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (code) {
    const sb = await serverSupabase();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, req.nextUrl.origin));
  }
  return NextResponse.redirect(new URL("/login", req.nextUrl.origin));
}
