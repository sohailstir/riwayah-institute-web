import type { MetadataRoute } from "next";
import { institute } from "@/config/institute";

const PUBLIC_ROUTES = ["", "/programs", "/conservatory", "/faculty", "/diagnostic", "/admissions", "/policies", "/verify"];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_ROUTES.map((route) => ({
    url: `${institute.siteUrl}${route}`,
    lastModified,
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
