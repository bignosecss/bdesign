"use client";

import { useState } from "react";
import { ModelSelector } from "./ModelSelector";

const MODELS = [
  { id: "wrenfield-2", label: "Wrenfield 2" },
  { id: "wrenfield-1", label: "Wrenfield 1" },
];

const EFFORTS = [
  { id: "low", label: "低" },
  { id: "medium", label: "中" },
  { id: "high", label: "高" },
];

export const ModelAndEffort = () => {
  const [model, setModel] = useState("wrenfield-2");
  const [effort, setEffort] = useState("medium");
  const modelName = MODELS.find((option) => option.id === model)?.label ?? model;
  const effortName = EFFORTS.find((option) => option.id === effort)?.label ?? effort;

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-2">
      <ModelSelector
        label="模型与强度"
        modelLabel="模型"
        effortLabel="推理强度"
        models={MODELS}
        model={model}
        onModelChange={setModel}
        efforts={EFFORTS}
        effort={effort}
        onEffortChange={setEffort}
      />
      <p role="status" className="text-body-sm text-content-secondary">
        当前：{modelName} · {effortName}
      </p>
    </div>
  );
};
