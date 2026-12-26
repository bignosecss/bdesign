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
  };

  const statusLabel = stopped
    ? "Stopped generating"
    : awaitingRetry
      ? "Draft interrupted"
      : loading
        ? "Reconnecting to the workspace…"
        : generating
          ? "Drafting the launch email…"
          : answerDone
            ? "Drafted the launch email"
            : null;

  return (
    <ScenarioStage slug="composer" title="Composer" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="Composer conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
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
            {step === 1 && submitted === null ? (
              <Message from="system">
                Press Enter or Send to send the attachment-only draft.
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
            {statusLabel ? (
              <Message from="assistant" label="Assistant status">
                <StatusIndicator
                  variant={loading ? "dots" : generating ? "shimmer" : "phase"}
                  label={statusLabel}
                  state={stopped || answerDone ? "done" : awaitingRetry ? "error" : "working"}
                />
              </Message>
            ) : null}
            {showAnswer ? (
              <Message from="assistant">
                <Markdown flash streaming={generating && !answerDone && !controller.reducedMotion}>
                  {answerDone ? ANSWER_FULL : ANSWER_LEAD}
                </Markdown>
              </Message>
            ) : null}
            {extra.map((item) => (
              <Message key={item.id} from="user">
                <Bubble>{item.text}</Bubble>
              </Message>
            ))}
          </MessageScroller>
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
            attachments={attachments}
            onRemoveAttachment={(id) =>
              setAttachments((current) => current.filter((item) => item.id !== id))
            }
            disabled={loading}
            error={awaitingRetry ? "The message could not be sent. Try again." : undefined}
            toolbar={
              <div className="flex min-w-0 items-center gap-1">
                <IconButton
                  label="Add attachment"
                  variant="ghost"
                  size="sm"
                  onClick={addAttachment}
                  disabled={loading || generating || attachments.length >= FILES.length}
                >
                  <PaperclipIcon />
                </IconButton>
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
