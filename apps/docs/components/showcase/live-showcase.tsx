"use client";

import { Heading } from "@bdesign-react/Heading";
import { ActionCard } from "./action-card";
import { FeedbackCard } from "./feedback-card";
import { FormCard } from "./form-card";
import { OverlayCard } from "./overlay-card";
import { PromptComposerCard } from "./prompt-composer-card";
import { TokenCard, type TokenSwatch, type TypeSpecimen } from "./token-card";
import { WorkspaceCard } from "./workspace-card";

/**
 * Landing page showcase island: one playable prompt composer card beside the
 * component cards, laid out in two staggered columns on desktop. Composes only
 * bdesign components and the token data passed from the server, so the landing
 * page never imports the docs demo map or any component demo module.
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
    <div className="flex w-full flex-col gap-6">
      <Heading level={2} size="xl" id="showcase-title">
        {title}
      </Heading>
      <div data-md-ignore className="grid gap-4 xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <PromptComposerCard />
          <WorkspaceCard />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormCard />
            <OverlayCard />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FeedbackCard />
            <TokenCard swatches={swatches} typeScale={typeScale} />
          </div>
          <ActionCard />
        </div>
      </div>
    </div>
  );
}
