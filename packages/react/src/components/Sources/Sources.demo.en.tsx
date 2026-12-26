"use client";

import { InlineCitation } from "../InlineCitation/InlineCitation";
import { Sources } from "./Sources";

export const CitedSources = () => (
  <div className="flex w-full max-w-md flex-col gap-4">
    <p className="text-body-sm leading-6 text-content-primary">
      Cold-weather range{" "}
      <InlineCitation
        label="Source 1: wrenfield.com"
        domain="wrenfield.com"
        title="E-bike battery life and health"
      >
        1
      </InlineCitation>{" "}
      is the strongest angle;{" "}
      <InlineCitation
        label="Source 2: ebike-review.com"
        domain="ebike-review.com"
        title="Cold-weather range test"
      >
        2
      </InlineCitation>{" "}
      covers winter riding.
    </p>
    <Sources
      heading="Sources"
      label="Cited sources"
      items={[
        {
          id: "wrenfield",
          title: "E-bike battery life and health: the 2026 buyer guide",
          domain: "wrenfield.com",
          href: "https://wrenfield.com/battery-guide",
        },
        {
          id: "review",
          title: "Cold-weather range test",
          domain: "ebike-review.com",
          href: "https://ebike-review.com/cold-weather-range",
        },
      ]}
    />
  </div>
);
