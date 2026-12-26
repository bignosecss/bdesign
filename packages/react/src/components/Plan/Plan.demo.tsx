"use client";

import { Plan } from "./Plan";

export const PlanSteps = () => (
  <div className="flex w-full max-w-md flex-col gap-2">
    <Plan
      label="重构步骤"
      heading="计划"
      summary="已完成 1/3 步"
      items={[
        { id: "read", title: "读取同步 Hook", status: "done" },
        {
          id: "edit",
          title: "在失败提示条上添加重试按钮",
          description: "复用现有的重试回调。",
          status: "running",
        },
        { id: "test", title: "运行同步测试", status: "queued" },
      ]}
    />
    <Plan
      label="失败的计划"
      heading="计划"
      summary="已完成 1/2 步 · 1 步失败"
      defaultOpen
      items={[
        { id: "read", title: "读取结账配置", status: "done" },
        { id: "test", title: "运行部署检查", status: "error" },
      ]}
    />
  </div>
);
