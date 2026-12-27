"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { getShowcase } from "@/lib/content/showcase";
import { useLocale } from "@/lib/use-locale";
import { ActionCard } from "./action-card";
import { ConversationCard } from "./conversation-card";
import { FeedbackCard } from "./feedback-card";
import { FormCard } from "./form-card";
import { OverlayCard } from "./overlay-card";
import { SHOWCASE_SLOTS, ShowcaseLayoutProvider, focusRing, stateTransition } from "./tile";
import { TokenCard, type TokenSwatch, type TypeSpecimen } from "./token-card";

type BrowseFilter = "all" | (typeof SHOWCASE_SLOTS)[number];

const FILTERS: readonly BrowseFilter[] = ["all", ...SHOWCASE_SLOTS];

/** Direction B — component index: filter pills over a uniform three-column tile grid. */
export function BrowseGallery({
  swatches,
  typeScale,
}: {
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
}) {
  const locale = useLocale();
  const copy = getShowcase(locale).browse;
  const [filter, setFilter] = useState<BrowseFilter>("all");
  const visible = (slot: BrowseFilter) => filter === "all" || filter === slot;

  return (
    <ShowcaseLayoutProvider value="b">
      <div data-md-ignore className="flex flex-col gap-5">
        <div
          role="group"
          aria-label={copy.filtersAria}
          className="flex flex-wrap items-center gap-2"
        >
          {FILTERS.map((value) => {
            const active = filter === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(value)}
                className={cn(
                  "inline-flex h-9 items-center rounded-full border px-4 text-label-md",
                  stateTransition,
                  focusRing,
                  active
                    ? "border-content-primary bg-content-primary text-surface-default"
                    : "border-border-default bg-surface-default text-content-secondary hover:bg-surface-raised hover:text-content-primary",
                )}
              >
                {value === "all" ? copy.all : copy.categories[value]}
              </button>
            );
          })}
        </div>

        <div className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
          {visible("action") ? <ActionCard /> : null}
          {visible("form") ? <FormCard /> : null}
          {visible("overlay") ? <OverlayCard /> : null}
          {visible("conversation") ? <ConversationCard /> : null}
          {visible("feedback") ? <FeedbackCard /> : null}
          {visible("token") ? <TokenCard swatches={swatches} typeScale={typeScale} /> : null}
        </div>
      </div>
    </ShowcaseLayoutProvider>
  );
}
