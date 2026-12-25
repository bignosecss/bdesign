import { siteUrl } from "./site";

/** Supported site locales. English is the unprefixed default; Chinese lives under /zh. */
export const locales = ["en", "zh-CN"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const zhPrefix = "/zh";

/** Native language name shown in the language menu, independent of UI copy. */
export const localeLabelByLocale: Record<Locale, string> = {
  en: "English",
  "zh-CN": "简体中文",
};

/** Text direction for each locale. */
export const localeDirByLocale: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  "zh-CN": "ltr",
};

/** URL prefix for each locale; the default locale is unprefixed. */
export const localePrefixByLocale: Record<Locale, string> = {
  en: "",
  "zh-CN": zhPrefix,
};

const prefixedLocales = locales
  .map((locale) => ({ locale, prefix: localePrefixByLocale[locale] }))
  .filter((entry) => entry.prefix !== "")
  .sort((a, b) => b.prefix.length - a.prefix.length);

function matchLocalePrefix(pathname: string): { locale: Locale; prefix: string } | undefined {
  return prefixedLocales.find(
    ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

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

/** Locale of a full pathname; unprefixed paths belong to the default locale. */
export function localeFromPathname(pathname: string): Locale {
  return matchLocalePrefix(pathname)?.locale ?? defaultLocale;
}

/** Trim trailing slashes for route lookup; the root stays "/". */
export function normalizeRoute(path: string): string {
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/**
 * Split a pathname into its locale and logical (English) route. The logical
 * route is the locale-independent rest of the path: `/zh/docs/...` -> `/docs/...`.
 */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const matched = matchLocalePrefix(pathname);
  const locale = matched?.locale ?? defaultLocale;
  const sliced = matched ? pathname.slice(matched.prefix.length) : pathname;
  return { locale, path: normalizeRoute(sliced || "/") };
}

/** Logical route (no locale, no trailing slash) for a full pathname. */
export function logicalPath(pathname: string): string {
  return stripLocale(pathname).path;
}

/** Full locale-aware href for a logical route; trailing slash everywhere except root. */
export function localePath(locale: Locale, path: string): string {
  const matched = matchLocalePrefix(path);
  const logical = normalizeRoute(matched ? path.slice(matched.prefix.length) : path);
  const prefix = localePrefixByLocale[locale];
  const localized = prefix ? (logical === "/" ? `${prefix}/` : `${prefix}${logical}`) : logical;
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
  const prefix = localePrefixByLocale[locale];
  if (logical === "/") return `${prefix}/index.md`;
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
