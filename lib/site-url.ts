// Public address of the website (no trailing slash). next.config.ts validates SITE_URL and
// always provides it as KILN_SITE_URL (required for a production build, the local default
// only in development), so a missing value here is a setup error, never a silent fallback.
export function siteUrl(): string {
  const value = process.env.KILN_SITE_URL;
  if (!value) throw new Error("KILN_SITE_URL is missing; it is set by next.config.ts from SITE_URL.");
  return value;
}
