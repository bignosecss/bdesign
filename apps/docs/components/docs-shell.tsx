"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { getBreadcrumbs, getPager, getToc, normalizePath } from "@/lib/docs-nav";
import { Breadcrumbs } from "./breadcrumbs";
import { DocsPager } from "./docs-pager";
import { MobileDocsDirectory } from "./mobile-docs-directory";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { DocsSidebar } from "./sidebar";
import { TableOfContents } from "./table-of-contents";

/**
 * Docs route shell: full-bleed header with the inline gutter, and a full-bleed shell
 * with the gutter and docs block padding, grouped sidebar / mobile directory dialog,
 * breadcrumb, Pagefind-scoped centered 48rem reading column, right-hand TOC,
 * previous/next pager and footer.
 */
export function DocsShell({ version, children }: { version: string; children: ReactNode }) {
  const pathname = normalizePath(usePathname());
  const crumbs = getBreadcrumbs(pathname);
  const toc = getToc(pathname);
  const pager = getPager(pathname);
  const hasToc = toc.length > 0;

  return (
    <>
      <SiteHeader version={version} />
      <div className="flex w-full gap-8 px-5 py-6">
        <DocsSidebar />
        <main id="content" tabIndex={-1} className="min-w-0 flex-1 pb-16">
          {/* Reserve the TOC track up front so the centered reading column does not
              jump sideways when the TOC streams in after the article. */}
          <div
            className={cn(
              "min-w-0",
              hasToc && "xl:grid xl:grid-cols-[minmax(0,1fr)_12rem] xl:items-start xl:gap-8",
            )}
          >
            <div className="bd-reading-area min-w-0">
              <div
                className="mx-auto mb-5 flex w-full max-w-[var(--spacing-content-max-width)] flex-wrap items-center justify-between gap-3"
                data-pagefind-ignore
              >
                <Breadcrumbs crumbs={crumbs} currentHref={pathname} />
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
                <DocsPager prev={pager.prev} next={pager.next} />
              </div>
            </div>
            <TableOfContents items={toc} />
          </div>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
