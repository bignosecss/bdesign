"use client";

import { Chat } from "@bdesign-react/Chat";
import { InlineCitation } from "@bdesign-react/InlineCitation";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { StreamingText } from "@bdesign-react/StreamingText";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const ResearchAnswer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const doneCount = step >= TRANSITIONS.length ? TOTAL_STEPS : Math.max(0, step - 1);
  const items: ToolTimelineItem[] = STEP_TITLES.map((titles, index) => {
    const status: NonNullable<ToolTimelineItem["status"]> =
      index < doneCount ? "done" : step >= 1 && index === doneCount ? "running" : "queued";
    return { id: STEP_IDS[index] ?? `step-${index}`, title: titles[status], status };
  });
  const heading =
    step >= TRANSITIONS.length
      ? "已完成 3 步研究"
      : `正在执行第 ${Math.min(Math.max(step, 1), TRANSITIONS.length)}/3 步`;
  const statusLabel =
    step >= TRANSITIONS.length
      ? "研究完成"
      : step === 1
        ? "正在研究结账部署…"
        : step === 2
          ? "正在读取部署历史…"
          : "正在检查最近变更…";

  return (
    <ScenarioStage slug="research-answer" title="研究并回答" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="研究对话"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user" label="用户消息">
              结账部署为什么这么慢？
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="研究进度">
                <div className="flex w-full flex-col gap-3">
                  <StatusIndicator
                    variant={step === 1 && !controller.reducedMotion ? "shimmer" : "phase"}
                    label={statusLabel}
                    state={step >= TRANSITIONS.length ? "done" : "working"}
                  />
                  <ToolTimeline
                    label="研究步骤"
                    heading={heading}
                    className="max-w-72"
                    items={items}
                  />
                </div>
              </Message>
            ) : null}
            {step >= TRANSITIONS.length ? (
              <Message from="assistant" label="助手回答">
                <StreamingText
                  variant="markdown"
                  segments={[
                    { id: "lead", content: "变慢是从 " },
                    { id: "claim", content: "14:05 那次部署", emphasis: true },
                    { id: "body", content: " 开始的，它从头重建了结账缓存。" },
                    {
                      id: "source",
                      content: (
                        <InlineCitation
                          label="来源 1：wrenfield.com"
                          domain="wrenfield.com"
                          title="2026 年 11 月结账部署耗时记录"
                        >
                          1
                        </InlineCitation>
                      ),
                    },
                  ]}
                />
              </Message>
            ) : null}
          </MessageScroller>
          <PromptInput
            label="消息"
            placeholder="继续提问…"
            submitLabel="发送"
            stopLabel="停止生成"
            value={value}
            onValueChange={setValue}
            onSubmit={() => setValue("")}
          />
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TOTAL_STEPS = 3;
const TRANSITIONS = [{ delay: 500 }, { delay: 800 }, { delay: 800 }, { delay: 800 }];
const STEP_IDS = ["logs", "deploys", "changes"];
const STEP_TITLES = [
  { queued: "搜索构建日志", running: "正在搜索构建日志", done: "已搜索构建日志" },
  { queued: "读取部署历史", running: "正在读取部署历史", done: "已读取部署历史" },
  { queued: "检查最近变更", running: "正在检查最近变更", done: "已检查最近变更" },
] as const;
