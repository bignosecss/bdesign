import type { MetadataRoute } from "next";
import { docPages } from "@/lib/docs-nav";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const SITE_URL = siteUrl;

/** Static sitemap for the landing page and every docs route, matching trailingSlash. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", ...docPages.map((page) => `${page.href}/`)];
  return paths.map((path, index) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: index === 0 ? "weekly" : "monthly",
    priority: index === 0 ? 1 : index === 1 ? 0.8 : 0.5,
  }));
}
