// Server-only helpers for the admin area (Route Handlers, Server Components, middleware-free).
// The admin token lives only in an httpOnly cookie and is sent to Rails from the
// Next.js server. It is never exposed to browser JavaScript and never logged.
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { UrlConfigError, resolveUrl } from "../url-config";
import { clientIpFromForwardedFor, parseTrustedHops } from "./client-ip";

export const SESSION_COOKIE = "kiln_admin_session";

// Server-only variable (not NEXT_PUBLIC_*): the Rails API as seen from the Next.js server.
// Required in production (next.config.ts also refuses to start the server without it).
function apiUrl(): string {
  return resolveUrl("KILN_API_URL", process.env.KILN_API_URL, { production: process.env.NODE_ENV === "production" });
}
const TIMEOUT_MS = 10_000;

export type RailsResult = { status: number; body: unknown; retryAfter: string | null }; // status 0 = unreachable

type RailsInit = { method?: string; token?: string | null; body?: unknown; clientIp?: string | null };

export async function railsFetch(path: string, init: RailsInit = {}): Promise<RailsResult> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  if (init.clientIp) headers["X-Forwarded-For"] = init.clientIp;

  let base: string;
  try {
    base = apiUrl();
  } catch (error) {
    // Configuration problem: report it in the server log (no values), treat Rails as unreachable.
    console.error(`[admin] ${error instanceof UrlConfigError ? error.message : "KILN_API_URL could not be read."}`);
    return { status: 0, body: null, retryAfter: null };
  }

  try {
    const res = await fetch(`${base}/api/v1${path}`, {
      method: init.method ?? "GET",
      headers,
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const body = res.status === 204 ? null : await res.json().catch(() => null);
    return { status: res.status, body, retryAfter: res.headers.get("Retry-After") };
  } catch {
    return { status: 0, body: null, retryAfter: null };
  }
}

export async function getSessionToken(): Promise<string | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  return value && value.length <= 200 ? value : null;
}

export function setSessionCookie(res: NextResponse, token: string, expiresAt: string) {
  const seconds = Math.floor((Date.parse(expiresAt) - Date.now()) / 1000);
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Number.isFinite(seconds) && seconds > 0 ? seconds : 60 * 60,
  });
}

export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

// Number of trusted proxies in front of this Next.js server (server-only, default 0).
// 0 = the visitor's X-Forwarded-For is ignored and no client IP is sent to Rails.
const TRUSTED_PROXY_HOPS = parseTrustedHops(process.env.KILN_TRUSTED_PROXY_HOPS);

/**
 * The visitor's IP as written by our own trusted proxy, or null. The client-supplied part
 * of X-Forwarded-For is never used, so it cannot be forged to dodge the Rails rate limits.
 */
export function clientIp(req: NextRequest): string | null {
  return clientIpFromForwardedFor(req.headers.get("x-forwarded-for"), TRUSTED_PROXY_HOPS);
}

/** POST/PATCH/DELETE must come from this app's own pages (CSRF defence on top of SameSite=Strict). */
export function isSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function jsonError(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: { code, message, ...extra } }, { status });
}

export const forbidden = () => jsonError(403, "forbidden", "This request is not allowed.");

export function unauthorized() {
  const res = jsonError(401, "unauthorized", "Your session has expired. Please log in again.");
  clearSessionCookie(res);
  return res;
}

/**
 * Turns a Rails response into a response for the browser. Known API envelopes are passed
 * through; anything unexpected becomes a generic error without internals.
 */
export function relay(result: RailsResult): NextResponse {
  if (result.status === 0) return jsonError(502, "upstream_unavailable", "The admin service is not reachable.");
  if (result.status === 401) return unauthorized();
  if (result.status === 204) return new NextResponse(null, { status: 204 });
  if (result.status === 429) {
    const res = jsonError(429, "rate_limited", "Too many requests. Please try again later.");
    if (result.retryAfter) res.headers.set("Retry-After", result.retryAfter);
    return res;
  }
  if (result.status >= 500 || result.body === null || typeof result.body !== "object") {
    return jsonError(502, "upstream_error", "The admin service returned an error.");
  }
  return NextResponse.json(result.body, { status: result.status });
}

/** Authenticated GET/PATCH proxy used by the admin route handlers. */
export async function proxy(req: NextRequest, path: string, init: Omit<RailsInit, "token" | "clientIp"> = {}) {
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 200) return unauthorized();
  return relay(await railsFetch(path, { ...init, token, clientIp: clientIp(req) }));
}

/** For Server Components: fetch with the session cookie; null means "not authenticated". */
export async function serverGet<T>(path: string): Promise<{ ok: true; data: T; meta?: unknown } | { ok: false; status: number }> {
  const token = await getSessionToken();
  if (!token) return { ok: false, status: 401 };
  const result = await railsFetch(path, { token });
  if (result.status === 200 && result.body && typeof result.body === "object" && "data" in result.body) {
    const body = result.body as { data: T; meta?: unknown };
    return { ok: true, data: body.data, meta: body.meta };
  }
  return { ok: false, status: result.status };
}
