import type { MetadataRoute } from "next";
import { getRoutes } from "@/lib/content/routes";
import { absoluteLocaleUrl, alternatesFor, locales } from "@/lib/i18n";

export const dynamic = "force-static";

/** Static sitemap for every indexable route in both locales, with alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const logical = Object.keys(getRoutes("en").routes);
  const lastModified = new Date();
  return logical.flatMap((path) => {
    const languages = alternatesFor(path);
    return locales.map((locale) => ({
      url: absoluteLocaleUrl(locale, path),
      lastModified,
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/docs" ? 0.8 : 0.5,
      alternates: { languages },
    }));
  });
}
