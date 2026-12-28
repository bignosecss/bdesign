import { Heading } from "@bdesign-react/Heading";
import { IconButton } from "@bdesign-react/IconButton";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import type { ReactNode } from "react";
import { getUi } from "@/lib/content/ui";
import { getBreadcrumbs, getPager } from "@/lib/docs-nav";
import { formatMessage, localePath, markdownPathFor, type Locale } from "@/lib/i18n";
import { buildJsonLdGraph } from "@/lib/seo";
import { CopyPageButton } from "./copy-page";
import { JsonLd } from "./json-ld";

function ArrowLeftIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      <path
        d="M12.5 8h-9M7 4 3 8l4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
      <path
        d="M3.5 8h9M9 4l4 4-4 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Shared docs page header: H1, description, Copy Page split button, plain
 * previous/next arrow links from the shared pager order and the page's
 * server-rendered JSON-LD (WebSite + TechArticle + BreadcrumbList).
 */
export function PageHeader({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  /** Plain SEO text, or rich content for a lead that keeps inline code and links. */
  description: ReactNode;
}) {
  const ui = getUi(locale);
  const localizedPath = localePath(locale, path);
  const pager = getPager(localizedPath);
  const crumbs = getBreadcrumbs(localizedPath);
  const mdHref = markdownPathFor(locale, path);
  const graph = buildJsonLdGraph(locale, path, crumbs);

  return (
    <>
      <JsonLd graph={graph} />
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
        <div className="flex min-w-0 flex-col gap-2">
          <Heading level={1} size="xl" className="text-balance">
            {title}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
            {description}
          </Text>
        </div>
        <div
          className="flex flex-wrap items-center gap-2 md:shrink-0 md:justify-end md:pt-0.5"
          data-pagefind-ignore
          data-md-ignore
        >
          <CopyPageButton mdHref={mdHref} />
          {pager.prev ? (
            <IconButton
              label={formatMessage(ui.pager.previousAria, { title: pager.prev.title })}
              title={formatMessage(ui.pager.previousAria, { title: pager.prev.title })}
              variant="ghost"
              size="md"
              className="text-content-navigation hover:text-content-primary"
              render={<Link href={pager.prev.href} />}
            >
              <ArrowLeftIcon />
            </IconButton>
          ) : null}
          {pager.next ? (
            <IconButton
              label={formatMessage(ui.pager.nextAria, { title: pager.next.title })}
              title={formatMessage(ui.pager.nextAria, { title: pager.next.title })}
              variant="ghost"
              size="md"
              className="text-content-navigation hover:text-content-primary"
              render={<Link href={pager.next.href} />}
            >
              <ArrowRightIcon />
            </IconButton>
          ) : null}
        </div>
      </header>
    </>
  );
}
