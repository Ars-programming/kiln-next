import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// The site address comes from SITE_URL (validated by next.config.ts).

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
