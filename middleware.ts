import { NextResponse, type NextRequest } from "next/server";

// Keep in sync with SESSION_COOKIE in lib/admin/server.ts (middleware runs on the Edge runtime).
const SESSION_COOKIE = "kiln_admin_session";

const SECURITY_HEADERS: Record<string, string> = {
  "X-Robots-Tag": "noindex, nofollow",
  "Cache-Control": "no-store",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};

function withHeaders(res: NextResponse) {
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.headers.set(k, v);
  return res;
}

// Fast cookie-presence gate for the admin area. Real validation happens on the server
// (admin layout and API route handlers call Rails, which checks the token).
export function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;
  const hasSession = !!req.cookies.get(SESSION_COOKIE)?.value;

  if (pathname.startsWith("/admin")) {
    const isLogin = pathname === "/admin/login";

    if (isLogin && searchParams.get("expired") === "1") {
      // Session rejected by the server: drop the stale cookie and show the login form.
      const res = withHeaders(NextResponse.next());
      res.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0, httpOnly: true, sameSite: "strict" });
      return res;
    }
    if (!isLogin && !hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return withHeaders(NextResponse.redirect(url));
    }
    if (isLogin && hasSession) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin";
      url.search = "";
      return withHeaders(NextResponse.redirect(url));
    }
  }

  return withHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
};
