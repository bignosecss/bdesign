"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput, type PromptInputQueuedItem } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TRANSITIONS = [{ delay: 900 }, { delay: 1900 }, { delay: 1800 }];

const SEED_QUEUE: PromptInputQueuedItem[] = [
  { id: "queue-shorter", text: "把主题行改短。" },
  { id: "queue-discount", text: "把 20% 发布折扣放在开头。" },
];

const ANSWER_PARTIAL = "**主题：** 寒冷天气下的电池续航说明\n\n开头直接给出续航结果。";
const ANSWER_FULL = [
  "**主题：** 寒冷天气下的电池续航说明",
  "",
  "开头直接给出寒冷天气续航结果和 20% 发布折扣。",
  "",
  "- 正文保持两段短文。",
  "- 结尾附上 brief 中的电池养护清单。",
].join("\n");

export const QueueFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([]);
  const [steered, setSteered] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState<string[]>([]);
  const seededRef = useRef(false);
  const seqRef = useRef(0);
  const step = controller.step;
  const generating = step < 2;

  useEffect(() => {
    seededRef.current = false;
    seqRef.current = 0;
    setValue("");
    setQueued([]);
    setSteered([]);
    setSubmitted([]);
  }, [controller.run]);

  useEffect(() => {
    if (step >= 1 && !seededRef.current) {
      seededRef.current = true;
      setQueued(SEED_QUEUE);
    }
  }, [step]);

  const addQueue = () => {
    const text = value.trim();
    if (!text || !generating) return;
    seqRef.current += 1;
    setQueued((items) => [...items, { id: `queued-${seqRef.current}`, text }]);
    setValue("");
  };

  const editQueue = (id: string) => {
    const item = queued.find((candidate) => candidate.id === id);
    if (!item) return;
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
    setValue(item.text);
  };

  const removeQueue = (id: string) => {
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
  };

  const steerQueue = (id: string) => {
    const item = queued.find((candidate) => candidate.id === id);
    if (!item) return;
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
    setSteered((items) => [...items, item.text]);
  };

  const submit = () => {
    const text = value.trim();
    if (!text || generating) return;
    setSubmitted((items) => [...items, text]);
    setValue("");
  };

  return (
    <ScenarioStage slug="queue" title="队列" controller={controller}>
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
                keyboardHint="按 Enter 发送或排队，Shift+Enter 换行。"
                value={value}
                onValueChange={setValue}
                onSubmit={submit}
                onStop={() => undefined}
                state={generating ? "generating" : "idle"}
                queued={queued}
                onQueueAdd={generating ? addQueue : undefined}
                onQueueEdit={editQueue}
                onQueueSteer={steerQueue}
                onQueueRemove={removeQueue}
                queueLabel="排队消息"
                steerLabel="插队"
                editLabel="编辑排队消息"
                removeLabel="移除排队消息"
                queuedAddLabel="生成中按 Enter 排队下一条消息。"
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="排队后续消息对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>根据 brief 起草发布邮件。</Bubble>
            </Message>
            <Message from="assistant" label="助手草稿">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={generating ? "正在起草发布邮件…" : "已起草发布邮件"}
                  status={generating ? "running" : "done"}
                />
                {step >= 1 ? (
                  <Markdown streaming={generating && !controller.reducedMotion} caret={false}>
                    {generating ? ANSWER_PARTIAL : ANSWER_FULL}
                  </Markdown>
                ) : null}
              </div>
            </Message>
            {steered.map((text, index) => (
              <Message key={`steered-${index}`} from="user" label="插队的后续消息">
                <Bubble>{text}</Bubble>
              </Message>
            ))}
            {submitted.map((text, index) => (
              <Message key={`submitted-${index}`} from="user">
                <Bubble>{text}</Bubble>
              </Message>
            ))}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
