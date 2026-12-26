"use client";

import { Terminal } from "./Terminal";

export const TerminalRuns = () => (
  <div className="flex w-full max-w-md flex-col gap-3">
    <Terminal
      label="测试运行"
      title="终端"
      command="pnpm test src/sync"
      status="running"
      streaming
      output={"RUN  v3.2.4 /app\n✓ 重试失败的同步"}
      labels={{
        copy: "复制命令",
        copied: "已复制",
        failed: "复制失败",
        ariaLabel: "复制命令",
        status: { queued: "等待", running: "运行中", done: "已完成", error: "失败" },
      }}
    />
    <Terminal
      label="构建命令"
      title="终端"
      command="pnpm build"
      status="done"
      output={"✓ 1.2\u00a0秒内完成构建"}
      labels={{
        copy: "复制命令",
        copied: "已复制",
        failed: "复制失败",
        ariaLabel: "复制命令",
        status: { queued: "等待", running: "运行中", done: "已完成", error: "失败" },
      }}
    />
  </div>
);
