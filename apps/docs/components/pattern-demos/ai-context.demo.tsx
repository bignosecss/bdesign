"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Context, type ContextBreakdownItem } from "@bdesign-react/Context";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const LIMIT = 128000;

const STAGES: { used: number; items: ContextBreakdownItem[] }[] = [
  {
    used: 42000,
    items: [
      { id: "system", label: "系统提示词", tokens: 4200 },
      { id: "tools", label: "工具", tokens: 6800 },
      { id: "messages", label: "消息", tokens: 25100 },
      { id: "attachments", label: "附件", tokens: 5900 },
    ],
  },
  {
    used: 97000,
    items: [
      { id: "system", label: "系统提示词", tokens: 4200 },
      { id: "tools", label: "工具", tokens: 6800 },
      { id: "messages", label: "消息", tokens: 74200 },
      { id: "attachments", label: "附件", tokens: 11800 },
    ],
  },
  {
    used: 31000,
    items: [
      { id: "system", label: "系统提示词", tokens: 4200 },
      { id: "tools", label: "工具", tokens: 6800 },
      { id: "summary", label: "压缩摘要", tokens: 14200 },
      { id: "messages", label: "最近对话", tokens: 5800 },
    ],
  },
];

const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1600 }];

export const ContextBudget = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = Math.min(controller.step, STAGES.length - 1);
  const stage = STAGES[step] ?? STAGES[0]!;
  const compacted = step >= 2;
  const streaming = step === 1 && !controller.reducedMotion;

  return (
    <ScenarioStage slug="context" title="上下文" controller={controller}>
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
                toolbarEnd={
                  <Context
                    label="上下文用量"
                    title="上下文"
                    used={stage.used}
                    limit={LIMIT}
                    items={stage.items}
                    usageLabel="上下文用量"
                    breakdownLabel="Token 分类"
                  />
                }
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="上下文对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>为什么结账部署这么慢？</Bubble>
            </Message>
            <Message from="assistant" label="助手回答">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={
                    compacted ? "已压缩对话摘要" : step >= 1 ? "已比较部署日志" : "正在读取部署日志"
                  }
                  status={step === 0 ? "running" : "done"}
                  meta={compacted ? `已用 ${contextPercent(stage.used)}%` : undefined}
                />
                {step >= 1 ? (
                  <Markdown flash streaming={streaming} caret={false}>
                    {
                      "变慢始于 **14:05 的部署**，它从头重建了结账缓存。\n\n冷启动把 `p95` 从 2.1 s 推到 6.8 s。"
                    }
                  </Markdown>
                ) : null}
              </div>
            </Message>
            {step >= 1 ? (
              <Message from="user">
                <Bubble>比较最慢的两次部署。</Bubble>
              </Message>
            ) : null}
            {step >= 2 ? (
              <Message from="assistant" label="压缩后的上下文">
                <div className="flex w-full flex-col gap-2">
                  <Markdown>{"14:05 与 13:40 的部署都在锁文件变化后重建了缓存。"}</Markdown>
                </div>
              </Message>
            ) : null}
            {compacted ? (
              <Message from="system">较早的对话已压缩为摘要，为下一个问题腾出上下文空间。</Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

function contextPercent(used: number) {
  return Math.min(100, Math.max(0, Math.round((used / LIMIT) * 100)));
}
