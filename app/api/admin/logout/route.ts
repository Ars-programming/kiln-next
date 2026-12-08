import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, clearSessionCookie, clientIp, forbidden, isSameOrigin, railsFetch } from "@/lib/admin/server";

export const dynamic = "force-dynamic";

// POST /api/admin/logout -> revokes the token in Rails (best effort) and clears the cookie.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return forbidden();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token && token.length <= 200) {
    await railsFetch("/admin/session", { method: "DELETE", token, clientIp: clientIp(req) });
  }
  const res = new NextResponse(null, { status: 204 });
  clearSessionCookie(res);
  return res;
}
