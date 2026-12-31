"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { IconButton } from "@bdesign-react/IconButton";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { ModelSelector } from "@bdesign-react/ModelSelector";
import {
  PromptInput,
  type PromptInputAttachment,
  type PromptInputQueuedItem,
} from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bdesign-react/Tooltip";
import { Trace } from "@bdesign-react/Trace";
import { Fragment, useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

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
type SteeredDraft = { id: string; text: string; files: PromptInputAttachment[]; auto: boolean };

const AUTO_QUEUE_ID = "auto-follow-up";
const AUTO_QUEUE_TEXT = "收紧主题行。";

export const Composer = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>(INITIAL_ATTACHMENTS);
  const [model, setModel] = useState("wrenfield-2");
  const [effort, setEffort] = useState("medium");
  const [submitted, setSubmitted] = useState<Submitted | null>(null);
  const [queued, setQueued] = useState<PromptInputQueuedItem[]>([]);
  const [steered, setSteered] = useState<SteeredDraft[]>([]);
  const [queueSeq, setQueueSeq] = useState(0);
  const [autoQueueSeeded, setAutoQueueSeeded] = useState(false);
  const [autoSteerHandled, setAutoSteerHandled] = useState(false);
  const [retried, setRetried] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [extra, setExtra] = useState<{ id: string; text: string }[]>([]);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const loading = step === 0;
  const awaitingRetry = step === 3 && !retried && !stopped && steered.length === 0;
  const generating = !stopped && !loading && !awaitingRetry && submitted !== null && !finished;
  const answerDone = !stopped && finished;
  const showDraftTrace = submitted !== null && !loading;
  const showDraft = showDraftTrace && !stopped;
  const partialVisible = showDraft && (step >= 4 || steered.length > 0);
  const partialText = answerDone && steered.length === 0 ? ANSWER_FULL : ANSWER_LEAD;
  const partialStreaming =
    generating && !controller.reducedMotion && step >= 4 && steered.length === 0;
  const draftTitle = stopped
    ? "已停止生成"
    : awaitingRetry
      ? "起草中断"
      : steered.length > 0
        ? "已保留部分草稿"
        : answerDone
          ? "已起草发布邮件"
          : "正在起草发布邮件…";
  const draftStatus = awaitingRetry
    ? "error"
    : stopped || answerDone || steered.length > 0
      ? "done"
      : "running";
  const gate = controller.gate;
  const resolveGate = controller.resolveGate;

  useEffect(() => {
    setValue("");
    setAttachments(INITIAL_ATTACHMENTS);
    setModel("wrenfield-2");
    setEffort("medium");
    setSubmitted(null);
    setQueued([]);
    setSteered([]);
    setQueueSeq(0);
    setAutoQueueSeeded(false);
    setAutoSteerHandled(false);
    setRetried(false);
    setStopped(false);
    setExtra([]);
  }, [controller.run]);

  // 发送失败后恢复已提交的附件，重试时无需重新选择。
  useEffect(() => {
    if (step === 3 && !retried && !stopped) {
      setAttachments((current) =>
        current.length > 0 ? current : (submitted?.files ?? INITIAL_ATTACHMENTS),
      );
    }
  }, [retried, step, stopped, submitted]);

  // 脚本演示在首封邮件起草时自动加入一条排队追问。
  useEffect(() => {
    if (step < 4 || !generating || stopped || autoQueueSeeded) return;
    setAutoQueueSeeded(true);
    if (steered.length > 0 || queued.some((item) => item.id !== AUTO_QUEUE_ID)) {
      setAutoSteerHandled(true);
      return;
    }
    setQueued((items) =>
      items.some((item) => item.id === AUTO_QUEUE_ID)
        ? items
        : [...items, { id: AUTO_QUEUE_ID, text: AUTO_QUEUE_TEXT }],
    );
  }, [autoQueueSeeded, generating, queued, steered.length, step, stopped]);

  // 插队会中断当前起草、保留部分回答并优先发送排队追问。手动插队优先于脚本插队。
  useEffect(() => {
    if (step < 5 || stopped || autoSteerHandled) return;
    setAutoSteerHandled(true);
    if (steered.length > 0) {
      setQueued((items) => items.filter((item) => item.id !== AUTO_QUEUE_ID));
      return;
    }
    const autoItem = queued.find((item) => item.id === AUTO_QUEUE_ID);
    if (!autoItem) return;
    setQueued((items) => items.filter((item) => item.id !== AUTO_QUEUE_ID));
    setSteered((items) => [
      ...items,
      { id: AUTO_QUEUE_ID, text: autoItem.text, files: autoItem.attachments ?? [], auto: true },
    ]);
  }, [autoSteerHandled, queued, step, steered.length, stopped]);

  // 若在模拟失败前已经插队，或用户已停止生成，则跳过重试门。
  useEffect(() => {
    if (gate !== "retry") return;
    if (stopped) {
      resolveGate();
      return;
    }
    if (retried || steered.length === 0) return;
    setRetried(true);
    resolveGate();
  }, [gate, resolveGate, retried, steered.length, stopped]);

  const addAttachment = () => {
    const next = FILES.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  };

  const queueDraft = () => {
    if (!generating || stopped) return;
    const text = value.trim();
    const files = attachments;
    if (!text && files.length === 0) return;
    const id = `${controller.run}-queue-${queueSeq}`;
    setQueueSeq((seq) => seq + 1);
    setQueued((items) => [
      ...items,
      { id, text, ...(files.length > 0 ? { attachments: files } : {}) },
    ]);
    setValue("");
    setAttachments([]);
  };

  const editQueued = (id: string) => {
    const item = queued.find((candidate) => candidate.id === id);
    if (!item) return;
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
    setValue(item.text);
    setAttachments(item.attachments ?? []);
  };

  const removeQueued = (id: string) => {
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
  };

  const steerQueued = (id: string) => {
    const item = queued.find((candidate) => candidate.id === id);
    if (!item || stopped) return;
    setQueued((items) => items.filter((candidate) => candidate.id !== id));
    setSteered((items) => [
      ...items,
      {
        id: item.id,
        text: item.text,
        files: item.attachments ?? [],
        auto: item.id === AUTO_QUEUE_ID,
      },
    ]);
    if (controller.gate === "retry") {
      setRetried(true);
      controller.resolveGate();
    }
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
      setExtra((items) => [
        ...items,
        {
          id: `${controller.run}-${items.length}`,
          text: text || `附件：${files.map((file) => file.label).join("、")}`,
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
    setQueued([]);
  };

  return (
    <ScenarioStage slug="composer" title="输入区" controller={controller}>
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
                keyboardHint="按 Enter 发送，Shift+Enter 换行。"
                value={value}
                onValueChange={setValue}
                onSubmit={submit}
                onStop={stop}
                state={generating ? "generating" : "idle"}
                queued={queued}
                onQueueAdd={queueDraft}
                onQueueEdit={editQueued}
                onQueueSteer={generating ? steerQueued : undefined}
                onQueueRemove={removeQueued}
                queueLabel="排队消息"
                steerLabel="插队"
                editLabel="编辑排队消息"
                removeLabel="移除排队消息"
                queuedAddLabel="生成中按 Enter 将下一条消息加入队列。"
                attachments={attachments}
                onRemoveAttachment={(id) =>
                  setAttachments((current) => current.filter((item) => item.id !== id))
                }
                disabled={loading}
                error={awaitingRetry ? "消息发送失败，请重试。" : undefined}
                toolbar={
                  <Tooltip>
                    <TooltipTrigger
                      disabled={loading || generating || attachments.length >= FILES.length}
                      render={
                        <IconButton
                          label="添加附件"
                          variant="ghost"
                          size="sm"
                          className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                          onClick={addAttachment}
                          disabled={loading || generating || attachments.length >= FILES.length}
                        />
                      }
                    >
                      <PaperclipIcon />
                    </TooltipTrigger>
                    <TooltipContent>添加附件</TooltipContent>
                  </Tooltip>
                }
                toolbarEnd={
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
                }
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="输入区对话"
            stickToBottom
            jumpLabel="跳到最新"
            className="min-h-0 flex-1"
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
            {loading ? (
              <Message from="assistant" label="助手状态">
                <StatusIndicator variant="shimmer" label="正在重新连接工作区…" state="working" />
              </Message>
            ) : null}
            {step === 1 && submitted === null ? (
              <Message from="system">按 Enter 或点击发送，仅附件也能发送这份草稿。</Message>
            ) : null}
            {step === 2 && generating && queued.length === 0 ? (
              <Message from="system">草稿生成时按 Enter 可把追问加入队列。</Message>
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
            {showDraftTrace ? (
              <Message from="assistant" label="起草进度">
                <div className="flex w-full flex-col gap-2">
                  <Trace title={draftTitle} status={draftStatus} />
                  {partialVisible ? (
                    <Markdown
                      flash
                      streaming={partialStreaming}
                      codeLabels={{
                        copy: "复制代码",
                        copied: "已复制",
                        failed: "复制失败",
                        ariaLabel: "复制代码",
                      }}
                    >
                      {partialText}
                    </Markdown>
                  ) : null}
                </div>
              </Message>
            ) : null}
            {steered.map((item, index) => {
              const isLast = index === steered.length - 1;
              const itemDone = finished || stopped || !isLast;
              const itemFull = itemDone || step >= 6;
              return (
                <Fragment key={item.id}>
                  <Message from="user" label="用户消息">
                    <Bubble>
                      {item.text ? <span className="block">{item.text}</span> : null}
                      {item.files.length > 0 ? (
                        <span
                          className={
                            item.text ? "mt-1 block text-caption text-content-secondary" : "block"
                          }
                        >
                          {item.files.map((file) => file.label).join("、")}
                        </span>
                      ) : null}
                      {!item.text && item.files.length > 0 ? (
                        <span className="mt-1 block text-caption text-content-secondary">
                          插队附件
                        </span>
                      ) : null}
                    </Bubble>
                  </Message>
                  <Message from="assistant" label="插队回复">
                    <div className="flex w-full flex-col gap-2">
                      <Trace
                        title={
                          stopped ? "已停止生成" : itemDone ? "已回复插队追问" : "正在回复插队追问…"
                        }
                        status={stopped || itemDone ? "done" : "running"}
                      />
                      {!stopped ? (
                        <Markdown
                          flash
                          streaming={!itemDone && !controller.reducedMotion}
                          codeLabels={{
                            copy: "复制代码",
                            copied: "已复制",
                            failed: "复制失败",
                            ariaLabel: "复制代码",
                          }}
                        >
                          {itemFull ? followUpFull(item) : followUpLead(item)}
                        </Markdown>
                      ) : null}
                    </div>
                  </Message>
                </Fragment>
              );
            })}
            {extra.map((item) => (
              <Message key={item.id} from="user" label="用户消息">
                <Bubble>{item.text}</Bubble>
              </Message>
            ))}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [
  { delay: 900, gate: "send" },
  { delay: 700 },
  { delay: 700, gate: "retry" },
  { delay: 600 },
  { delay: 800 },
  { delay: 800 },
  { delay: 800 },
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

const AUTO_FOLLOW_UP_LEAD = "**主题：** 寒冷天气续航，一次说清——本周 20% 折扣。";

const AUTO_FOLLOW_UP_FULL = [
  AUTO_FOLLOW_UP_LEAD,
  "",
  "预览文案点出了折扣，正文仍保持两段短文。",
].join("\n");

function followUpLead(item: SteeredDraft) {
  return item.auto ? AUTO_FOLLOW_UP_LEAD : "正在按插队追问修改草稿。";
}

function followUpFull(item: SteeredDraft) {
  return item.auto
    ? AUTO_FOLLOW_UP_FULL
    : ["正在按插队追问修改草稿。", "", "插队要求已应用，部分草稿仍保留在对话中。"].join("\n");
}
