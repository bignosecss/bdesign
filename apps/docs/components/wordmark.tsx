import Link from "next/link";
import { cn } from "@/lib/cn";
import { getUi } from "@/lib/content/ui";
import { localePath, type Locale } from "@/lib/i18n";

/** Geometric b mark: a plum stem and bowl with the brand pink as the counter. */
export function WordmarkMark({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 24"
      className={cn("size-6 shrink-0 text-accent-text", className)}
    >
      <rect x="3" y="2" width="5" height="20" rx="2.5" fill="currentColor" />
      <circle
        cx="15.5"
        cy="14.5"
        r="6"
        className="fill-accent-base"
        stroke="currentColor"
        strokeWidth="4"
      />
    </svg>
  );
}

export function Wordmark({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <Link
      href={localePath(locale, "/")}
      aria-label={getUi(locale).wordmark.homeAria}
      className={cn(
        "inline-flex items-center gap-2 rounded-md no-underline",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
    >
      <WordmarkMark />
      <span className="text-headline-sm font-bold text-content-primary">bdesign</span>
    </Link>
  );
}
