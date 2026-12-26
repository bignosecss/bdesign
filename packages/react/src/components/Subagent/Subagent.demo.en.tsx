"use client";

import { Subagent } from "./Subagent";

export const DelegatedWork = () => (
  <div className="flex w-full max-w-lg flex-col gap-1">
    <Subagent
      title="Audit the auth middleware"
      status="running"
      meta="Explore agent · 4 tool calls"
      defaultOpen
    >
      <p className="text-body-sm text-content-secondary">
        Found two unchecked redirect handlers; checking the session cookie rotation next.
      </p>
    </Subagent>
    <Subagent
      title="Review retry classification"
      status="done"
      meta="Reviewer agent · 2 tool calls"
    >
      <p className="text-body-sm text-content-secondary">
        Retries only idempotent requests; the classification matches the existing helper.
      </p>
    </Subagent>
    <Subagent title="Draft the changelog entry" status="queued" meta="Docs agent" />
  </div>
);
