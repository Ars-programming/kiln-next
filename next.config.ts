import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { securityHeaders } from "./lib/security-headers";
import { resolveTurnstileSiteKey } from "./lib/turnstile-config";

export default function config(phase: string): NextConfig {
  // Validated once here (fails a production build if missing, malformed or a test key) and
  // used for both the contact form and the CSP below.
  const turnstileSiteKey = resolveTurnstileSiteKey(process.env.TURNSTILE_SITE_KEY, {
    productionBuild: phase === PHASE_PRODUCTION_BUILD,
  });

  return {
    reactStrictMode: true,
    poweredByHeader: false,
    // Built into the (static) home page. The site key is public; never put secrets here.
    env: { KILN_TURNSTILE_SITE_KEY: turnstileSiteKey ?? "" },
    async headers() {
      return [
        {
          source: "/:path*",
          headers: securityHeaders({
            apiUrl: process.env.NEXT_PUBLIC_API_URL,
            production: process.env.NODE_ENV === "production",
            turnstile: turnstileSiteKey !== null,
          }),
        },
      ];
    },
  };
}
