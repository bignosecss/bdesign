"use client";

import { InlineCitation } from "./InlineCitation";

export const Citations = () => (
  <p className="w-full max-w-md text-body-md text-content-primary">
    Battery life{" "}
    <InlineCitation
      label="Source 1: wrenfield.com"
      domain="wrenfield.com"
      title="E-bike battery life and health: the 2026 buyer guide"
    >
      1
    </InlineCitation>{" "}
    is the strongest angle for Wrenfield.
  </p>
);
