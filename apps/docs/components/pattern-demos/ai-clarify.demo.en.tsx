"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import {
  Questionnaire,
  type QuestionnaireAnswer,
  type QuestionnaireItem,
} from "@bdesign-react/Questionnaire";
import { StreamingText } from "@bdesign-react/StreamingText";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

export const ClarifyBeforeActing = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [summary, setSummary] = useState<string | null>(null);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;

  useEffect(() => {
    setSummary(null);
  }, [controller.run]);

  const submitAnswers = (answers: QuestionnaireAnswer[]) => {
    setSummary(summarize(answers));
    controller.resolveGate();
  };

  const drafting = step >= 2 || summary !== null;
  const traceTitle = finished
    ? "Drafted the email newsletter"
    : drafting
      ? "Drafting the email newsletter…"
      : "Waiting for your answers";

  return (
    <ScenarioStage slug="clarify" title="Clarify before acting" controller={controller}>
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
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </ComposerLane>
          }
        >
          <MessageScroller label="Clarify conversation" className="min-h-0 flex-1">
            <Message from="user">
              <Bubble>Can you prep something for the launch?</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant">
                <div className="flex flex-col gap-2">
                  <StreamingText
                    variant="blur-in"
                    text="Sure — I need three details first."
                    streaming={step === 1 && !controller.reducedMotion}
                    caret={false}
                  />
                  <Trace title={traceTitle} status={finished ? "done" : "running"} />
                </div>
              </Message>
            ) : null}
            {step >= 1 && !summary ? (
              <Questionnaire
                label="Launch prep questions"
                questions={QUESTIONS}
                onSubmit={submitAnswers}
                submitLabel="Send answers"
                nextLabel="Next"
                backLabel="Back"
                skipLabel="Skip"
                otherLabel="Other answer"
                answerLabel="Your answer"
                incompleteMessage="Choose an option or write an answer first."
              />
            ) : null}
            {summary ? (
              <Message from="user">
                <Bubble>{summary}</Bubble>
              </Message>
            ) : null}
            {step >= 3 ? (
              <Message from="assistant">
                <Markdown streaming={!finished && !controller.reducedMotion} flash caret={false}>
                  {finished ? RESULT_MARKDOWN : RESULT_LEAD}
                </Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [
  { delay: 450, gate: "clarify" },
  { delay: 650 },
  { delay: 900 },
  { delay: 700 },
];

const CHANNEL_LABELS: Record<string, string> = {
  newsletter: "Email newsletter",
  blog: "Blog post",
};

const ASSET_LABELS: Record<string, string> = {
  hero: "Hero image",
  video: "Short video",
};

const QUESTIONS: QuestionnaireItem[] = [
  {
    id: "channel",
    header: "Channel",
    question: "Which channel should I prepare?",
    options: [
      { value: "newsletter", label: "Email newsletter", description: "Goes to 4,200 subscribers" },
      { value: "blog", label: "Blog post", description: "Published on wrenfield.com" },
    ],
    customPlaceholder: "Another channel…",
  },
  {
    id: "assets",
    header: "Assets",
    question: "Which assets do you need?",
    multiSelect: true,
    options: [
      { value: "hero", label: "Hero image", description: "1200×630 for the header" },
      { value: "video", label: "Short video", description: "15\u00a0seconds, vertical" },
    ],
    customPlaceholder: "Another asset…",
  },
  {
    id: "extra",
    header: "Extra",
    question: "Anything else I should include?",
    customPlaceholder: "e.g. Mention the 20% launch discount",
  },
];

const RESULT_LEAD = "**Subject:** Your 20% launch discount is live.";
const RESULT_MARKDOWN = [
  RESULT_LEAD,
  "",
  "Your hero image and short video go at the top, followed by two short paragraphs and one button to the shop.",
].join("\n");

function summarize(answers: QuestionnaireAnswer[]) {
  const pick = (id: string) => answers.find((answer) => answer.id === id);
  const channel = pick("channel");
  const assets = pick("assets");
  const extra = pick("extra");
  const channelText =
    !channel || channel.skipped
      ? "Skipped"
      : [...channel.selected.map((item) => CHANNEL_LABELS[item] ?? item), channel.custom]
          .filter(Boolean)
          .join(", ") || "Skipped";
  const assetText =
    !assets || assets.skipped
      ? "Skipped"
      : [...assets.selected.map((item) => ASSET_LABELS[item] ?? item), assets.custom]
          .filter(Boolean)
          .join(", ") || "Skipped";
  const extraText =
    !extra || extra.skipped ? "Skipped" : extra.custom?.trim() ? extra.custom.trim() : "None";
  return `Channel: ${channelText} · Assets: ${assetText} · Extra: ${extraText}`;
}
