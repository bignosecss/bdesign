import Link from "next/link";
import type { Crumb } from "@/lib/docs-nav";

const linkClasses =
  "inline-flex min-h-6 items-center rounded-sm text-body-sm text-content-secondary no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:text-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Docs trail; separators are decorative chevrons, not rules or slashes. */
export function Breadcrumbs({ crumbs, currentHref }: { crumbs: Crumb[]; currentHref: string }) {
  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="面包屑" className="min-w-0">
      <ol className="flex flex-wrap items-center gap-1 text-body-sm">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center gap-1">
              {index > 0 ? (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="size-3 shrink-0 text-content-tertiary"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 3.5 4.5 4.5L6 12.5" />
                </svg>
              ) : null}
              {last ? (
                <Link
                  href={currentHref}
                  aria-current="page"
                  className="inline-flex min-h-6 items-center rounded-sm text-body-sm font-medium text-content-primary no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  {crumb.label}
                </Link>
              ) : crumb.href ? (
                <Link href={crumb.href} className={linkClasses}>
                  {crumb.label}
                </Link>
              ) : (
                <span className="flex min-h-6 items-center text-body-sm text-content-secondary">
                  {crumb.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
