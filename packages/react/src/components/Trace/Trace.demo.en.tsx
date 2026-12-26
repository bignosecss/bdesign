"use client";

import { Trace } from "./Trace";

export const TraceSteps = () => (
  <div className="flex w-full max-w-md flex-col gap-1">
    <Trace title="Read the sync hook" status="done" meta="12 lines" defaultOpen>
      <p>
        The hook already tracks pending and failed states, so the failure banner can call its retry
        callback directly.
      </p>
    </Trace>
    <Trace title="Running the sync tests" status="running" meta="2 suites" />
    <Trace title="Waiting to update the changelog" status="queued" />
  </div>
);
