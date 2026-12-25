"use client";

import { ChatCitation } from "./ChatCitation";

export const Citations = () => (
  <p className="max-w-md text-body-sm leading-6 text-content-primary">
    Battery life{" "}
    <ChatCitation
      label="Source 1: wrenfield.com"
      domain="wrenfield.com"
      title="E-bike battery life and health: the 2026 buyer guide"
    >
      1
    </ChatCitation>{" "}
    is the strongest angle for Wrenfield.
  </p>
);
