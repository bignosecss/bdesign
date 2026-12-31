"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Checkpoint } from "@bdesign-react/Checkpoint";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

const TRANSITIONS = [{ delay: 1000 }, { delay: 2400 }];

export const CheckpointFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [restored, setRestored] = useState(false);
  const step = controller.step;
  const planned = step >= 1;
  const editing = step >= 1 && !restored;

  useEffect(() => {
    setRestored(false);
    setValue("");
  }, [controller.run]);

  useEffect(() => {
    if (step >= 2) setRestored(true);
  }, [step]);

  return (
    <ScenarioStage slug="checkpoint" title="检查点" controller={controller}>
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
            label="检查点对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>重命名同步 helper 并更新所有调用点。</Bubble>
            </Message>
            <Message from="assistant" label="计划">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={planned ? "已规划重命名" : "正在规划重命名"}
                  status={planned ? "done" : "running"}
                />
              </div>
            </Message>
            {step >= 1 ? (
              <div className="flex w-full flex-col gap-2">
                <Checkpoint
                  title="改动文件前的检查点"
                  meta="3 个文件"
                  restoreLabel="恢复"
                  restoredLabel="已恢复"
                  state={restored ? "restored" : "saved"}
                  onRestore={() => setRestored(true)}
                />
              </div>
            ) : null}
            {editing ? (
              <Message from="assistant" label="文件改动">
                <div className="flex w-full flex-col gap-2">
                  <Trace title="已编辑 3 个文件" status="done" meta="+12 −8" />
                  <Markdown>
                    {
                      "在 `src/lib/sync.ts`、`src/hooks/useSync.ts` 与 `src/app.ts` 中把 `sync` 改名为 `retrySync`。"
                    }
                  </Markdown>
                </div>
              </Message>
            ) : null}
            {restored ? <Message from="system">已恢复到检查点并撤销 3 个文件改动。</Message> : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
