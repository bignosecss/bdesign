"use client";

import { Heading } from "@bdesign-react/Heading";
import { ActionCard } from "./action-card";
import { ConversationCard } from "./conversation-card";
import { FeedbackCard } from "./feedback-card";
import { FormCard } from "./form-card";
import { OverlayCard } from "./overlay-card";
import { TokenCard, type TokenSwatch, type TypeSpecimen } from "./token-card";

/**
 * Landing page showcase island: the six live component demos in one uniform
 * three-column preview gallery. Composes only bdesign components and the
 * token data passed from the server, so the landing page never imports the
 * docs demo map or any component demo module.
 */
export function LiveShowcase({
  title,
  swatches,
  typeScale,
}: {
  title: string;
  swatches: TokenSwatch[];
  typeScale: TypeSpecimen[];
}) {
  return (
    <div className="mx-auto flex w-full max-w-[76rem] flex-col gap-6">
      <Heading level={2} size="xl" id="showcase-title">
        {title}
      </Heading>
      <div data-md-ignore className="grid gap-4 sm:auto-rows-fr sm:grid-cols-2 lg:grid-cols-3">
        <ActionCard />
        <FormCard />
        <OverlayCard />
        <ConversationCard />
        <FeedbackCard />
        <TokenCard swatches={swatches} typeScale={typeScale} />
      </div>
    </div>
  );
}
