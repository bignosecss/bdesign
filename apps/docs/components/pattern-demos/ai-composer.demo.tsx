"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { IconButton } from "@bdesign-react/IconButton";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { ModelSelector } from "@bdesign-react/ModelSelector";
import { PromptInput, type PromptInputAttachment } from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

function PaperclipIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M11.5 4.5l-5.6 5.6a1.8 1.8 0 1 0 2.6 2.6l5.6-5.6a3.2 3.2 0 0 0-4.5-4.5L4.2 8.5" />
    </svg>
  );
}

type Submitted = { text: string; files: PromptInputAttachment[] };

export const Composer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>(INITIAL_ATTACHMENTS);
  const [model, setModel] = useState("wrenfield-2");
  const [effort, setEffort] = useState("medium");
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [retried, setRetried] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [extra, setExtra] = useState<{ id: string; text: string }[]>([]);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const loading = step === 0;
  const awaitingRetry = step === 3 && !retried && !stopped;
  const generating =
    !stopped &&
    !loading &&
    !awaitingRetry &&
    ((step === 1 && submitted !== null) || step === 2 || (step === 3 && retried) || step === 4);
  const showAnswer = !stopped && step >= 4;
  const answerDone = !stopped && finished;

  useEffect(() => {
    setValue("");
    setAttachments(INITIAL_ATTACHMENTS);
    setModel("wrenfield-2");
    setEffort("medium");
    setSubmitted(null);
    setRetried(false);
    setStopped(false);
    setExtra([]);
  }, [controller.run]);

  // The failed send restores the submitted draft (attachment only) so the
  // retry can be sent again without retyping.
  useEffect(() => {
    if (step === 3 && !retried && !stopped) {
      setAttachments((current) =>
        current.length > 0 ? current : (submitted?.files ?? INITIAL_ATTACHMENTS),
      );
    }
  }, [controller.run, retried, step, stopped, submitted]);

  const addAttachment = () => {
    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  };

  const submit = () => {
    const text = value.trim();
    const files = attachments;
    if (!text && files.length === 0) return;

    if (controller.phase === "waiting" && controller.gate === "send" && submitted === null) {
      setSubmitted({ text, files });
      controller.resolveGate();
    } else if (controller.phase === "waiting" && controller.gate === "retry") {
      setRetried(true);
      controller.resolveGate();
    } else if (finished || stopped) {
      const fileNames = files.map((file) => file.label).join("、");
      setExtra((items) => [
        ...items,
        {
          id: `${controller.run}-${items.length}`,
          text: text || `附件：${fileNames}`,
        },
      ]);
    } else {
      return;
    }

    setValue("");
    setAttachments([]);
  };

  const stop = () => {
    if (!generating || stopped) return;
    setStopped(true);
    setValue("");
    setAttachments([]);
  };

  const statusLabel = stopped
    ? "已停止生成"
    : awaitingRetry
      ? "起草中断"
      : loading
        ? "正在重新连接工作区…"
        : generating
          ? "正在起草发布邮件…"
          : answerDone
            ? "已起草发布邮件"
            : null;

  return (
    <ScenarioStage slug="composer" title="输入区" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="输入区对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user" label="用户消息">
              <Bubble>发布邮件应该先讲哪个角度？</Bubble>
            </Message>
            <Message from="assistant" label="助手消息">
              <Markdown>
                {
                  "先讲 **寒冷天气下的电池续航**；它对应约 40% 的买家问题。主题行要具体，并在第一行提到 20% 发布折扣。"
                }
              </Markdown>
            </Message>
            {step === 1 && submitted === null ? (
              <Message from="system">按 Enter 或点击发送，仅附件也能发送这份草稿。</Message>
            ) : null}
            {submitted ? (
              <Message from="user" label="用户消息">
                <Bubble>
                  {submitted.text ? <span className="block">{submitted.text}</span> : null}
                  {submitted.files.length > 0 ? (
                    <span
                      className={
                        submitted.text ? "mt-1 block text-caption text-content-secondary" : "block"
                      }
                    >
                      {submitted.files.map((file) => file.label).join("、")}
                    </span>
                  ) : null}
                  {!submitted.text && submitted.files.length > 0 ? (
                    <span className="mt-1 block text-caption text-content-secondary">仅附件</span>
                  ) : null}
                </Bubble>
              </Message>
            ) : null}
            {statusLabel ? (
              <Message from="assistant" label="助手状态">
                <StatusIndicator
                  variant={loading ? "dots" : generating ? "shimmer" : "phase"}
                  label={statusLabel}
                  state={stopped || answerDone ? "done" : awaitingRetry ? "error" : "working"}
                />
              </Message>
            ) : null}
            {showAnswer ? (
              <Message from="assistant" label="助手消息">
                <Markdown
                  flash
                  streaming={generating && !answerDone && !controller.reducedMotion}
                  codeLabels={{
                    copy: "复制",
                    copied: "已复制",
                    failed: "复制失败",
                    ariaLabel: "复制代码",
                  }}
                >
                  {answerDone ? ANSWER_FULL : ANSWER_LEAD}
                </Markdown>
              </Message>
            ) : null}
            {extra.map((item) => (
              <Message key={item.id} from="user" label="用户消息">
                <Bubble>{item.text}</Bubble>
              </Message>
            ))}
          </MessageScroller>
          <PromptInput
            label="消息"
            placeholder="继续提问…"
            submitLabel="发送"
            stopLabel="停止生成"
            keyboardHint="按 Enter 发送，Shift+Enter 换行。"
            value={value}
            onValueChange={setValue}
            onSubmit={submit}
            onStop={stop}
            state={generating ? "generating" : "idle"}
            attachments={attachments}
            onRemoveAttachment={(id) =>
              setAttachments((current) => current.filter((item) => item.id !== id))
            }
            disabled={loading}
            error={awaitingRetry ? "消息发送失败，请重试。" : undefined}
            toolbar={
              <div className="flex min-w-0 items-center gap-1">
                <IconButton
                  label="添加附件"
                  variant="ghost"
                  size="sm"
                  onClick={addAttachment}
                  disabled={loading || generating || attachments.length >= FILES.length}
                >
                  <PaperclipIcon />
                </IconButton>
                <ModelSelector
                  label="模型与强度"
                  modelLabel="模型"
                  effortLabel="强度"
                  models={MODELS}
                  model={model}
                  onModelChange={setModel}
                  efforts={EFFORTS}
                  effort={effort}
                  onEffortChange={setEffort}
                  disabled={loading || generating}
                />
              </div>
            }
          />
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [
  { delay: 900, gate: "send" },
  { delay: 800 },
  { delay: 800, gate: "retry" },
  { delay: 700 },
  { delay: 900 },
];

const INITIAL_ATTACHMENTS: PromptInputAttachment[] = [{ id: "brief", label: "brief.pdf" }];

const FILES: PromptInputAttachment[] = [
  { id: "brief", label: "brief.pdf" },
  { id: "notes", label: "notes.md" },
  { id: "data", label: "data.csv" },
];

const MODELS = [
  { id: "wrenfield-2", label: "Wrenfield 2" },
  { id: "wrenfield-1", label: "Wrenfield 1" },
];

const EFFORTS = [
  { id: "low", label: "低" },
  { id: "medium", label: "中" },
  { id: "high", label: "高" },
];

const ANSWER_LEAD = [
  "根据 **brief.pdf** 起草的发布邮件如下：",
  "",
  "**主题：** 寒冷天气续航，一次说清",
].join("\n");

const ANSWER_FULL = [
  ANSWER_LEAD,
  "",
  "- 开头给出寒冷天气续航结论和 20% 发布折扣。",
  "- 正文保持两段短文，并放一个前往商店的按钮。",
  "- 结尾附上 brief 里的电池保养清单。",
].join("\n");
