import type { MetadataRoute } from "next";
import { institute } from "@/config/institute";

export default function robots(): MetadataRoute.Robots {
  return {
    // Individual verification records are reachable by ID only, never crawled.
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/portal", "/admin", "/verify/"] }],
    sitemap: `${institute.siteUrl}/sitemap.xml`,
  };
}
