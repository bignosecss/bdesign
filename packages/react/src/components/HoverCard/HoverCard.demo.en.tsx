"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { HoverCard } from "./HoverCard";

export const Basic = () => (
  <div className="flex items-center gap-3">
    <HoverCard>
      <HoverCard.Trigger render={<Button variant="outlined" />}>View definition</HoverCard.Trigger>
      <HoverCard.Content className="w-72 p-3">
        <p className="text-label-sm text-content-primary">HoverCard</p>
        <p className="mt-1 text-body-sm text-content-secondary">
          Shows supporting information on hover or focus; the pointer can move into the card to keep
          reading or use its links and buttons.
        </p>
      </HoverCard.Content>
    </HoverCard>
    <span className="text-body-sm text-content-secondary">
      Hover or focus to view the definition
    </span>
  </div>
);

export const Interactive = () => {
  const [follows, setFollows] = useState(0);
  return (
    <div className="flex items-center gap-3">
      <HoverCard>
        <HoverCard.Trigger render={<Button variant="tonal" />}>View contributors</HoverCard.Trigger>
        <HoverCard.Content side="bottom" align="start" sideOffset={8} className="w-72 p-3">
          <p className="text-label-sm text-content-primary">wrenfield</p>
          <p className="mt-1 text-body-sm text-content-secondary">
            Maintains bdesign&apos;s token pipeline and docs site; recently contributed 12
            components.
          </p>
          <Button
            variant="text"
            size="sm"
            className="mt-2"
            onClick={() => setFollows((count) => count + 1)}
          >
            Follow ({follows})
          </Button>
        </HoverCard.Content>
      </HoverCard>
      <span className="text-body-sm text-content-secondary">Followed {follows} times</span>
    </div>
  );
};
