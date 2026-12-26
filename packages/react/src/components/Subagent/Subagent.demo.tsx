"use client";

import { Subagent } from "./Subagent";

export const DelegatedWork = () => (
  <div className="flex w-full max-w-lg flex-col gap-1">
    <Subagent
      title="审查鉴权中间件"
      status="running"
      meta="Explore 子 Agent · 4 次工具调用"
      defaultOpen
    >
      <p className="text-body-sm text-content-secondary">
        发现两处未校验的重定向处理器；下一步检查会话 cookie 轮换。
      </p>
    </Subagent>
    <Subagent title="复核重试分类" status="done" meta="Reviewer 子 Agent · 2 次工具调用">
      <p className="text-body-sm text-content-secondary">
        仅幂等请求会重试；分类与现有 helper 一致。
      </p>
    </Subagent>
    <Subagent title="起草更新日志条目" status="queued" meta="Docs 子 Agent" />
  </div>
);
