"use client";

import { useState } from "react";
import { Reasoning } from "./Reasoning";

export const ReasoningSteps = () => {
  const [open, setOpen] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col gap-1">
      <Reasoning
        title="正在思考修复方案"
        status="thinking"
        preview={"识别失败提示条的同步状态。"}
        open={open}
        onOpenChange={setOpen}
        steps={[
          { id: "hook", text: "失败提示条已经拿到同步失败状态。" },
          { id: "retry", text: "Hook 已经暴露重试回调，可以直接复用。" },
        ]}
      />
      <Reasoning
        title={"已思考 3\u00a0秒"}
        status="done"
        preview={"复用现有的重试回调。"}
        defaultOpen
        steps={[
          { id: "reuse", text: "复用现有的重试回调，不新增请求状态。" },
          { id: "test", text: "补一条点击路径测试。" },
        ]}
      />
    </div>
  );
};
