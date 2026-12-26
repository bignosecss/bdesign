"use client";

import { useState } from "react";
import { Suggestion, type SuggestionItem } from "./Suggestion";

const ITEMS: SuggestionItem[] = [
  { id: "deploy", label: "Why is the deploy slow?", prompt: "Why is the checkout deploy slow?" },
  {
    id: "tests",
    label: "Run the sync tests",
    prompt: "Run the sync tests and summarize failures.",
  },
  { id: "emails", label: "Draft a launch email", prompt: "Draft a launch email from the brief." },
];

export const StarterPrompts = () => {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Suggestion
        label="Suggested prompts"
        title="Try a prompt"
        items={ITEMS}
        onSelect={(item) => setPicked(item.label)}
      />
      <p role="status" className="min-h-5 text-body-sm text-content-secondary">
        {picked ? `Picked: ${picked}` : "Pick a suggestion to start."}
      </p>
    </div>
  );
};
