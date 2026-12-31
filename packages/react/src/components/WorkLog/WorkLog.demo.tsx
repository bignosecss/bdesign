"use client";

import { Reasoning } from "../Reasoning/Reasoning";
import { ToolCall } from "../ToolCall/ToolCall";
import { WorkLog } from "./WorkLog";

const ReasoningRows = () => (
  <>
    <Reasoning
      title="思考"
      preview="先确认 API 当前的分页与错误码约定。"
      status="done"
      streaming={false}
      steps={[
        { id: "paging", text: "分页沿用 cursor，不新增 offset 参数。" },
        { id: "error", text: "错误格式沿用 problem+json，429 必须带 Retry-After。" },
      ]}
    />
    <ToolCall title="读取" summary="docs/api-reference.md" meta="142 行" status="done">
      <p>GET /v2/sessions?limit=50&amp;cursor=…</p>
    </ToolCall>
    <Reasoning
      title="思考"
      preview="限流重试可以复用现有的 backoff 工具。"
      status="done"
      streaming={false}
    >
      复用 src/retry.ts 的指数退避，只补充 429 的 Retry-After 分支。
    </Reasoning>
  </>
);

export const WorkLogStates = () => (
  <div className="flex w-full max-w-lg flex-col gap-4">
    <WorkLog
      status="running"
      title="正在运行 pnpm test src/retry"
      meta="用时 2 秒"
      announcement="开始处理"
    >
      <ReasoningRows />
    </WorkLog>
    <WorkLog status="done" title="已完成，用时 3 秒" meta="3 段思考 · 5 个工具">
      <ReasoningRows />
    </WorkLog>
    <WorkLog status="error" title="处理失败，用时 2 秒" meta="3 段思考 · 5 个工具">
      <ReasoningRows />
      <ToolCall
        title="运行"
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
    <WorkLog status="stopped" title="已停止，用时 2 秒" meta="3 段思考 · 5 个工具">
      <ReasoningRows />
    </WorkLog>
  </div>
);
