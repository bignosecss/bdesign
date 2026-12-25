"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getBreadcrumbs, getPager, getToc, getTocTree } from "@/lib/docs-nav";
import { localePath, stripLocale, type Locale } from "@/lib/i18n";
import { Breadcrumbs } from "./breadcrumbs";
import { DocsPager } from "./docs-pager";
import { MobileDocsDirectory } from "./mobile-docs-directory";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { DocsSidebar } from "./sidebar";
import { TableOfContents } from "./table-of-contents";

/**
 * Docs route shell: full-bleed header with the inline gutter, and a full-bleed shell
 * with the gutter and docs block padding, flat sidebar / mobile directory dialog,
 * breadcrumb, Pagefind-scoped centered 48rem reading column, sticky right-hand TOC,
 * previous/next pager and footer. When a TOC exists the row reserves its 12rem track
 * in a grid so the reading column does not shift while the TOC streams in; the grid
 * stays stretched (no `items-start`) so the TOC's sticky nav can travel the full
 * article height.
 */
export function DocsShell({
  version,
  locale,
  children,
}: {
  version: string;
  locale: Locale;
  children: ReactNode;
}) {
  const rawPathname = usePathname() ?? "/";
  const currentPath = localePath(locale, stripLocale(rawPathname).path);
  const crumbs = getBreadcrumbs(rawPathname);
  const toc = getToc(rawPathname);
  const tocTree = getTocTree(rawPathname);
  const pager = getPager(rawPathname);
  const hasToc = toc.length > 0 || Boolean(tocTree);

  return (
    <>
      <SiteHeader version={version} locale={locale} />
      <div className="flex w-full gap-8 px-5 py-6">
        <DocsSidebar locale={locale} />
        <main id="content" tabIndex={-1} className="min-w-0 flex-1 pb-16">
          {/* Reserve the TOC track up front so the centered reading column does not
              jump sideways when the TOC streams in after the article. */}
          <div
            className={cn(
              "min-w-0",
              hasToc && "xl:grid xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-8",
            )}
          >
            <div className="bd-reading-area min-w-0">
              <div
                className="mx-auto mb-5 flex w-full max-w-[var(--spacing-content-max-width)] flex-wrap items-center justify-between gap-3"
                data-pagefind-ignore
              >
                <Breadcrumbs crumbs={crumbs} currentHref={currentPath} locale={locale} />
                <MobileDocsDirectory />
              </div>
              <div
                data-pagefind-body
                data-reading-column
                className="mx-auto min-w-0 w-full max-w-[var(--spacing-content-max-width)]"
              >
                {children}
              </div>
              <div className="mx-auto w-full max-w-[var(--spacing-content-max-width)]">
                <DocsPager prev={pager.prev} next={pager.next} locale={locale} />
              </div>
            </div>
            <TableOfContents pathname={currentPath} items={toc} tree={tocTree} />
          </div>
        </main>
      </div>
      <SiteFooter locale={locale} />
    </>
  );
}
