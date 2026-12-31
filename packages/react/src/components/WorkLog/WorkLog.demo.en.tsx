"use client";

import { Reasoning } from "../Reasoning/Reasoning";
import { ToolCall } from "../ToolCall/ToolCall";
import { WorkLog } from "./WorkLog";

const ReasoningRows = () => (
  <>
    <Reasoning
      title="Thought"
      preview="Check the API's current paging and error conventions first."
      status="done"
      streaming={false}
      steps={[
        { id: "paging", text: "Keep cursor paging and do not add an offset parameter." },
        { id: "error", text: "Keep problem+json errors; 429 responses include Retry-After." },
      ]}
    />
    <ToolCall title="Read" summary="docs/api-reference.md" meta="142 lines" status="done">
      <p>GET /v2/sessions?limit=50&amp;cursor=…</p>
    </ToolCall>
    <Reasoning
      title="Thought"
      preview="Rate-limit retries can reuse the existing backoff helper."
      status="done"
      streaming={false}
    >
      Reuse exponential backoff from src/retry.ts and add only the 429 Retry-After branch.
    </Reasoning>
  </>
);

export const WorkLogStates = () => (
  <div className="flex w-full max-w-lg flex-col gap-4">
    <WorkLog
      status="running"
      title="Running pnpm test src/retry"
      meta="2s elapsed"
      announcement="Work started"
    >
      <ReasoningRows />
    </WorkLog>
    <WorkLog status="done" title="Worked for 3s" meta="3 thoughts · 5 tools">
      <ReasoningRows />
    </WorkLog>
    <WorkLog status="error" title="Failed after 2s" meta="3 thoughts · 5 tools">
      <ReasoningRows />
      <ToolCall
        title="Run"
        summary="pnpm test src/retry"
        meta="1 failed"
        status="error"
        defaultOpen
      >
        <pre className="font-mono text-body-sm whitespace-pre-wrap">
          Expected 2 retries, received 3
        </pre>
      </ToolCall>
    </WorkLog>
    <WorkLog status="stopped" title="Stopped after 2s" meta="3 thoughts · 5 tools">
      <ReasoningRows />
    </WorkLog>
  </div>
);
