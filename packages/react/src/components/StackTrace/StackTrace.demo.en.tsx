"use client";

import { StackTrace, type StackFrame } from "./StackTrace";

const FRAMES: StackFrame[] = [
  { function: "retrySync", file: "src/lib/sync.ts", line: 42, column: 18 },
  { function: "runSync", file: "src/app.ts", line: 12, column: 5 },
  { function: "main", file: "src/main.ts", line: 4, column: 1 },
];

export const ErrorFrames = () => (
  <div className="w-full max-w-lg">
    <StackTrace
      label="Stack trace for sync"
      error="TypeError: Cannot read properties of undefined (reading 'sync')"
      frames={FRAMES}
    />
  </div>
);
