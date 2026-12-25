import enRoutes from "@/content/en/routes.json";
import zhRoutes from "@/content/zh-CN/routes.json";
import type { RoutesContent } from "@/content/types";
import { normalizeRoute, type Locale } from "@/lib/i18n";

const routesByLocale: Record<Locale, RoutesContent> = {
  en: enRoutes as RoutesContent,
  "zh-CN": zhRoutes as unknown as RoutesContent,
};

export function getRoutes(locale: Locale): RoutesContent {
  return routesByLocale[locale];
}

export function getRoute(locale: Locale, path: string) {
  return routesByLocale[locale].routes[normalizeRoute(path)];
}

/** Logical route keys (English paths, no trailing slash) for both locales. */
export function routePaths(): string[] {
  return Object.keys(routesByLocale.en.routes);
}
