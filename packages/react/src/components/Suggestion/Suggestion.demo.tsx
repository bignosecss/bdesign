"use client";

import { useState } from "react";
import { Suggestion, type SuggestionItem } from "./Suggestion";

const ITEMS: SuggestionItem[] = [
  { id: "deploy", label: "为什么部署这么慢？", prompt: "为什么结账部署这么慢？" },
  { id: "tests", label: "运行同步测试", prompt: "运行同步测试并总结失败项。" },
  { id: "emails", label: "起草发布邮件", prompt: "根据 brief 起草发布邮件。" },
];

export const StarterPrompts = () => {
  const [picked, setPicked] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Suggestion
        label="建议提示词"
        title="试试这些提示"
        items={ITEMS}
        onSelect={(item) => setPicked(item.label)}
      />
      <p role="status" className="min-h-5 text-body-sm text-content-secondary">
        {picked ? `已选择：${picked}` : "选择一条建议开始。"}
      </p>
    </div>
  );
};
