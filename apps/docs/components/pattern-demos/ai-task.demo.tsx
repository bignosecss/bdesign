"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Task, type TaskItem } from "@bdesign-react/Task";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TASKS: Omit<TaskItem, "status">[] = [
  { id: "read", title: "阅读同步 helper", file: "src/lib/sync.ts" },
  { id: "retry", title: "让请求走重试 helper", file: "src/lib/sync.ts" },
  { id: "hook", title: "更新同步 hook", file: "src/hooks/useSync.ts" },
  { id: "test", title: "补充回归测试", file: "src/lib/sync.test.ts" },
];

const TRANSITIONS = [
  { delay: 900 },
  { delay: 1400 },
  { delay: 1400 },
  { delay: 1400 },
  { delay: 1600 },
];

export const TaskFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const finished = step >= TASKS.length;
  const doneCount = Math.min(step, TASKS.length);
  const items: TaskItem[] = TASKS.map((task, index) => ({
    ...task,
    status: index < step ? "done" : index === step ? "running" : "queued",
  }));

  return (
    <ScenarioStage slug="task" title="任务" controller={controller}>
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
            label="任务对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>完成同步管线重构。</Bubble>
            </Message>
            <Message from="assistant" label="任务清单">
              <div className="flex w-full flex-col gap-2">
                <Task
                  label="重构任务"
                  heading="重构同步管线"
                  summary={`已完成 ${doneCount} / ${TASKS.length} 项`}
                  items={items}
                />
                {finished ? (
                  <Markdown
                    streaming={step === TASKS.length && !controller.reducedMotion}
                    caret={false}
                  >
                    {
                      "重试请求现在都走 `src/lib/sync.ts` 中的共享 helper；hook 与回归测试也已更新。"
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
