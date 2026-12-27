"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";
import { getShowcase } from "@/lib/content/showcase";
import { useLocale } from "@/lib/use-locale";
import { ActionCard } from "./action-card";
import { ConversationCard } from "./conversation-card";
import { FeedbackCard } from "./feedback-card";
import { FormCard } from "./form-card";
import { OverlayCard } from "./overlay-card";
import {
  SHOWCASE_SLOTS,
  ShowcaseLayoutProvider,
  focusRing,
  stateTransition,
  type ShowcaseSlot,
} from "./tile";
import { TokenCard, type TokenSwatch, type TypeSpecimen } from "./token-card";

/** Direction C — one large stage on the right, a quiet numbered index on the left. */
export function Showroom({
  swatches,
  typeScale,
}: {
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
}) {
  const locale = useLocale();
  const copy = getShowcase(locale);
  const [active, setActive] = useState<ShowcaseSlot>("action");
  const buttons = useRef<Partial<Record<ShowcaseSlot, HTMLButtonElement | null>>>({});

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | null = null;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      next = (index + 1) % SHOWCASE_SLOTS.length;
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      next = (index - 1 + SHOWCASE_SLOTS.length) % SHOWCASE_SLOTS.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = SHOWCASE_SLOTS.length - 1;
    }
    if (next === null) return;
    event.preventDefault();
    const slot = SHOWCASE_SLOTS[next];
    if (!slot) return;
    setActive(slot);
    buttons.current[slot]?.focus();
  }

  return (
    <ShowcaseLayoutProvider value="c">
      <div
        data-md-ignore
        className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:items-start lg:gap-10"
      >
        <div
          role="tablist"
          aria-label={copy.showroom.indexAria}
          className="flex flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:gap-1"
        >
          {SHOWCASE_SLOTS.map((slot, index) => {
            const selected = slot === active;
            return (
              <button
                key={slot}
                ref={(node) => {
                  buttons.current[slot] = node;
                }}
                type="button"
                role="tab"
                id={`showcase-index-${slot}`}
                aria-selected={selected}
                aria-controls="showcase-stage"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(slot)}
                onKeyDown={(event) => moveFocus(event, index)}
                className={cn(
                  "inline-flex items-center gap-3 rounded-full px-4 py-2.5 text-left lg:w-full",
                  stateTransition,
                  focusRing,
                  selected
                    ? "bg-content-primary text-surface-default"
                    : "text-content-navigation hover:bg-surface-raised hover:text-content-primary",
                )}
              >
                <span aria-hidden="true" className="font-mono text-caption tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-label-md">{copy[slot].label}</span>
              </button>
            );
          })}
        </div>

        <div
          id="showcase-stage"
          role="tabpanel"
          aria-labelledby={`showcase-index-${active}`}
          className="min-w-0"
        >
          {active === "action" ? <ActionCard /> : null}
          {active === "form" ? <FormCard /> : null}
          {active === "overlay" ? <OverlayCard /> : null}
          {active === "conversation" ? <ConversationCard /> : null}
          {active === "feedback" ? <FeedbackCard /> : null}
          {active === "token" ? <TokenCard swatches={swatches} typeScale={typeScale} /> : null}
        </div>
      </div>
    </ShowcaseLayoutProvider>
  );
}
