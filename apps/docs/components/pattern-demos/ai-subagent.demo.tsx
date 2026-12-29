"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Subagent } from "@bdesign-react/Subagent";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1700 }];

export const SubagentDelegation = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const auditDone = step >= 2;
  const docsStarted = step >= 1;
  const finished = step >= 3;
  const exploreItems: ToolTimelineItem[] = [
    {
      id: "read",
      title: auditDone ? "已读取 src/auth/session.ts" : "正在读取 src/auth/session.ts",
      status: auditDone ? "done" : "running",
      meta: auditDone ? "1 个文件" : undefined,
    },
    {
      id: "search",
      title: auditDone ? "已搜索重定向处理器" : "正在搜索重定向处理器",
      status: auditDone ? "done" : "queued",
      meta: auditDone ? "2 处匹配" : undefined,
    },
    {
      id: "check",
      title: "已检查 cookie 轮换路径",
      status: auditDone ? "done" : "queued",
    },
  ];
  const docsItems: ToolTimelineItem[] = [
    {
      id: "guide",
      title: docsStarted ? "已更新 docs/migration.md" : "等待审计结果",
      status: finished ? "done" : docsStarted ? "running" : "queued",
    },
  ];

  return (
    <ScenarioStage slug="subagent" title="子 Agent" controller={controller}>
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
            label="子 Agent 对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>审查鉴权中间件并更新迁移指南。</Bubble>
            </Message>
            <Message from="assistant" label="协调者与子 Agent">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={finished ? "已协调鉴权审计" : "正在协调鉴权审计"}
                  status={finished ? "done" : "running"}
                  meta="2 个子 Agent"
                />
                <Subagent
                  title={auditDone ? "已审查鉴权中间件" : "正在审查鉴权中间件"}
                  status={auditDone ? "done" : "running"}
                  meta="Explore 子 Agent · 3 次工具调用"
                  defaultOpen
                >
                  <ToolTimeline label="Explore 子 Agent 活动" items={exploreItems} />
                </Subagent>
                <Subagent
                  title={finished ? "已更新迁移指南" : "正在更新迁移指南"}
                  status={finished ? "done" : docsStarted ? "running" : "queued"}
                  meta="Docs 子 Agent · 1 次工具调用"
                  defaultOpen
                >
                  <ToolTimeline label="Docs 子 Agent 活动" items={docsItems} />
                </Subagent>
                {finished ? (
                  <Markdown streaming={step === 3 && !controller.reducedMotion} caret={false}>
                    {
                      "两个委派任务已完成：审计发现两处未校验的重定向处理器，迁移指南也补充了会话 cookie 轮换步骤。"
                    }
                  </Markdown>
                ) : null}
              </div>
            </Message>
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
