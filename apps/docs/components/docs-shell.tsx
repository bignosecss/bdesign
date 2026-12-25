import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getBreadcrumbs, getPager, getSidebarGroups, getToc, getTocTree } from "@/lib/docs-nav";
import { localePath, type Locale } from "@/lib/i18n";
import { releaseVersion } from "@/lib/release";
import { Breadcrumbs } from "./breadcrumbs";
import { DocsPager } from "./docs-pager";
import { DocsSidebar } from "./sidebar";
import { MobileDocsDirectory } from "./mobile-docs-directory";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { TableOfContents } from "./table-of-contents";

/**
 * Docs route shell: full-bleed header with the inline gutter, and a full-bleed shell
 * with the gutter and docs block padding, flat sidebar / mobile directory dialog,
 * breadcrumb, Pagefind-scoped centered 48rem reading column, sticky right-hand TOC,
 * previous/next pager and footer. Server-rendered per route so route metadata,
 * registry data and content JSON never enter the client bundle; only the active
 * sidebar rows, TOC scroll-spy and mobile dialog are client islands.
 */
export function DocsShell({
  locale,
  path,
  children,
}: {
  locale: Locale;
  path: string;
  children: ReactNode;
}) {
  const localizedPath = localePath(locale, path);
  const crumbs = getBreadcrumbs(localizedPath);
  const toc = getToc(localizedPath);
  const tocTree = getTocTree(localizedPath);
  const pager = getPager(localizedPath);
  const sidebarGroups = getSidebarGroups(locale);
  const hasToc = toc.length > 0 || Boolean(tocTree);

  return (
    <>
      <SiteHeader version={releaseVersion} locale={locale} path={path} />
      <div className="flex w-full gap-8 px-5 py-6">
        <DocsSidebar locale={locale} groups={sidebarGroups} pathname={localizedPath} />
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
                <Breadcrumbs crumbs={crumbs} currentHref={localizedPath} locale={locale} />
                <MobileDocsDirectory groups={sidebarGroups} pathname={localizedPath} />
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
            <TableOfContents pathname={localizedPath} items={toc} tree={tocTree} />
          </div>
        </main>
      </div>
      <SiteFooter locale={locale} />
    </>
  );
}
