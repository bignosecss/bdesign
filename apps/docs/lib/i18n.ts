import { siteUrl } from "./site";

/** Supported site locales. English is the unprefixed default; Chinese lives under /zh. */
export const locales = ["en", "zh-CN"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const zhPrefix = "/zh";

export const htmlLangByLocale: Record<Locale, string> = {
  en: "en",
  "zh-CN": "zh-CN",
};

export const hreflangByLocale: Record<Locale, string> = {
  en: "en",
  "zh-CN": "zh-CN",
};

export const ogLocaleByLocale: Record<Locale, string> = {
  en: "en_US",
  "zh-CN": "zh_CN",
};

export const alternateOgLocaleByLocale: Record<Locale, string> = {
  en: "zh_CN",
  "zh-CN": "en_US",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Locale of a full pathname; anything outside /zh belongs to English. */
export function localeFromPathname(pathname: string): Locale {
  return pathname === zhPrefix || pathname.startsWith(`${zhPrefix}/`) ? "zh-CN" : "en";
}

/** Trim trailing slashes for route lookup; the root stays "/". */
export function normalizeRoute(path: string): string {
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/**
 * Split a pathname into its locale and logical (English) route. The logical
 * route is the first segment of the route tree: `/zh/docs/...` -> `/docs/...`.
 */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const locale = localeFromPathname(pathname);
  const sliced = locale === "zh-CN" ? pathname.slice(zhPrefix.length) : pathname;
  return { locale, path: normalizeRoute(sliced || "/") };
}

/** Logical route (no locale, no trailing slash) for a full pathname. */
export function logicalPath(pathname: string): string {
  return stripLocale(pathname).path;
}

/** Full locale-aware href for a logical route; trailing slash everywhere except root. */
export function localePath(locale: Locale, path: string): string {
  const logical = normalizeRoute(path.startsWith(zhPrefix) ? stripLocale(path).path : path);
  const localized =
    locale === "zh-CN" ? (logical === "/" ? `${zhPrefix}/` : `${zhPrefix}${logical}`) : logical;
  if (localized === "/") return "/";
  return localized.endsWith("/") ? localized : `${localized}/`;
}

/** Absolute canonical URL for a logical route in a locale, with trailing slash. */
export function absoluteLocaleUrl(locale: Locale, path: string): string {
  return `${siteUrl}${localePath(locale, path)}`;
}

/** Canonical absolute URL for a logical route in English (x-default). */
export function absoluteCanonicalUrl(path: string): string {
  return absoluteLocaleUrl(defaultLocale, path);
}

/** hreflang map for a logical route: en, zh-CN and x-default (English). */
export function alternatesFor(path: string): Record<"en" | "zh-CN" | "x-default", string> {
  const en = absoluteLocaleUrl("en", path);
  return {
    en,
    "zh-CN": absoluteLocaleUrl("zh-CN", path),
    "x-default": en,
  };
}

/** Replace `{name}` placeholders in a message template with values. */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

/** Site-relative markdown endpoint path for a logical route and locale. */
export function markdownPathFor(locale: Locale, path: string): string {
  const logical = normalizeRoute(path);
  if (logical === "/") return locale === "zh-CN" ? `${zhPrefix}/index.md` : "/index.md";
  const base = localePath(locale, logical);
  return `${base.replace(/\/$/, "")}.md`;
}

/** Locale-aware markdown endpoint URL for a logical route. */
export function markdownUrlFor(locale: Locale, path: string): string {
  return `${siteUrl}${markdownPathFor(locale, path)}`;
}

/** Localized href of the same logical page in another locale (falls back to locale home). */
export function switchLocalePath(pathname: string, target: Locale): string {
  const { path } = stripLocale(pathname);
  return localePath(target, path);
}

/**
 * Localized href of the equivalent page in another locale, or that locale's
 * home when the path is not a known route.
 */
export function alternateLocaleHref(
  pathname: string,
  target: Locale,
  knownRoutes: readonly string[],
): string {
  const { path } = stripLocale(pathname);
  return localePath(target, knownRoutes.includes(path) ? path : "/");
}
