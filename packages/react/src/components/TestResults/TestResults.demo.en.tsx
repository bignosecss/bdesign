"use client";

import { TestResults } from "./TestResults";

export const TestRun = () => (
  <div className="w-full max-w-lg">
    <TestResults
      label="Sync test suite"
      heading="Sync tests"
      summary="2 passed · 1 failed · 1 skipped"
      items={[
        { id: "retry", name: "retries a failed sync", status: "passed", duration: "8ms" },
        {
          id: "banner",
          name: "renders a sync banner",
          status: "failed",
          duration: "14ms",
          failure: "Expected the retry button to say “Saved”\nReceived “Sync failed”",
        },
        { id: "empty", name: "hides the banner when idle", status: "skipped" },
        { id: "queue", name: "queues a follow-up", status: "running" },
      ]}
    />
  </div>
);
