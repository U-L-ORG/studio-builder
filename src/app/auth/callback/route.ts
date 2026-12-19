import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase } from "@/lib/cloud/server";
import { safeNext } from "@/lib/cloud/safe-next";

/** The sign-in link from the email lands here: swap its code for a session, then continue. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (code) {
    const sb = await serverSupabase();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, req.nextUrl.origin));
  }
  // Most common cause: the link was opened in a different browser from the one that asked for it.
  return NextResponse.redirect(new URL("/login?error=link", req.nextUrl.origin));
}
