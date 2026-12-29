"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Button } from "@bdesign-react/Button";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { TestResults, type TestResultItem } from "@bdesign-react/TestResults";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TRANSITIONS = [{ delay: 900 }, { delay: 1900 }, { delay: 1900 }];

function resultItems(failed: boolean, passedAll: boolean): TestResultItem[] {
  if (passedAll) {
    return [
      { id: "retry", name: "重试失败的请求", status: "passed", duration: "8ms" },
      { id: "banner", name: "渲染同步提示条", status: "passed", duration: "12ms" },
      { id: "empty", name: "空闲时隐藏提示条", status: "skipped" },
      { id: "queue", name: "排队后续消息", status: "passed", duration: "6ms" },
    ];
  }
  return [
    { id: "retry", name: "重试失败的请求", status: "passed", duration: "8ms" },
    {
      id: "banner",
      name: "渲染同步提示条",
      status: failed ? "failed" : "running",
      duration: failed ? "14ms" : undefined,
      failure: failed ? "预期重试按钮显示“已保存”\n实际显示“同步失败”" : undefined,
    },
    { id: "empty", name: "空闲时隐藏提示条", status: "skipped" },
    {
      id: "queue",
      name: "排队后续消息",
      status: failed ? "passed" : "queued",
      duration: failed ? "6ms" : undefined,
    },
  ];
}

export const TestResultsFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [rerun, setRerun] = useState(false);
  const [value, setValue] = useState("");
  const step = controller.step;
  const passedAll = step >= 3 || rerun;
  const failed = step === 2 && !rerun;
  const items = step === 0 ? resultItems(false, false) : resultItems(failed, passedAll);
  const statusLabels = {
    passed: "通过",
    failed: "失败",
    skipped: "跳过",
    running: "运行中",
    queued: "等待",
  };

  useEffect(() => {
    setRerun(false);
  }, [controller.run]);

  return (
    <ScenarioStage slug="test-results" title="测试结果" controller={controller}>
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
            label="测试结果对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>加上重试保护并运行同步测试。</Bubble>
            </Message>
            <Message from="assistant" label="测试运行">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={passedAll ? "测试通过" : failed ? "已运行 4 个测试" : "正在运行同步测试"}
                  status={passedAll ? "done" : failed ? "error" : "running"}
                  meta={
                    passedAll
                      ? "3 通过 · 1 跳过"
                      : failed
                        ? "1 失败"
                        : step === 0
                          ? "1 运行中"
                          : undefined
                  }
                />
                <TestResults
                  label="同步测试"
                  heading="同步测试"
                  labels={statusLabels}
                  summary={
                    passedAll
                      ? "3 通过 · 1 跳过"
                      : failed
                        ? "2 通过 · 1 失败 · 1 跳过"
                        : "1 通过 · 1 运行中 · 1 跳过 · 1 等待"
                  }
                  action={
                    failed ? (
                      <Button variant="text" size="xs" onClick={() => setRerun(true)}>
                        重跑失败项
                      </Button>
                    ) : undefined
                  }
                  items={items}
                />
                {passedAll ? (
                  <Markdown streaming={step === 3 && !controller.reducedMotion} caret={false}>
                    {"已在同步请求外加上重试保护并重新运行测试套件。"}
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
