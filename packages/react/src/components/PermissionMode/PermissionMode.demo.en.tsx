"use client";

import { useState } from "react";
import { PermissionMode, type PermissionModeId, type PermissionModeOption } from "./PermissionMode";

const MODES: PermissionModeOption[] = [
  {
    id: "approval-required",
    label: "Supervised",
    description: "Ask before commands and file changes.",
  },
  {
    id: "auto-accept-edits",
    label: "Auto-accept edits",
    description: "Auto-approve edits, ask before other actions.",
  },
  {
    id: "auto",
    label: "Auto",
    description: "Supported providers approve routine actions; others still ask.",
  },
  {
    id: "full-access",
    label: "Full access",
    description: "Allow commands and edits without prompts.",
  },
];

export const ModeSelector = () => {
  const [mode, setMode] = useState<PermissionModeId>("approval-required");
  const current = MODES.find((option) => option.id === mode) ?? MODES[0];

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-2">
      <PermissionMode label="Permission mode" modes={MODES} mode={mode} onModeChange={setMode} />
      <p role="status" className="text-body-sm text-content-secondary">
        Current mode: {current?.label}
      </p>
    </div>
  );
};
