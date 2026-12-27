"use client";

import { cn } from "@/lib/cn";
import { getShowcase } from "@/lib/content/showcase";
import { useLocale } from "@/lib/use-locale";
import { focusRing, stateTransition, type ShowcaseLayout } from "./tile";

const DIRECTIONS: readonly ShowcaseLayout[] = ["a", "b", "c"];

/**
 * Prototype-only chrome for comparing design directions on the home page. It
 * is temporary: the chosen direction is converged afterwards and this picker is
 * removed. Neutral styling keeps it from competing with the directions it
 * switches between.
 */
export function DirectionPicker({
  direction,
  onSelect,
}: {
  direction: ShowcaseLayout;
  onSelect: (next: ShowcaseLayout) => void;
}) {
  const locale = useLocale();
  const copy = getShowcase(locale).picker;

  return (
    <div
      data-prototype-picker
      data-md-ignore
      className="flex flex-wrap items-center gap-x-3 gap-y-2 lg:justify-end"
    >
      <span id="showcase-direction-label" className="text-caption text-content-secondary">
        {copy.label}
      </span>
      <div
        role="group"
        aria-labelledby="showcase-direction-label"
        className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-border-default bg-surface-default p-1 sm:rounded-full"
      >
        {DIRECTIONS.map((value) => {
          const active = direction === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(value)}
              className={cn(
                "inline-flex h-8 items-center rounded-full px-2.5 text-label-sm sm:px-3",
                stateTransition,
                focusRing,
                active
                  ? "bg-content-primary text-surface-default"
                  : "text-content-secondary hover:bg-surface-raised hover:text-content-primary",
              )}
            >
              {copy[value]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
