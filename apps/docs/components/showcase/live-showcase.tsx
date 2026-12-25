"use client";

import { ActionCard } from "./action-card";
import { ConversationCard } from "./conversation-card";
import { FeedbackCard } from "./feedback-card";
import { FormCard } from "./form-card";
import { OverlayCard } from "./overlay-card";
import { TokenCard, type TokenSwatch, type TypeSpecimen } from "./token-card";

/**
 * Landing page showcase island. Composes only bdesign components and the
 * token data passed from the server, so the landing page never imports the
 * docs demo map or any component demo module.
 */
export function LiveShowcase({
  swatches,
  typeScale,
}: {
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12" data-md-ignore>
      <ActionCard className="lg:col-span-4" />
      <FormCard className="lg:col-span-4" />
      <OverlayCard className="lg:col-span-4" />
      <ConversationCard className="md:col-span-1 lg:col-span-5" />
      <FeedbackCard className="md:col-span-1 lg:col-span-7" />
      <TokenCard
        className="md:col-span-2 lg:col-span-12"
        swatches={swatches}
        typeScale={typeScale}
      />
    </div>
  );
}
