import { NextResponse, type NextRequest } from "next/server";
import { serverSupabase } from "@/lib/cloud/server";
import { safeNext } from "@/lib/cloud/safe-next";

/** Google sign-in ends here: swap its code for a session, then continue. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const next = safeNext(req.nextUrl.searchParams.get("next"));
  if (code) {
    const sb = await serverSupabase();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, req.nextUrl.origin));
  }
  return NextResponse.redirect(new URL(`/login?error=failed&next=${encodeURIComponent(next)}`, req.nextUrl.origin));
}
