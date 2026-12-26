"use client";

import { Plan } from "./Plan";

export const PlanSteps = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <Plan
      label="Refactor steps"
      heading="Plan"
      summary="1 of 3 steps done"
      items={[
        { id: "read", title: "Read the sync hook", status: "done" },
        {
          id: "edit",
          title: "Add a retry button to the failure banner",
          description: "Reuse the existing retry callback.",
          status: "running",
        },
        { id: "test", title: "Run the sync tests", status: "queued" },
      ]}
    />
    <Plan
      label="Failed plan"
      heading="Plan"
      summary="1 of 2 steps done · 1 failed"
      defaultOpen
      items={[
        { id: "read", title: "Read the checkout settings", status: "done" },
        { id: "test", title: "Run the deploy check", status: "error" },
      ]}
    />
  </div>
);
