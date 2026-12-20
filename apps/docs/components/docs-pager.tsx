import Link from "next/link";
import { cn } from "@/lib/cn";
import type { PagerEntry } from "@/lib/docs-nav";

const cardClasses =
  "group flex min-w-0 flex-col gap-1 rounded-lg border border-border-default bg-surface-default px-4 py-3 no-underline transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Previous/next links from the flat docs page order. */
export function DocsPager({ prev, next }: { prev?: PagerEntry; next?: PagerEntry }) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="上一页和下一页"
      className="mt-12 grid gap-3 border-t border-border-default pt-6 sm:grid-cols-2"
      data-pagefind-ignore
    >
      {prev ? (
        <Link href={prev.href} className={cardClasses}>
          <span className="text-label-sm text-content-tertiary">← 上一页</span>
          <span className="truncate text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
            {prev.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" className="hidden sm:block" />
      )}
      {next ? (
        <Link
          href={next.href}
          className={cn(cardClasses, "sm:col-start-2 sm:items-end sm:text-right")}
        >
          <span className="text-label-sm text-content-tertiary">下一页 →</span>
          <span className="truncate text-label-md text-content-primary group-hover:underline group-hover:underline-offset-4">
            {next.title}
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
