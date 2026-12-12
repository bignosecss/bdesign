"use client";

import { Button } from "../Button/Button";
import { Toast } from "./Toast";

function ToastTrigger() {
  const toast = Toast.useToast();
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
    </div>
  );
}

export const Basic = () => (
  <Toast.Provider>
    <ToastTrigger />
  </Toast.Provider>
);
