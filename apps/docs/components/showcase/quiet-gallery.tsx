"use client";

import { ActionCard } from "./action-card";
import { ConversationCard } from "./conversation-card";
import { FeedbackCard } from "./feedback-card";
import { FormCard } from "./form-card";
import { OverlayCard } from "./overlay-card";
import { ShowcaseLayoutProvider } from "./tile";
import { TokenCard, type TokenSwatch, type TypeSpecimen } from "./token-card";

/** Direction A — editorial two-column gallery; all six tiles visible, no filters. */
export function QuietGallery({
  swatches,
  typeScale,
}: {
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
}) {
  return (
    <ShowcaseLayoutProvider value="a">
      <div data-md-ignore className="grid gap-4 md:grid-cols-2 md:gap-5">
        <ActionCard />
        <FormCard />
        <OverlayCard />
        <FeedbackCard />
        <ConversationCard />
        <TokenCard swatches={swatches} typeScale={typeScale} />
      </div>
    </ShowcaseLayoutProvider>
  );
}
