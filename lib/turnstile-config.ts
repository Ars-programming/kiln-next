// The one place where the public Cloudflare Turnstile site key is validated.
// next.config.ts calls resolveTurnstileSiteKey() once and passes the result on to both the
// contact form (as KILN_TURNSTILE_SITE_KEY) and the Content-Security-Policy, so the page and
// the CSP can never disagree about whether Turnstile is on.
//
// Rules:
// - Production build: the key is required, must look like a site key and must not be one
//   of Cloudflare's test keys. Otherwise the build fails with a clear message.
// - Development: an empty key turns the check off; Cloudflare's test keys may be set
//   explicitly for local testing. A malformed key always fails.
// Error messages never repeat the configured value (in case a secret was pasted by mistake).

export const SITE_KEY_ENV = "TURNSTILE_SITE_KEY";

const SITE_KEY_FORMAT = /^[0-9A-Za-z_-]{10,100}$/;

// Cloudflare's documented dummy site keys are "<digit>x", 20 zeros and two letters,
// e.g. 1x00000000000000000000AA (always passes) or 3x00000000000000000000FF (interactive).
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
const TEST_SITE_KEY_FORMAT = /^\dx0{20}[A-Za-z]{2}$/;

export class TurnstileConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TurnstileConfigError";
  }
}

export function isTestSiteKey(key: string): boolean {
  return TEST_SITE_KEY_FORMAT.test(key.trim());
}

/**
 * Returns the validated site key, or null when Turnstile is off (development only).
 * Throws TurnstileConfigError when the value cannot be used.
 */
export function resolveTurnstileSiteKey(
  raw: string | undefined | null,
  { productionBuild }: { productionBuild: boolean },
): string | null {
  const key = (raw ?? "").trim();

  if (!key) {
    if (!productionBuild) return null;
    throw new TurnstileConfigError(
      `${SITE_KEY_ENV} is not set. A production build needs the site key of your Cloudflare ` +
        "Turnstile widget (Cloudflare dashboard > Turnstile > your widget). See README.md.",
    );
  }

  if (!SITE_KEY_FORMAT.test(key)) {
    throw new TurnstileConfigError(
      `${SITE_KEY_ENV} does not look like a Turnstile site key (10-100 letters, digits, "-" or "_"). ` +
        "Copy the Site Key, not the Secret Key, from the Cloudflare dashboard.",
    );
  }

  if (productionBuild && isTestSiteKey(key)) {
    throw new TurnstileConfigError(
      `${SITE_KEY_ENV} is one of Cloudflare's test site keys. Test keys are for local development ` +
        "only; a production build needs your widget's real site key.",
    );
  }

  return key;
}
