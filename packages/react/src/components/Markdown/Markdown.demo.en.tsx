"use client";

import { Markdown } from "./Markdown";

const ANSWER = [
  "## **Strongest angle**",
  "",
  "Battery life[1](citation:battery) is the **strongest angle**; about 40% of buyer questions are about it.",
  "",
  "- Cold-weather range",
  "- Real charge length",
  "",
  "> The data comes from the top 25 cited videos.",
  "",
  "| Metric | Value |",
  "| --- | --- |",
  "| **Buyer questions** | 40% |",
  "",
  "See the [buyer guide](https://wrenfield.com/battery-guide) or run `pnpm research`.",
  "",
  "```ts",
  'const angle = "battery life";',
  "```",
].join("\n");

const CITATIONS = {
  battery: {
    label: "Source 1: wrenfield.com",
    domain: "wrenfield.com",
    title: "E-bike battery life and health: the 2026 buyer guide",
  },
};

export const Answer = () => (
  <div className="w-full max-w-lg">
    <Markdown citations={CITATIONS}>{ANSWER}</Markdown>
  </div>
);

export const StreamingAnswer = () => (
  <div className="w-full max-w-lg">
    <Markdown citations={CITATIONS} streaming flash>
      {"Battery life[1](citation:battery) is the **strongest angle**."}
    </Markdown>
  </div>
);
