// Security headers for every page and route of the site (used by next.config.ts).
// Pure function without imports so it can be unit-tested with Node's test runner.
// The admin area gets stricter values on top of these from middleware.ts
// (Referrer-Policy: no-referrer, Cache-Control: no-store, X-Robots-Tag: noindex).

export type Header = { key: string; value: string };

/** Cloudflare Turnstile serves its script and challenge iframe from this origin. */
export const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";

/** apiUrl: the validated public API URL (lib/url-config.ts); without it only 'self' may be fetched. */
type Options = { apiUrl?: string; production: boolean; turnstile?: boolean };

/** Origin (scheme://host:port) of a URL, or null if it isn't an http(s) URL. */
export function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const { protocol, origin } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? origin : null;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy({ apiUrl, production, turnstile = false }: Options): string {
  const api = originOf(apiUrl);
  // Next.js inlines small bootstrap scripts in statically rendered pages, so scripts
  // need 'unsafe-inline' (a nonce would force every page to render dynamically).
  // Scripts from any other origin stay blocked. The dev server also needs eval and
  // a websocket for hot reloading.
  // Turnstile (contact form bot check) needs its script and iframe origin, and nothing else.
  const script = [
    "'self'",
    "'unsafe-inline'",
    ...(production ? [] : ["'unsafe-eval'"]),
    ...(turnstile ? [TURNSTILE_ORIGIN] : []),
  ];
  const connect = ["'self'", ...(api ? [api] : []), ...(production ? [] : ["ws:"])];
  return [
    "default-src 'self'",
    `script-src ${script.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src ${connect.join(" ")}`,
    ...(turnstile ? [`frame-src ${TURNSTILE_ORIGIN}`] : []),
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

export function securityHeaders(options: Options): Header[] {
  const headers: Header[] = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(options) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  ];
  // Browsers ignore HSTS over plain http, so this only matters behind HTTPS.
  // No includeSubDomains/preload: other subdomains of your domain are not forced to HTTPS.
  if (options.production) headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
  return headers;
}
