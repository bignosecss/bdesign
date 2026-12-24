import Link from "next/link";
import { cn } from "@/lib/cn";

/** Rounded brand mark: the pink fill with near-black ink, per the color contract. */
export function WordmarkMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-sm bg-accent-base pb-px text-headline-sm leading-none font-bold text-accent-foreground",
        className,
      )}
    >
      b
    </span>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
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
