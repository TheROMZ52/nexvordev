import type { MetadataRoute } from "next";

const siteUrl = "https://nexvordev.ir";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/account", "/auth/", "/support/admin", "/unsubscribe"] }],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
