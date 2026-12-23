import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { GAMES_OPEN_FOR_TESTING } from "@/lib/game-access";

/**
 * Next 16 `proxy` (formerly middleware). Refreshes the Supabase session cookie and does a
 * fast, optimistic redirect for signed-out users. This is NOT the authorization boundary:
 * every page, action and route re-checks with getSession()/requireAdmin() (security.md §3).
 * Scoped by `matcher` so marketing pages never touch Supabase.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return response; // not configured yet (local foundation work)

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (toSet) => {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
      },
    },
  });

  // Do not put code between client creation and getUser(): it refreshes the session.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  // Full games need an account only once the team-testing switch is off (lib/game-access.ts).
  const lockedGame = !GAMES_OPEN_FOR_TESTING && /^\/play\/.+/.test(pathname);
  const needsUser = pathname.startsWith("/account") || pathname.startsWith("/admin") || lockedGame;
  if (!user && needsUser) {
    const login = request.nextUrl.clone();
    login.pathname = "/sign-in";
    login.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/play/:path*",
    "/sign-in",
    "/auth/:path*",
    "/checkout/:path*",
    "/api/checkout/:path*",
    "/api/account/:path*",
    "/api/admin/:path*",
  ],
};
