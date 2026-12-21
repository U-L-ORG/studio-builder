import { createServerClient, type CookieOptions } from "@supabase/ssr";
type CookieToSet = { name: string; value: string; options: CookieOptions };
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL, cloudEnabled } from "@/lib/cloud/config";
import { DEV_ADMIN_COOKIE, hasDevAdmin } from "@/lib/cloud/dev-admin";

/** Keeps the Supabase session fresh and sends signed-out visitors to /login. Does nothing without Supabase. */
export async function middleware(req: NextRequest) {
  if (!cloudEnabled) return NextResponse.next();
  // TEMPORARY, remove before the live version: local Admin Login opens /local without a Supabase session.
  // The local editor's stock search and site import go with it.
  const devPath = req.nextUrl.pathname === "/local" || req.nextUrl.pathname.startsWith("/api/stock") || req.nextUrl.pathname.startsWith("/api/import");
  if (devPath && (await hasDevAdmin(req.cookies.get(DEV_ADMIN_COOKIE)?.value, req.headers))) return NextResponse.next();
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: CookieToSet[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value));
        res = NextResponse.next({ request: req });
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });
  const {
    data: { user },
  } = await sb.auth.getUser();
  const path = req.nextUrl.pathname;
  const open = path.startsWith("/login") || path.startsWith("/auth");
  if (!user && !open) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = path === "/" ? "" : `?next=${encodeURIComponent(path + req.nextUrl.search)}`;
    return NextResponse.redirect(url);
  }
  return res;
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"] };
