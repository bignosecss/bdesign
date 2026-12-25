import { Heading, IconButton, Text } from "@pterosaurscannotfly/bdesign-react";
import Link from "next/link";
import { getPager } from "@/lib/docs-nav";
import { CopyPageButton } from "./copy-page";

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
 * Shared docs page header: H1, description, Copy Page split button and plain
 * previous/next arrow links from the same pager order as the bottom DocsPager.
 * The arrows stay in the actions group rather than a second nav landmark.
 */
export function PageHeader({
  pathname,
  title,
  description,
}: {
  pathname: string;
  title: string;
  description: string;
}) {
  const pager = getPager(pathname);
  const mdHref = `${pathname.replace(/\/+$/, "")}.md`;

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between md:gap-6">
      <div className="flex min-w-0 flex-col gap-2">
        <Heading level={1} size="xl" className="text-balance">
          {title}
        </Heading>
        <Text as="p" size="body-lg" tone="secondary" className="max-w-[42rem] text-pretty">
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
            label={`上一页：${pager.prev.title}`}
            title={`上一页：${pager.prev.title}`}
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
            label={`下一页：${pager.next.title}`}
            title={`下一页：${pager.next.title}`}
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
  );
}
