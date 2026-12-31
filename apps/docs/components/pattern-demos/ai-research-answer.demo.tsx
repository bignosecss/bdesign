"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Sources } from "@bdesign-react/Sources";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { WorkLog } from "@bdesign-react/WorkLog";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const ResearchAnswer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const stepsDone = step >= 4;
  const answerComplete = step >= TRANSITIONS.length;
  const doneCount = stepsDone ? TOTAL_STEPS : Math.max(0, step - 1);
  const items: ToolTimelineItem[] = STEP_TITLES.map((titles, index) => {
    const status: NonNullable<ToolTimelineItem["status"]> =
      index < doneCount ? "done" : step >= 1 && index === doneCount ? "running" : "queued";
    return { id: STEP_IDS[index] ?? `step-${index}`, title: titles[status], status };
  });
  const heading = stepsDone
    ? "已完成 3 步研究"
    : `正在执行第 ${Math.min(Math.max(step, 1), TOTAL_STEPS)}/3 步`;

  return (
    <ScenarioStage slug="research-answer" title="研究并回答" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="消息"
                placeholder="继续提问…"
                submitLabel="发送"
                stopLabel="停止生成"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="研究对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user" label="用户消息">
              <Bubble>结账部署为什么这么慢？</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="研究进度">
                <WorkLog
                  status={stepsDone ? "done" : "running"}
                  title={heading}
                  announcement={stepsDone ? "研究完成" : "正在研究"}
                  className="max-w-md"
                >
                  <ToolTimeline label="研究步骤" items={items} />
                </WorkLog>
              </Message>
            ) : null}
            {step >= 4 ? (
              <Message from="assistant" label="助手回答">
                <div className="flex w-full flex-col gap-2">
                  <Markdown
                    citations={CITATIONS}
                    streaming={!answerComplete && !controller.reducedMotion}
                    flash
                    codeLabels={{
                      copy: "复制代码",
                      copied: "已复制",
                      failed: "复制失败",
                      ariaLabel: "复制代码",
                    }}
                  >
                    {answerComplete ? ANSWER_FULL : ANSWER_LEAD}
                  </Markdown>
                  {answerComplete ? (
                    <Sources
                      heading="来源"
                      summary="1 个来源"
                      label="引用来源"
                      items={[
                        {
                          id: "deploy-timings",
                          title: "2026 年 11 月结账部署耗时记录",
                          domain: "wrenfield.com",
                          href: "https://wrenfield.com/engineering/checkout-deploy-timings",
                        },
                      ]}
                    />
                  ) : null}
                </div>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TOTAL_STEPS = 3;
const TRANSITIONS = [
  { delay: 500 },
  { delay: 800 },
  { delay: 800 },
  { delay: 800 },
  { delay: 700 },
];
const STEP_IDS = ["logs", "deploys", "changes"];
const STEP_TITLES = [
  { queued: "搜索构建日志", running: "正在搜索构建日志", done: "已搜索构建日志" },
  { queued: "读取部署历史", running: "正在读取部署历史", done: "已读取部署历史" },
  { queued: "检查最近变更", running: "正在检查最近变更", done: "已检查最近变更" },
] as const;

const ANSWER_BODY = "变慢是从 **14:05 那次部署**[1][source-1] 开始的，它从头重建了结账缓存。";
const ANSWER_LEAD = [ANSWER_BODY, "", "[source-1]: citation:source-1"].join("\n");
const ANSWER_FULL = [
  ANSWER_BODY,
  "",
  "- 冷启动把结账 `p95` 从 2.1\u00a0秒推到 6.8\u00a0秒",
  "- 下一次部署可以跳过重建：",
  "",
  "```bash",
  "npm run deploy -- --warm-cache",
  "```",
  "",
  "[source-1]: citation:source-1",
].join("\n");

const CITATIONS = {
  "source-1": {
    label: "来源 1：wrenfield.com",
    domain: "wrenfield.com",
    title: "2026 年 11 月结账部署耗时记录",
  },
};
