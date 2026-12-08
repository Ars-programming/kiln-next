// Validation of the URLs the site is configured with. next.config.ts is the only place that
// reads these variables; it validates them once and hands the results to the code that
// needs them, so nothing silently falls back to localhost in production.
//
//   NEXT_PUBLIC_API_URL  Rails API as reached by visitors' browsers (contact form).
//                        Built into the page: required for a production build.
//   KILN_API_URL         Rails API as reached by the Next.js server (admin area).
//                        Read at run time: required to start the production server.
//   SITE_URL             Public address of this website (canonical URL, social previews,
//                        robots.txt, sitemap.xml). Required for a production build.
//
// Development keeps working without any of them (local defaults below).
// Error messages name the variable but never repeat its value.

/** Local defaults, used only outside production. */
export const DEV_DEFAULTS = {
  NEXT_PUBLIC_API_URL: "http://localhost:3001",
  KILN_API_URL: "http://localhost:3001",
  SITE_URL: "http://localhost:3000",
} as const;

export type UrlVariable = keyof typeof DEV_DEFAULTS;

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export class UrlConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UrlConfigError";
  }
}

/**
 * Returns the URL without a trailing slash (e.g. "https://api.example.com" or
 * "https://example.com/kiln"). In production the variable is required and must use https,
 * except for an explicitly configured loopback address (a local production test).
 */
export function resolveUrl(name: UrlVariable, raw: string | undefined | null, { production }: { production: boolean }): string {
  const value = (raw ?? "").trim();
  if (!value) {
    if (!production) return DEV_DEFAULTS[name];
    throw new UrlConfigError(`${name} is not set. It is required in production; see README.md.`);
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new UrlConfigError(`${name} is not a valid absolute URL (expected e.g. https://example.com).`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new UrlConfigError(`${name} must start with https:// (or http:// for local development).`);
  }
  if (url.username || url.password || url.search || url.hash) {
    throw new UrlConfigError(`${name} must not contain credentials, a query string or a #fragment.`);
  }
  if (production && url.protocol === "http:" && !LOOPBACK_HOSTS.has(url.hostname)) {
    throw new UrlConfigError(`${name} must use https in production.`);
  }

  return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
}
