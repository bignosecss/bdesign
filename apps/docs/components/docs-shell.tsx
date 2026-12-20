"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getBreadcrumbs, getPager, getToc, normalizePath } from "@/lib/docs-nav";
import { Breadcrumbs } from "./breadcrumbs";
import { DocsPager } from "./docs-pager";
import { MobileDocsDirectory } from "./mobile-docs-directory";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { DocsSidebar } from "./sidebar";
import { TableOfContents } from "./table-of-contents";

/**
 * Docs route shell: header, grouped sidebar / mobile directory dialog, breadcrumb,
 * pagefind-scoped body with a right-hand TOC, previous/next pager and footer.
 */
export function DocsShell({ version, children }: { version: string; children: ReactNode }) {
  const pathname = normalizePath(usePathname());
  const crumbs = getBreadcrumbs(pathname);
  const toc = getToc(pathname);
  const pager = getPager(pathname);

  return (
    <>
      <SiteHeader version={version} />
      <div className="mx-auto flex w-full max-w-[var(--spacing-page-max-width)] gap-8 px-5 py-6">
        <DocsSidebar />
        <main id="content" tabIndex={-1} className="min-w-0 flex-1 pb-16">
          <div
            className="mb-5 flex flex-wrap items-center justify-between gap-3"
            data-pagefind-ignore
          >
            <Breadcrumbs crumbs={crumbs} currentHref={pathname} />
            <MobileDocsDirectory />
          </div>
          <div className="flex min-w-0 items-start gap-8">
            <div data-pagefind-body className="min-w-0 flex-1">
              {children}
            </div>
            <TableOfContents items={toc} />
          </div>
          <DocsPager prev={pager.prev} next={pager.next} />
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
