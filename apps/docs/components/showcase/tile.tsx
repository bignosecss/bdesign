"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export type ShowcaseSlot = "action" | "form" | "overlay" | "conversation" | "feedback" | "token";

export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

/** Quiet per-tile docs link: visible name is the accessible name, neutral until hover. */
export const tileLinkClasses = `inline-flex min-h-6 shrink-0 items-center rounded-sm text-label-sm text-content-secondary no-underline underline-offset-4 hover:text-content-primary hover:underline ${stateTransition} ${focusRing}`;

export function TileLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={tileLinkClasses}>
      {children}
    </Link>
  );
}

/**
 * Home-only tile shell shared by the six live demos: a white card holding a
 * raised preview well (16px inner radius = 24px outer radius minus 8px
 * padding), the demo centred in the well, and a quiet label + docs link row
 * underneath. `data-showcase` stays on the outer article.
 */
export function ShowcaseTile({
  slot,
  label,
  href,
  linkLabel,
  children,
}: {
  slot: ShowcaseSlot;
  label: string;
  href?: string;
  linkLabel?: string;
  children: ReactNode;
}) {
  const link = href && linkLabel ? <TileLink href={href}>{linkLabel}</TileLink> : null;

  return (
    <article
      data-showcase={slot}
      className="flex h-full min-w-0 flex-col rounded-3xl border border-border-default bg-surface-default p-2"
    >
      <div className="flex min-h-[16rem] min-w-0 flex-1 flex-col rounded-2xl bg-surface-raised p-4 sm:p-5">
        {children}
      </div>
      <div className="flex items-center justify-between gap-3 px-3 pt-2 pb-1.5">
        <h3 className="min-w-0 text-label-md text-content-primary">{label}</h3>
        {link}
      </div>
    </article>
  );
}
