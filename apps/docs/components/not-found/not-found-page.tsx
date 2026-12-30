"use client";

import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getUi } from "@/lib/content/ui";
import { htmlLangByLocale, localeFromPathname, stripLocale, type Locale } from "@/lib/i18n";
import { DriftNotFound } from "./drift-not-found";

/**
 * Global 404 shell. The static export shares one 404.html for every unmatched path and cannot
 * know the requested locale at build time, so the /zh prefix is read after hydration; the shell
 * starts in English to match the prerendered HTML, then switches locale and document title.
 */
export function NotFoundPage({ version }: { version: string }) {
  const [locale, setLocale] = useState<Locale>("en");
  const [logicalPath, setLogicalPath] = useState("/404");

  useEffect(() => {
    const pathname = window.location.pathname;
    setLocale(localeFromPathname(pathname));
    setLogicalPath(stripLocale(pathname).path);
  }, []);

  useEffect(() => {
    document.documentElement.lang = htmlLangByLocale[locale];
    const title = getUi(locale).notFound.title;
    document.title = title;
    // Next's metadata boundary re-applies the static export title during hydration; set it
    // again after hydration settles so a /zh 404 tab title stays localized.
    const timer = window.setTimeout(() => {
      document.title = title;
    }, 100);
    return () => window.clearTimeout(timer);
  }, [locale]);

  const copy = getUi(locale).notFound;

  return (
    <div className="flex min-h-dvh w-full flex-col bg-surface-page">
      <a href="#content" className="bd-skip-link">
        {copy.skipLink}
      </a>
      <SiteHeader version={version} locale={locale} path={logicalPath} />
      <DriftNotFound locale={locale} />
      <SiteFooter locale={locale} />
    </div>
  );
}
