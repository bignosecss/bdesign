"use client";

import { Context } from "./Context";

export const ContextUsage = () => (
  <div className="flex w-full max-w-lg items-center justify-between gap-3">
    <p className="min-w-0 text-body-sm text-content-secondary">
      上下文用量放在 composer 工具栏的末尾。
    </p>
    <Context
      label="上下文用量"
      title="上下文"
      unit="tokens"
      usageLabel="上下文用量"
      breakdownLabel="Token 分类"
      used={42000}
      limit={128000}
      items={[
        { id: "system", label: "系统提示词", tokens: 4200 },
        { id: "tools", label: "工具", tokens: 6800 },
        { id: "messages", label: "消息", tokens: 25100 },
        { id: "attachments", label: "附件", tokens: 5900 },
      ]}
    />
  </div>
);
