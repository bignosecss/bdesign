"use client";

import { cn } from "@/lib/cn";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { useEffect, useRef, useState } from "react";
import { ShowcaseTile, focusRing, stateTransition } from "./tile";

export type TokenSwatch = { token: string; label: string };
export type TypeSpecimen = { token: string; className: string; sample: string };

/** Page-wide last message; screen readers skip identical consecutive status text. */
let lastAnnouncement = "";

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3">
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
}: {
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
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
    <ShowcaseTile
      slot="token"
      label={copy.label}
      href={localePath(locale, "/docs/foundations/color")}
      linkLabel={copy.linkLabel}
    >
      <div className="flex min-h-0 flex-1 flex-col justify-center gap-5">
        <ul className="grid grid-cols-4 gap-2">
          {swatches.map((swatch) => {
            const isCopied = copied === swatch.token;
            return (
              <li key={swatch.token} className="min-w-0">
                <button
                  type="button"
                  data-shape="surface"
                  onClick={() => copyToken(swatch.token)}
                  aria-label={formatMessage(copy.copyAria, {
                    label: swatch.label,
                    token: swatch.token,
                  })}
                  title={swatch.label}
                  className={cn(
                    "relative inline-flex h-10 w-full items-center justify-center rounded-lg border border-border-default hover:border-border-strong",
                    stateTransition,
                    focusRing,
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 rounded-lg"
                    style={{ backgroundColor: `var(${swatch.token})` }}
                  />
                  {isCopied ? (
                    <span className="relative rounded-full bg-surface-default p-0.5 text-content-primary">
                      <CheckIcon />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>

        <ul className="grid grid-cols-2 gap-x-2 gap-y-1.5">
          {typeScale.map((spec, index) => {
            const isCopied = copied === spec.token;
            return (
              <li key={spec.token} className={cn("min-w-0", index === 0 && "col-span-2")}>
                <button
                  type="button"
                  data-shape="surface"
                  onClick={() => copyToken(spec.token)}
                  aria-label={formatMessage(copy.typeCopyAria, {
                    token: spec.token,
                    sample: spec.sample,
                  })}
                  className={cn(
                    "relative flex w-full min-w-0 flex-col items-start gap-1 rounded-lg p-1.5 text-left hover:bg-surface-muted",
                    stateTransition,
                    focusRing,
                  )}
                >
                  <span
                    className={cn(
                      spec.className,
                      // DESIGN.md Typography: never clip the descender band; wrap and reserve 0.17em
                      // below the line box so the token label stays clear of tight leading.
                      "block max-w-full wrap-anywhere pb-[0.17em] text-content-primary",
                    )}
                  >
                    {spec.sample}
                  </span>
                  <span className="max-w-full font-mono text-caption break-words text-content-secondary">
                    {spec.token}
                  </span>
                  {isCopied ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-1.5 right-1.5 rounded-full bg-surface-default p-0.5 text-content-primary"
                    >
                      <CheckIcon />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>

        <p role="status" aria-live="polite" className="min-h-4 text-body-sm text-content-secondary">
          {status}
        </p>
      </div>
    </ShowcaseTile>
  );
}
