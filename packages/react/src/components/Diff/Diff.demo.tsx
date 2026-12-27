"use client";

import { Diff, type DiffLine } from "./Diff";

const LINES: DiffLine[] = [
  { type: "context", oldLine: 18, newLine: 18, content: "export function sync() {" },
  { type: "removed", oldLine: 19, content: "  return fetch(url);" },
  { type: "added", newLine: 19, content: "  return fetch(url, { retry: 2 });" },
  { type: "context", oldLine: 20, newLine: 20, content: "}" },
];

export const UnifiedDiff = () => (
  <div className="w-full max-w-lg">
    <Diff
      label="src/sync.ts 的改动"
      path="src/sync.ts"
      meta="+1 −1"
      lines={LINES}
      labels={{ added: "新增", removed: "删除" }}
    />
  </div>
);
