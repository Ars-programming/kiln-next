import type { NextConfig } from "next";
import { PHASE_PRODUCTION_BUILD, PHASE_PRODUCTION_SERVER } from "next/constants";
import { securityHeaders } from "./lib/security-headers";
import { resolveTurnstileSiteKey } from "./lib/turnstile-config";
import { resolveUrl } from "./lib/url-config";

export default function config(phase: string): NextConfig {
  const productionBuild = phase === PHASE_PRODUCTION_BUILD;
  const productionServer = phase === PHASE_PRODUCTION_SERVER;

  // Validated once here; a production build fails with a clear message if a value is
  // missing or invalid (lib/turnstile-config.ts, lib/url-config.ts).
  const turnstileSiteKey = resolveTurnstileSiteKey(process.env.TURNSTILE_SITE_KEY, { productionBuild });
  // Built into the pages, so they must be right at build time.
  const publicApiUrl = resolveUrl("NEXT_PUBLIC_API_URL", process.env.NEXT_PUBLIC_API_URL, { production: productionBuild });
  const siteUrl = resolveUrl("SITE_URL", process.env.SITE_URL, { production: productionBuild });
  // Read by the Next.js server at run time (admin area): required to start in production.
  resolveUrl("KILN_API_URL", process.env.KILN_API_URL, { production: productionServer });

  return {
    reactStrictMode: true,
    poweredByHeader: false,
    // Public values built into the pages; never put secrets here.
    env: {
      KILN_TURNSTILE_SITE_KEY: turnstileSiteKey ?? "",
      KILN_PUBLIC_API_URL: publicApiUrl,
      KILN_SITE_URL: siteUrl,
    },
    async headers() {
      return [
        {
          source: "/:path*",
          headers: securityHeaders({
            apiUrl: publicApiUrl,
            production: process.env.NODE_ENV === "production",
            turnstile: turnstileSiteKey !== null,
          }),
        },
      ];
    },
  };
}
