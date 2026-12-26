"use client";

import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseCard } from "./card-shell";

export type TokenSwatch = { token: string; label: string };
export type TypeSpecimen = { token: string; className: string; sample: string };

/** Page-wide last message; screen readers skip identical consecutive status text. */
let lastAnnouncement = "";

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
      <path
        d="M3.5 8.5l3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TokenCard({
  swatches,
  typeScale,
  className,
}: {
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
  className?: string;
}) {
  const locale = useLocale();
  const copy = getShowcase(locale).token;
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copyToken(token: string) {
    const value = `var(${token})`;
    let message: string;
    try {
      await navigator.clipboard.writeText(value);
      message = formatMessage(copy.copiedStatus, { token });
      setCopied(token);
    } catch {
      message = copy.failedStatus;
      setCopied(null);
    }
    if (message === lastAnnouncement) message += "\u00A0";
    lastAnnouncement = message;
    setStatus(message);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus("");
      setCopied(null);
    }, 2000);
  }

  return (
    <ShowcaseCard slot="token" label={copy.label} hint={copy.hint} className={className}>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <Text as="p" size="body-sm" tone="secondary">
          {copy.copyInstruction}
        </Text>
        <p
          role="status"
          aria-live="polite"
          className="min-h-4 text-right text-label-sm text-accent-text"
        >
          {status}
        </p>
      </div>

      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
        {swatches.map((swatch) => {
          const isCopied = copied === swatch.token;
          return (
            <li key={swatch.token}>
              <button
                type="button"
                data-shape="surface"
                onClick={() => copyToken(swatch.token)}
                aria-label={formatMessage(copy.copyAria, {
                  label: swatch.label,
                  token: swatch.token,
                })}
                className="flex w-full flex-col gap-1.5 rounded-sm bg-surface-muted p-1.5 text-left transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised-high motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-full items-center justify-center rounded-sm"
                  style={{ backgroundColor: `var(${swatch.token})` }}
                >
                  {isCopied ? (
                    <span className="rounded-full bg-surface-default p-0.5 text-content-primary">
                      <CheckIcon />
                    </span>
                  ) : null}
                </span>
                <span className="flex items-center justify-between gap-1">
                  <span className="truncate font-mono text-caption text-content-secondary">
                    {swatch.label}
                  </span>
                  {isCopied ? (
                    <span className="shrink-0 text-caption text-accent-text">{copy.copied}</span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {typeScale.map((spec) => {
          const isCopied = copied === spec.token;
          return (
            <li key={spec.token} className="min-w-0">
              <button
                type="button"
                data-shape="surface"
                onClick={() => copyToken(spec.token)}
                aria-label={formatMessage(copy.typeCopyAria, {
                  token: spec.token,
                  sample: spec.sample,
                })}
                className="flex w-full flex-col gap-1 rounded-sm p-1 text-left transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-muted motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <span className={`${spec.className} block truncate text-content-primary`}>
                  {spec.sample}
                </span>
                <span className="flex items-center gap-1 font-mono text-caption text-content-secondary">
                  {spec.token}
                  {isCopied ? (
                    <span className="text-accent-text" aria-hidden="true">
                      ✓
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <Link
          href={localePath(locale, "/docs/foundations/color")}
          className="inline-flex min-h-6 items-center rounded-sm text-label-sm text-accent-text underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          {copy.viewAll}
        </Link>
        <Text as="p" size="body-sm" tone="secondary">
          {copy.footerNote}
        </Text>
      </div>
    </ShowcaseCard>
  );
}
