"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { Plan, type PlanStep } from "@bdesign-react/Plan";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Reasoning } from "@bdesign-react/Reasoning";
import { Terminal } from "@bdesign-react/Terminal";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const CodingAgent = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [branch, setBranch] = useState<"approved" | "denied" | null>(null);
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const thinking = step === 1;
  const denied = branch === "denied";
  const showWork = step >= 4 && !denied;
  const edited = showWork && step >= 5;
  const tested = showWork && step >= 6;
  const done = showWork && step >= 7;

  useEffect(() => {
    setBranch(null);
  }, [controller.run]);

  useEffect(() => {
    if (step === 1) setReasoningOpen(true);
    if (step === 2) setReasoningOpen(false);
  }, [controller.run, step]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "approve-plan") return;
    setBranch(next);
    controller.resolveGate();
  };

  const planDone = [edited, edited, tested, done].filter(Boolean).length;
  const planItems: PlanStep[] = [
    {
      id: "edit",
      title: "在 SyncStatus 中添加重试按钮",
      status: showWork ? (edited ? "done" : "running") : "queued",
    },
    {
      id: "disable",
      title: "重试进行中时禁用按钮",
      status: showWork ? (edited ? "done" : "queued") : "queued",
    },
    {
      id: "test",
      title: "补充点击路径测试",
      status: showWork ? (tested ? "done" : step >= 5 ? "running" : "queued") : "queued",
    },
    {
      id: "run",
      title: "运行 pnpm test src/sync",
      status: showWork ? (done ? "done" : step >= 6 ? "running" : "queued") : "queued",
    },
  ];

  const timelineItems: ToolTimelineItem[] = [
    { id: "read", title: "已读取 src/SyncStatus.tsx", status: "done" },
    {
      id: "edit",
      title: edited ? "已修改 src/SyncStatus.tsx" : "正在修改 src/SyncStatus.tsx",
      status: edited ? "done" : "running",
    },
    {
      id: "test",
      title: tested
        ? "已修改 src/SyncStatus.test.tsx"
        : step >= 5
          ? "正在修改 src/SyncStatus.test.tsx"
          : "修改 src/SyncStatus.test.tsx",
      status: tested ? "done" : step >= 5 ? "running" : "queued",
    },
  ];

  return (
    <ScenarioStage slug="coding-agent" title="编码 Agent" controller={controller}>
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
            label="编码任务对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user" label="用户消息">
              <Bubble>给同步失败提示条加一个重试按钮。</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="Agent 工作">
                <div className="flex w-full flex-col gap-3">
                  <Reasoning
                    title={thinking ? "正在思考同步提示条" : "已思考 3\u00a0秒"}
                    status={thinking ? "thinking" : "done"}
                    streaming={false}
                    open={reasoningOpen}
                    onOpenChange={setReasoningOpen}
                    steps={
                      thinking
                        ? [
                            {
                              id: "where",
                              text: "同步失败提示条在 SyncStatus 中，已经拿到失败状态。",
                            },
                            {
                              id: "callback",
                              text: "同步 Hook 暴露了重试回调，按钮可以直接调用。",
                            },
                          ]
                        : [
                            {
                              id: "reuse",
                              text: "复用同步 Hook 里的重试回调。",
                            },
                            {
                              id: "failed",
                              text: "只在失败状态显示按钮。",
                            },
                            {
                              id: "test",
                              text: "为点击路径补一条测试。",
                            },
                          ]
                    }
                    className="max-w-md"
                  />
                  {step >= 2 ? (
                    <Plan
                      label="计划步骤"
                      heading="计划"
                      summary={`已完成 ${planDone}/4 步`}
                      items={planItems}
                      className="max-w-md"
                    />
                  ) : null}
                  {step >= 3 ? (
                    <Confirmation
                      title="应用计划并运行测试？"
                      description="修改 SyncStatus 和对应测试，然后运行 pnpm test src/sync。"
                      result={branch ?? "idle"}
                      onAllow={() => decide("approved")}
                      onDeny={() => decide("denied")}
                      allowLabel="应用计划"
                      denyLabel="停止"
                      approvedText="已批准 — 正在修改文件"
                      deniedText="已停止 — 未修改文件"
                    />
                  ) : null}
                  {showWork ? (
                    <>
                      <ToolTimeline
                        label="文件改动"
                        heading={
                          tested
                            ? "已修改 2 个文件"
                            : step >= 5
                              ? "正在修改第 2/2 个文件"
                              : "正在修改第 1/2 个文件"
                        }
                        className="max-w-md"
                        items={timelineItems}
                      />
                      {step >= 5 ? (
                        <Terminal
                          label="测试运行"
                          title="终端"
                          command="pnpm test src/sync"
                          status={tested ? "done" : "running"}
                          output={tested ? TEST_OUTPUT_FULL : TEST_OUTPUT_PARTIAL}
                          labels={{
                            copy: "复制命令",
                            copied: "已复制",
                            failed: "复制失败",
                            ariaLabel: "复制命令",
                            status: {
                              queued: "等待",
                              running: "运行中",
                              done: "已完成",
                              error: "失败",
                            },
                          }}
                          className="max-w-md"
                        />
                      ) : null}
                    </>
                  ) : null}
                </div>
              </Message>
            ) : null}
            {finished ? (
              <Message from="assistant" label="Agent 总结">
                <Markdown flash>
                  {branch === "approved" ? SUMMARY_MARKDOWN : STOPPED_MARKDOWN}
                </Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [
  { delay: 500 },
  { delay: 900 },
  { delay: 800, gate: "approve-plan" },
  { delay: 900 },
  { delay: 900 },
  { delay: 900 },
  { delay: 800 },
];

const TEST_OUTPUT_PARTIAL = "RUN  v3.2.4 /app\n✓ 重试失败的同步";
const TEST_OUTPUT_FULL = [
  "RUN  v3.2.4 /app",
  "✓ 重试失败的同步",
  "✓ 保留上次尝试时间",
  "",
  "Test Files  1 passed (1)",
  "Tests       3 passed (3)",
].join("\n");

const SUMMARY_MARKDOWN = [
  "已在同步失败提示条上添加 **重试** 按钮。",
  "",
  "- `SyncStatus` 复用现有的重试回调，并在重试进行中禁用按钮",
  "- `SyncStatus.test.tsx` 覆盖了点击路径",
  "",
  "```tsx",
  '<IconButton label="重试同步" onClick={retry} disabled={pending} />',
  "```",
].join("\n");

const STOPPED_MARKDOWN = "已停止，**未修改任何文件**。";
