"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Button } from "@bdesign-react/Button";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StackTrace, type StackFrame } from "@bdesign-react/StackTrace";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

const FRAMES: StackFrame[] = [
  { function: "retrySync", file: "src/lib/sync.ts", line: 42, column: 18 },
  { function: "runSync", file: "src/app.ts", line: 12, column: 5 },
  { function: "main", file: "src/main.ts", line: 4, column: 1 },
];
const ERROR_TEXT = "TypeError: 无法读取 undefined 的 sync 属性";
const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1700 }];

export const StackTraceFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const step = controller.step;
  const fixed = step >= 3;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    setValue("");
    setCopied(false);
  }, [controller.run]);

  const copyTrace = async () => {
    const text = [
      ERROR_TEXT,
      ...FRAMES.map(
        (frame) =>
          `  at ${frame.function} (${frame.file}:${frame.line}${frame.column ? `:${frame.column}` : ""})`,
      ),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ScenarioStage slug="stack-trace" title="堆栈" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <div className="bg-surface-default px-2 pb-2 pt-3">
              <PromptInput
                label="消息"
                placeholder="继续提问…"
                submitLabel="发送"
                stopLabel="停止生成"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </div>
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
                      <>
                        <Button variant="text" size="xs" onClick={copyTrace}>
                          {copied ? "已复制" : "复制堆栈"}
                        </Button>
                        <span role="status" aria-live="polite" className="sr-only">
                          {copied ? "堆栈已复制" : ""}
                        </span>
                      </>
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
                  <Markdown streaming={step === 3 && !controller.reducedMotion} caret={false}>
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
