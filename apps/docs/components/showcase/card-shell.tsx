import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Frame shared by the landing showcase cards: label, component hint and an optional
 * docs link. The visible link text is the accessible name so label-in-name holds.
 */
export function ShowcaseCard({
  slot,
  label,
  hint,
  href,
  linkLabel,
  className,
  children,
}: {
  slot: string;
  label: string;
  hint: string;
  href?: string;
  linkLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article
      data-showcase={slot}
      className={cn(
        "flex h-full min-w-0 flex-col rounded-lg border border-border-default bg-surface-default",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3 border-b border-border-default px-4 py-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-label-sm text-content-primary">{label}</span>
          <span className="truncate font-mono text-caption text-content-tertiary">{hint}</span>
        </div>
        {href && linkLabel ? (
          <Link
            href={href}
            className="inline-flex min-h-6 shrink-0 items-center rounded-sm text-label-sm text-accent-text no-underline underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {linkLabel}
          </Link>
        ) : null}
      </header>
      <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-5">{children}</div>
    </article>
  );
}
