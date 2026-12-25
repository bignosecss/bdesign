"use client";

import { Chat } from "@bdesign-react/Chat";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { StreamingText } from "@bdesign-react/StreamingText";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const FailureAndRetry = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [retryRequested, setRetryRequested] = useState(false);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const failed = step === 2 && !retryRequested;
  const retrying = !finished && (step === 3 || (step === 2 && retryRequested));

  useEffect(() => {
    setRetryRequested(false);
  }, [controller.run]);
  const items: ToolTimelineItem[] = [
    {
      id: "read",
      title: "已读取更新日志",
      status: step >= 1 ? "done" : "queued",
    },
    {
      id: "notes",
      title: failed ? "未能生成发布说明" : finished ? "已生成发布说明" : "正在生成发布说明",
      status: failed ? "error" : step >= 1 && !finished ? "running" : finished ? "done" : "queued",
    },
  ];
  const heading = failed
    ? "2 步后失败"
    : retrying
      ? "正在重试第 2/2 步"
      : finished
        ? "2 步完成"
        : "正在执行第 2/2 步";
  const statusLabel = failed
    ? "同步失败"
    : retrying
      ? "正在重试发布说明…"
      : finished
        ? "已同步更新日志"
        : "正在同步更新日志…";

  const retry = () => {
    if (controller.gate !== "retry") return;
    setRetryRequested(true);
    controller.resolveGate();
  };

  return (
    <ScenarioStage slug="failure-retry" title="失败与重试" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="重试对话"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user" label="用户消息">
              同步更新日志并起草发布说明。
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="同步进度">
                <div className="flex w-full flex-col gap-3">
                  <StatusIndicator
                    variant="phase"
                    label={statusLabel}
                    state={failed ? "error" : finished ? "done" : "working"}
                  />
                  <ToolTimeline
                    label="同步步骤"
                    heading={heading}
                    className="max-w-72"
                    items={items}
                  />
                </div>
              </Message>
            ) : null}
            {failed ? (
              <Message
                from="assistant"
                label="助手消息"
                state="error"
                onRetry={retry}
                retryLabel="重试"
                errorLabel="回复失败"
              >
                {PARTIAL_TEXT}
              </Message>
            ) : null}
            {retrying ? (
              <Message from="assistant" label="助手消息" state="streaming">
                <div className="flex flex-col gap-1.5">
                  <span>{PARTIAL_TEXT}</span>
                  {controller.reducedMotion ? (
                    <StreamingText variant="fade" blocks={[RESUME_TEXT]} />
                  ) : (
                    <StreamingText variant="typewriter" text={RESUME_TEXT} />
                  )}
                </div>
              </Message>
            ) : null}
            {finished ? (
              <Message from="assistant" label="助手消息">
                <StreamingText variant="fade" blocks={FINAL_BLOCKS} />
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

const TRANSITIONS = [{ delay: 600 }, { delay: 900, gate: "retry" }, { delay: 700 }, { delay: 900 }];

const PARTIAL_TEXT = "我找到了 v0.5.2 以来的 4 项变更，并开始撰写发布说明。";
const RESUME_TEXT = "从上次中断处继续…";
const FINAL_BLOCKS = [
  "已同步更新日志并起草发布说明。",
  "说明涵盖 v0.5.2 以来的 4 项修复和 1 项性能改进。",
];
