import { NextResponse, type NextRequest } from "next/server";
import { clientIp, forbidden, isSameOrigin, jsonError, railsFetch, setSessionCookie } from "@/lib/admin/server";

export const dynamic = "force-dynamic";

// POST /api/admin/login  { email, password }  -> { data: { admin, expires_at } }
// The token returned by Rails is stored in an httpOnly cookie and never sent to the browser.
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return forbidden();

  const body = (await req.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim().slice(0, 254) : "";
  const password = typeof body?.password === "string" ? body.password.slice(0, 200) : "";
  if (!email || !password) return jsonError(422, "validation_failed", "Please enter your email and password.");

  const result = await railsFetch("/admin/session", {
    method: "POST",
    body: { email, password },
    clientIp: clientIp(req),
  });

  if (result.status === 201) {
    const data = (result.body as { data?: { token?: string; expires_at?: string; admin?: unknown } }).data;
    if (!data?.token || !data.expires_at) return jsonError(502, "upstream_error", "Unexpected response from the admin service.");
    const res = NextResponse.json({ data: { admin: data.admin, expires_at: data.expires_at } }, { status: 200 });
    setSessionCookie(res, data.token, data.expires_at);
    return res;
  }
  if (result.status === 401) return jsonError(401, "invalid_credentials", "Invalid email or password.");
  if (result.status === 429) {
    const res = jsonError(429, "rate_limited", "Too many login attempts. Please wait a minute and try again.");
    if (result.retryAfter) res.headers.set("Retry-After", result.retryAfter);
    return res;
  }
  if (result.status === 0) return jsonError(502, "upstream_unavailable", "The admin service is not reachable.");
  return jsonError(502, "upstream_error", "Login failed. Please try again later.");
}
