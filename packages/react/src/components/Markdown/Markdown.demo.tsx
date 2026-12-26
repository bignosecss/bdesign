"use client";

import { Markdown } from "./Markdown";

const ANSWER = [
  "## **最强卖点**",
  "",
  "电池续航[1](citation:battery)是**最有说服力的角度**，约 40% 的买家问题都围绕它。",
  "",
  "- 寒冷天气下的续航",
  "- 一次充电的真实时长",
  "",
  "> 数据来自被引用最多的 25 个视频。",
  "",
  "| 指标 | 数值 |",
  "| --- | --- |",
  "| **买家问题占比** | 40% |",
  "",
  "查看 [买家指南](https://wrenfield.com/battery-guide) 或运行 `pnpm research`。",
  "",
  "```ts",
  'const angle = "电池续航";',
  "```",
].join("\n");

const CITATIONS = {
  battery: {
    label: "来源 1：wrenfield.com",
    domain: "wrenfield.com",
    title: "2026 年电动车电池续航与健康买家指南",
  },
};

export const Answer = () => (
  <div className="w-full max-w-lg">
    <Markdown
      citations={CITATIONS}
      codeLabels={{ copy: "复制代码", copied: "已复制", failed: "复制失败", ariaLabel: "复制代码" }}
    >
      {ANSWER}
    </Markdown>
  </div>
);

export const StreamingAnswer = () => (
  <div className="w-full max-w-lg">
    <Markdown citations={CITATIONS} streaming flash>
      {"电池续航[1](citation:battery)是**最有说服力的角度**。"}
    </Markdown>
  </div>
);
