"use client";

import { Trace } from "./Trace";

export const TraceSteps = () => (
  <div className="flex w-full max-w-md flex-col gap-1">
    <Trace title="已读取同步 Hook" status="done" meta="12 行" defaultOpen>
      <p>Hook 已经维护 pending 与 failed 状态，失败提示条可以直接调用重试回调。</p>
    </Trace>
    <Trace title="正在运行同步测试" status="running" meta="2 个套件" />
    <Trace title="等待更新更新日志" status="queued" />
  </div>
);
