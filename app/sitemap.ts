import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

// One public page; the admin area is excluded (and marked noindex).

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl()}/`, changeFrequency: "monthly", priority: 1 }];
}
