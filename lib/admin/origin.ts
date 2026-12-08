// CSRF defence for the admin API routes (on top of SameSite=Strict cookies): a POST/PATCH
// must carry an Origin header that names this website. Pure function so it can be tested.

type Options = {
  /** Public website address (SITE_URL, validated by next.config.ts). */
  siteUrl: string | undefined;
  /** Number of trusted proxies in front of Next.js (KILN_TRUSTED_PROXY_HOPS). */
  trustedProxyHops: number;
};

type HeaderGetter = (name: string) => string | null;

/**
 * True when the request's Origin is this website:
 * - exactly the SITE_URL origin (scheme, host and port), or
 * - the same host as the request's Host header.
 * X-Forwarded-Host is only consulted when a trusted proxy sits in front (it can rewrite
 * Host); otherwise a client could choose it freely. Only its first value is used.
 */
export function isSameOriginRequest(get: HeaderGetter, { siteUrl, trustedProxyHops }: Options): boolean {
  const origin = get("origin");
  if (!origin) return false;

  let requestOrigin: URL;
  try {
    requestOrigin = new URL(origin);
  } catch {
    return false; // includes the opaque "null" origin
  }
  if (requestOrigin.protocol !== "https:" && requestOrigin.protocol !== "http:") return false;

  if (siteUrl) {
    try {
      if (requestOrigin.origin === new URL(siteUrl).origin) return true;
    } catch {
      // An invalid SITE_URL cannot match; fall through to the Host comparison.
    }
  }

  const forwardedHost = trustedProxyHops > 0 ? get("x-forwarded-host")?.split(",")[0]?.trim() : undefined;
  const host = (forwardedHost || get("host") || "").trim().toLowerCase();
  return host !== "" && requestOrigin.host === host;
}
