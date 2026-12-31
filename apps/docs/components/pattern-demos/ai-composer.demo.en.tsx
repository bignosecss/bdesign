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
const AUTO_QUEUE_TEXT = "Tighten the subject line.";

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
    ? "Stopped generating"
    : awaitingRetry
      ? "Draft interrupted"
      : steered.length > 0
        ? "Kept the partial draft"
        : answerDone
          ? "Drafted the launch email"
          : "Drafting the launch email…";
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

  // The failed send restores the submitted draft (attachment only) so the
  // retry can be sent again without retyping.
  useEffect(() => {
    if (step === 3 && !retried && !stopped) {
      setAttachments((current) =>
        current.length > 0 ? current : (submitted?.files ?? INITIAL_ATTACHMENTS),
      );
    }
  }, [retried, step, stopped, submitted]);

  // The scripted demo queues one follow-up while the first answer is drafting.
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

  // Steer interrupts the draft, keeps the partial answer and sends the queued
  // follow-up next. Earlier manual steers take precedence over the scripted one.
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

  // A steer taken before the simulated failure skips the retry gate; a stop
  // also clears the gate so the stopped transcript cannot wait forever.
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
          text: text || files.map((file) => file.label).join(", "),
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
    <ScenarioStage slug="composer" title="Composer" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="Message"
                placeholder="Ask a follow-up…"
                submitLabel="Send"
                stopLabel="Stop generating"
                keyboardHint="Press Enter to send, Shift+Enter for a new line."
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
                queueLabel="Queued messages"
                steerLabel="Steer"
                editLabel="Edit queued message"
                removeLabel="Remove queued message"
                queuedAddLabel="Press Enter to queue the next message while generating."
                attachments={attachments}
                onRemoveAttachment={(id) =>
                  setAttachments((current) => current.filter((item) => item.id !== id))
                }
                disabled={loading}
                error={awaitingRetry ? "The message could not be sent. Try again." : undefined}
                toolbar={
                  <Tooltip>
                    <TooltipTrigger
                      disabled={loading || generating || attachments.length >= FILES.length}
                      render={
                        <IconButton
                          label="Add attachment"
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
                    <TooltipContent>Add attachment</TooltipContent>
                  </Tooltip>
                }
                toolbarEnd={
                  <ModelSelector
                    label="Model and effort"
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
            label="Composer conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Which angle should the launch email lead with?</Bubble>
            </Message>
            <Message from="assistant">
              <Markdown>
                {
                  "Lead with **battery life in cold weather**; it drives about 40% of buyer questions. Keep the subject line concrete and name the 20% launch discount in the first line."
                }
              </Markdown>
            </Message>
            {loading ? (
              <Message from="assistant" label="Assistant status">
                <StatusIndicator
                  variant="shimmer"
                  label="Reconnecting to the workspace…"
                  state="working"
                />
              </Message>
            ) : null}
            {step === 1 && submitted === null ? (
              <Message from="system">
                Press Enter or Send to send the attachment-only draft.
              </Message>
            ) : null}
            {step === 2 && generating && queued.length === 0 ? (
              <Message from="system">
                Press Enter to queue a follow-up while the draft generates.
              </Message>
            ) : null}
            {submitted ? (
              <Message from="user">
                <Bubble>
                  {submitted.text ? <span className="block">{submitted.text}</span> : null}
                  {submitted.files.length > 0 ? (
                    <span
                      className={
                        submitted.text ? "mt-1 block text-caption text-content-secondary" : "block"
                      }
                    >
                      {submitted.files.map((file) => file.label).join(", ")}
                    </span>
                  ) : null}
                  {!submitted.text && submitted.files.length > 0 ? (
                    <span className="mt-1 block text-caption text-content-secondary">
                      Attachment only
                    </span>
                  ) : null}
                </Bubble>
              </Message>
            ) : null}
            {showDraftTrace ? (
              <Message from="assistant" label="Draft progress">
                <div className="flex w-full flex-col gap-2">
                  <Trace title={draftTitle} status={draftStatus} />
                  {partialVisible ? (
                    <Markdown
                      flash
                      streaming={partialStreaming}
                      codeLabels={{
                        copy: "Copy code",
                        copied: "Copied",
                        failed: "Copy failed",
                        ariaLabel: "Copy code",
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
                  <Message from="user">
                    <Bubble>
                      {item.text ? <span className="block">{item.text}</span> : null}
                      {item.files.length > 0 ? (
                        <span
                          className={
                            item.text ? "mt-1 block text-caption text-content-secondary" : "block"
                          }
                        >
                          {item.files.map((file) => file.label).join(", ")}
                        </span>
                      ) : null}
                      {!item.text && item.files.length > 0 ? (
                        <span className="mt-1 block text-caption text-content-secondary">
                          Steered attachment
                        </span>
                      ) : null}
                    </Bubble>
                  </Message>
                  <Message from="assistant" label="Steered follow-up">
                    <div className="flex w-full flex-col gap-2">
                      <Trace
                        title={
                          stopped
                            ? "Stopped generating"
                            : itemDone
                              ? "Answered the steered follow-up"
                              : "Answering the steered follow-up…"
                        }
                        status={stopped || itemDone ? "done" : "running"}
                      />
                      {!stopped ? (
                        <Markdown
                          flash
                          streaming={!itemDone && !controller.reducedMotion}
                          codeLabels={{
                            copy: "Copy code",
                            copied: "Copied",
                            failed: "Copy failed",
                            ariaLabel: "Copy code",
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
              <Message key={item.id} from="user">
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
  { id: "low", label: "Low" },
  { id: "medium", label: "Medium" },
  { id: "high", label: "High" },
];

const ANSWER_LEAD = [
  "Here is a launch email draft built from **brief.pdf**:",
  "",
  "**Subject:** Cold-weather battery life, explained",
].join("\n");

const ANSWER_FULL = [
  ANSWER_LEAD,
  "",
  "- Open with the cold-weather range result and the 20% launch discount.",
  "- Keep the body to two short paragraphs and one button to the shop.",
  "- Close with the battery-care checklist from the brief.",
].join("\n");

const AUTO_FOLLOW_UP_LEAD =
  "**Subject:** Cold-weather battery life, explained — 20% off this week.";

const AUTO_FOLLOW_UP_FULL = [
  AUTO_FOLLOW_UP_LEAD,
  "",
  "The preview text now names the discount and the body stays two short paragraphs.",
].join("\n");

function followUpLead(item: SteeredDraft) {
  return item.auto ? AUTO_FOLLOW_UP_LEAD : "Revising the draft from the steered follow-up.";
}

function followUpFull(item: SteeredDraft) {
  return item.auto
    ? AUTO_FOLLOW_UP_FULL
    : [
        "Revising the draft from the steered follow-up.",
        "",
        "The steered request is applied while the partial draft stays in the transcript.",
      ].join("\n");
}
