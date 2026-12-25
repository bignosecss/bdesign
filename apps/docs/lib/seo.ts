import type { Metadata } from "next";
import type { RouteMeta } from "@/content/types";
import { getComponentOverlay } from "@/lib/content/components";
import { getRoute } from "@/lib/content/routes";
import { getUi } from "@/lib/content/ui";
import {
  alternateOgLocaleByLocale,
  alternatesFor,
  absoluteLocaleUrl,
  formatMessage,
  htmlLangByLocale,
  markdownUrlFor,
  normalizeRoute,
  ogLocaleByLocale,
  type Locale,
} from "@/lib/i18n";
import { releaseVersion } from "@/lib/release";
import { registry } from "@/lib/registry";
import { siteUrl } from "@/lib/site";

export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
} as const;

type ResolvedRouteMeta = RouteMeta & { heading: string };

function templateValues(): Record<string, string | number> {
  return { version: releaseVersion, count: registry.length };
}

/**
 * Route metadata with templates resolved and the component overlay
 * description applied. Shared by page headers, <head> metadata and JSON-LD so
 * the visible lead, meta description and structured data always agree.
 */
export function routeMetaFor(locale: Locale, path: string): ResolvedRouteMeta {
  const logical = normalizeRoute(path);
  const route = getRoute(locale, logical);
  if (!route) throw new Error(`routeMetaFor: unknown route ${logical}`);
  const values = templateValues();
  let description = formatMessage(route.description, values);
  if (route.kind === "component" && route.slug) {
    const overlay = getComponentOverlay(locale, route.slug);
    if (overlay?.description && overlay.description !== "TODO_EN") {
      description = formatMessage(overlay.description, values);
    }
  }
  return {
    ...route,
    title: formatMessage(route.title, values),
    heading: formatMessage(route.heading ?? route.title, values),
    description,
  };
}

/** Shared Next metadata for an indexable page in either locale. */
export function metadataForPage(locale: Locale, path: string): Metadata {
  const logical = normalizeRoute(path);
  const meta = routeMetaFor(locale, logical);
  const canonical = absoluteLocaleUrl(locale, logical);
  const ui = getUi(locale);
  const absoluteTitle = meta.kind === "home";
  return {
    title: absoluteTitle ? { absolute: meta.title } : meta.title,
    description: meta.description,
    alternates: {
      canonical,
      languages: alternatesFor(logical),
      types: { "text/markdown": markdownUrlFor(locale, logical) },
    },
    openGraph: {
      type: "website",
      siteName: ui.siteName,
      url: canonical,
      title: meta.title,
      description: meta.description,
      locale: ogLocaleByLocale[locale],
      alternateLocale: [alternateOgLocaleByLocale[locale]],
      images: [{ ...OG_IMAGE, alt: ui.ogImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [OG_IMAGE.url],
    },
  };
}

export type JsonLdCrumb = { label: string; href?: string };

/**
 * JSON-LD graph describing the visible page: WebSite plus a WebPage (home) or
 * TechArticle (docs) node, and a BreadcrumbList on docs pages whose names
 * match the visible breadcrumb trail.
 */
export function buildJsonLdGraph(
  locale: Locale,
  path: string,
  crumbs: JsonLdCrumb[] = [],
): Record<string, unknown> {
  const logical = normalizeRoute(path);
  const meta = routeMetaFor(locale, logical);
  const canonical = absoluteLocaleUrl(locale, logical);
  const siteRoot = `${siteUrl}/`;
  const websiteId = `${siteRoot}#website`;
  const inLanguage = htmlLangByLocale[locale];
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebSite",
      "@id": websiteId,
      name: getUi(locale).siteName,
      url: siteRoot,
      inLanguage,
    },
  ];
  if (meta.kind === "home") {
    graph.push({
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      name: getUi(locale).siteName,
      url: canonical,
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": websiteId },
    });
  } else {
    graph.push({
      "@type": "TechArticle",
      "@id": `${canonical}#article`,
      headline: meta.heading,
      url: canonical,
      description: meta.description,
      inLanguage,
      isPartOf: { "@id": websiteId },
    });
  }
  if (meta.kind !== "home" && crumbs.length > 0) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${canonical}#breadcrumb`,
      itemListElement: crumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.label,
        item: crumb.href ? absoluteLocaleUrl(locale, crumb.href) : canonical,
      })),
    });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

/** Serialize JSON-LD safely for an inline script tag. */
export function serializeJsonLd(graph: Record<string, unknown>): string {
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}
