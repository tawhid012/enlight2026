import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://enlightcoaching.in";
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/admin/", "/api/cron/", "/api/webhooks/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
