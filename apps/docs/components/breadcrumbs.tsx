import Link from "next/link";
import type { Crumb } from "@/lib/docs-nav";

const linkClasses =
  "inline-flex min-h-6 items-center rounded-sm text-body-sm text-content-secondary underline decoration-border-default underline-offset-[3px] transition-colors hover:text-content-primary hover:decoration-content-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

/** Docs trail; dividers come from CSS (./globals.css .bd-breadcrumb) so they stay decorative. */
export function Breadcrumbs({ crumbs, currentHref }: { crumbs: Crumb[]; currentHref: string }) {
  if (crumbs.length === 0) return null;

  return (
    <nav aria-label="面包屑" className="bd-breadcrumb min-w-0">
      <ol className="flex flex-wrap items-center gap-y-1 text-body-sm">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center">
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
                <span className="text-body-sm text-content-secondary">{crumb.label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
