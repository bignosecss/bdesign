"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getBreadcrumbs, getPager, getToc, getTocTree, normalizePath } from "@/lib/docs-nav";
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
 * previous/next pager and footer. The reading column and TOC row stretches (no
 * `items-start`) so the TOC's sticky nav has the full article height to travel within.
 */
export function DocsShell({ version, children }: { version: string; children: ReactNode }) {
  const pathname = normalizePath(usePathname());
  const crumbs = getBreadcrumbs(pathname);
  const toc = getToc(pathname);
  const tocTree = getTocTree(pathname);
  const pager = getPager(pathname);

  return (
    <>
      <SiteHeader version={version} />
      <div className="flex w-full gap-8 px-5 py-6">
        <DocsSidebar />
        <main id="content" tabIndex={-1} className="min-w-0 flex-1 pb-16">
          <div className="flex min-w-0 gap-8">
            <div className="bd-reading-area min-w-0 flex-1">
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
            <TableOfContents pathname={pathname} items={toc} tree={tocTree} />
          </div>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
