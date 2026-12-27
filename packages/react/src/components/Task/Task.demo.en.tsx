"use client";

import { Task } from "./Task";

export const RefactorChecklist = () => (
  <div className="w-full max-w-lg">
    <Task
      label="Refactor tasks"
      heading="Refactor sync pipeline"
      items={[
        { id: "read", title: "Read the sync helper", status: "done", file: "src/lib/sync.ts" },
        {
          id: "retry",
          title: "Route fetches through retry",
          status: "done",
          file: "src/lib/sync.ts",
        },
        {
          id: "hook",
          title: "Update the sync hook",
          status: "running",
          file: "src/hooks/useSync.ts",
          meta: "1 file",
        },
        {
          id: "test",
          title: "Add a regression test",
          status: "queued",
          file: "src/lib/sync.test.ts",
        },
      ]}
    />
  </div>
);
