"use client";

import { Terminal } from "./Terminal";

export const TerminalRuns = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Terminal
      label="Test run"
      command="pnpm test src/sync"
      status="running"
      streaming
      output={"RUN  v3.2.4 /app\n✓ retries a failed sync"}
    />
    <Terminal label="Build command" command="pnpm build" status="done" output={"✓ built in 1.2s"} />
  </div>
);
