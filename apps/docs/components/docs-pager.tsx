import Link from "next/link";
import { getUi } from "@/lib/content/ui";
import { cn } from "@/lib/cn";
import type { PagerEntry } from "@/lib/docs-nav";
import type { Locale } from "@/lib/i18n";

const pagerClasses =
  "group flex min-w-0 flex-col gap-1 rounded-md px-3 py-2 -mx-3 no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Previous/next links from the shared docs page order, unframed with a hover fill. */
export function DocsPager({
  prev,
  next,
  locale,
}: {
  prev?: PagerEntry;
  next?: PagerEntry;
  locale: Locale;
}) {
  if (!prev && !next) return null;
  const ui = getUi(locale);

  return (
    <nav
      aria-label={ui.pager.navAria}
      className="mt-16 grid gap-4 sm:grid-cols-2"
      data-pagefind-ignore
    >
      {prev ? (
        <Link href={prev.href} className={pagerClasses}>
          <span className="text-label-sm text-content-tertiary">{ui.pager.previous}</span>
          <span className="truncate text-body-lg font-semibold text-content-primary group-hover:underline group-hover:underline-offset-4">
            {prev.title}
          </span>
        </Link>
      ) : (
        <span aria-hidden="true" className="hidden sm:block" />
      )}
      {next ? (
        <Link
          href={next.href}
          className={cn(pagerClasses, "sm:col-start-2 sm:items-end sm:text-right")}
        >
          <span className="text-label-sm text-content-tertiary">{ui.pager.next}</span>
          <span className="truncate text-body-lg font-semibold text-content-primary group-hover:underline group-hover:underline-offset-4">
            {next.title}
          </span>
        </Link>
      ) : null}
    </nav>
  );
}
