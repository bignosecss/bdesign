"use client";

import { StreamingText } from "./StreamingText";

export const Streaming = () => (
  <div className="flex w-full max-w-md flex-col gap-4">
    <StreamingText
      variant="fade"
      blocks={[
        "Based on your marketing meeting, I noticed that battery life is a major focus for the SEO team.",
        "Prompt volumes exceed 5,000 a week, so it is a good one to focus on.",
      ]}
    />
    <StreamingText variant="caret" text="I pulled the top 25 videos" streaming />
    <StreamingText variant="typewriter" text="I can help with that. Let me pull the numbers." />
    <StreamingText
      variant="blur-in"
      text="Battery life is the strongest angle, and it drives 40% of buyer questions."
      streaming
    />
    <StreamingText
      variant="markdown"
      segments={[
        { id: "lead", content: "The strongest angle is " },
        { id: "commit", content: "battery life", emphasis: true },
        { id: "tail", content: " — it drives 40% of buyer questions." },
      ]}
    />
  </div>
);
