"use client";

import { Task } from "./Task";

export const RefactorChecklist = () => (
  <div className="w-full max-w-lg">
    <Task
      label="重构任务"
      heading="重构同步管线"
      summary="已完成 2 / 4 项"
      items={[
        { id: "read", title: "阅读同步 helper", status: "done", file: "src/lib/sync.ts" },
        { id: "retry", title: "让请求走重试 helper", status: "done", file: "src/lib/sync.ts" },
        {
          id: "hook",
          title: "更新同步 hook",
          status: "running",
          file: "src/hooks/useSync.ts",
          meta: "1 个文件",
        },
        { id: "test", title: "补充回归测试", status: "queued", file: "src/lib/sync.test.ts" },
      ]}
    />
  </div>
);
