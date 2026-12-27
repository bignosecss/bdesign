"use client";

import { useState } from "react";
import { PermissionMode, type PermissionModeId, type PermissionModeOption } from "./PermissionMode";

const MODES: PermissionModeOption[] = [
  {
    id: "approval-required",
    label: "需审批",
    description: "执行命令或修改文件前先询问。",
  },
  {
    id: "auto-accept-edits",
    label: "自动接受改动",
    description: "自动允许文件改动，其他动作仍先询问。",
  },
  {
    id: "auto",
    label: "自动",
    description: "受支持的提供方自动批准常规动作，其余情况仍会询问。",
  },
  {
    id: "full-access",
    label: "完全访问",
    description: "执行命令和改动文件都不再弹出确认。",
  },
];

export const ModeSelector = () => {
  const [mode, setMode] = useState<PermissionModeId>("approval-required");
  const current = MODES.find((option) => option.id === mode) ?? MODES[0];

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-2">
      <PermissionMode
        label="权限模式"
        title="权限"
        modes={MODES}
        mode={mode}
        onModeChange={setMode}
      />
      <p role="status" className="text-body-sm text-content-secondary">
        当前模式：{current?.label}
      </p>
    </div>
  );
};
