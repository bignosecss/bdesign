import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import type { Locale } from "@/lib/i18n";
import { releaseVersion } from "@/lib/release";

/**
 * Shared full-width page shell for template pages: the site header, a flexible
 * main column and the minimal footer, without the docs sidebar or TOC.
 */
export function TemplateShell({
  locale,
  path,
  children,
}: {
  locale: Locale;
  path: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader version={releaseVersion} locale={locale} path={path} />
      <main id="content" tabIndex={-1} data-markdown-root className="w-full flex-1 px-5 py-8">
        {children}
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
