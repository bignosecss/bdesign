"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StackTrace, type StackFrame } from "@bdesign-react/StackTrace";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";
import { CopyButton } from "@/components/copy-button";

const FRAMES: StackFrame[] = [
  { function: "retrySync", file: "src/lib/sync.ts", line: 42, column: 18 },
  { function: "runSync", file: "src/app.ts", line: 12, column: 5 },
  { function: "main", file: "src/main.ts", line: 4, column: 1 },
];
const ERROR_TEXT = "TypeError: 无法读取 undefined 的 sync 属性";
const TRACE_PLAIN = [
  ERROR_TEXT,
  ...FRAMES.map(
    (frame) =>
      `  at ${frame.function} (${frame.file}:${frame.line}${frame.column ? `:${frame.column}` : ""})`,
  ),
].join("\n");
const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1700 }];

export const StackTraceFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const fixed = step >= 3;

  return (
    <ScenarioStage slug="stack-trace" title="堆栈" controller={controller}>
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
            label="堆栈对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>修复同步测试失败。</Bubble>
            </Message>
            <Message from="assistant" label="调试同步失败">
              <div className="flex w-full flex-col gap-2">
                {step === 0 ? <Trace title="正在复现同步失败" status="running" /> : null}
                {step >= 1 ? (
                  <StackTrace
                    label="retrySync 的堆栈"
                    error={ERROR_TEXT}
                    frames={FRAMES}
                    meta="3 帧"
                    action={
                      <CopyButton
                        iconOnly
                        text={TRACE_PLAIN}
                        label="复制堆栈"
                        ariaLabel="复制堆栈"
                      />
                    }
                  />
                ) : null}
                {step >= 2 ? (
                  <Trace
                    title={fixed ? "已修复同步失败" : "已修改 src/lib/sync.ts"}
                    status={fixed ? "done" : "running"}
                    meta={fixed ? "1 个文件" : undefined}
                  />
                ) : null}
                {fixed ? (
                  <Markdown streaming={step === 3 && !controller.reducedMotion}>
                    {"在 `retrySync` 读取 `sync` 前增加了空负载保护；同步测试套件已通过。"}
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
