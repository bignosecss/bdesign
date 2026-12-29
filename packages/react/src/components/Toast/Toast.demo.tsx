"use client";

import { Button } from "../Button/Button";
import { ToastProvider, useToast } from "./Toast";

function ToastTrigger() {
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-3">
      <Button
        variant="tonal"
        onClick={() => toast.add({ title: "已保存", description: "项目设置已更新。" })}
      >
        显示通知
      </Button>
      <Button
        variant="text"
        onClick={() =>
          toast.add({
            title: "同步失败",
            description: "网络不可用，稍后会自动重试。",
            type: "error",
          })
        }
      >
        显示错误通知
      </Button>
      <Button
        variant="outlined"
        onClick={() => {
          for (let index = 1; index <= 5; index += 1) {
            toast.add({
              title: `通知 ${index}`,
              description: "连续触发，最多同时显示 3 条。",
            });
          }
        }}
      >
        连续显示 5 条
      </Button>
    </div>
  );
}

export const Basic = () => (
  <ToastProvider>
    <ToastTrigger />
  </ToastProvider>
);
