"use client";

import { TestResults } from "./TestResults";

export const TestRun = () => (
  <div className="w-full max-w-lg">
    <TestResults
      label="同步测试套件"
      heading="同步测试"
      summary="2 通过 · 1 失败 · 1 跳过"
      labels={{
        passed: "通过",
        failed: "失败",
        skipped: "跳过",
        running: "运行中",
        queued: "等待",
      }}
      items={[
        { id: "retry", name: "重试失败的同步", status: "passed", duration: "8ms" },
        {
          id: "banner",
          name: "渲染同步提示条",
          status: "failed",
          duration: "14ms",
          failure: "预期重试按钮显示“已保存”\n实际显示“同步失败”",
        },
        { id: "empty", name: "空闲时隐藏提示条", status: "skipped" },
        { id: "queue", name: "排队后续消息", status: "running" },
      ]}
    />
  </div>
);
