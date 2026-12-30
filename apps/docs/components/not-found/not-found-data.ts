import { getRoute } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";

/** Real frequently visited pages offered as recovery stops. */
export const NOT_FOUND_STOP_PATHS = [
  "/docs/foundations/color",
  "/docs/foundations/typography",
  "/docs/components/button",
] as const;

export type NotFoundStop = {
  path: string;
  href: string;
  title: string;
};

/** Localized titles for the 404 common stops, read from the generated route metadata. */
export function getNotFoundStops(locale: Locale): NotFoundStop[] {
  return NOT_FOUND_STOP_PATHS.map((path) => ({
    path,
    href: localePath(locale, path),
    title: getRoute(locale, path)?.title ?? path,
  }));
}
