"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { Plan, type PlanStep } from "@bdesign-react/Plan";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Reasoning } from "@bdesign-react/Reasoning";
import { Terminal } from "@bdesign-react/Terminal";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const CodingAgent = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [branch, setBranch] = useState<"approved" | "denied" | null>(null);
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const thinking = step === 1;
  const denied = branch === "denied";
  const showWork = step >= 4 && !denied;
  const edited = showWork && step >= 5;
  const tested = showWork && step >= 6;
  const done = showWork && step >= 7;

  useEffect(() => {
    setBranch(null);
  }, [controller.run]);

  useEffect(() => {
    if (step === 1) setReasoningOpen(true);
    if (step === 2) setReasoningOpen(false);
  }, [controller.run, step]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "approve-plan") return;
    setBranch(next);
    controller.resolveGate();
  };

  const planDone = [edited, edited, tested, done].filter(Boolean).length;
  const planItems: PlanStep[] = [
    {
      id: "edit",
      title: "Add the retry button to SyncStatus",
      status: showWork ? (edited ? "done" : "running") : "queued",
    },
    {
      id: "disable",
      title: "Disable it while a retry is pending",
      status: showWork ? (edited ? "done" : "queued") : "queued",
    },
    {
      id: "test",
      title: "Add a test for the click path",
      status: showWork ? (tested ? "done" : step >= 5 ? "running" : "queued") : "queued",
    },
    {
      id: "run",
      title: "Run pnpm test src/sync",
      status: showWork ? (done ? "done" : step >= 6 ? "running" : "queued") : "queued",
    },
  ];

  const timelineItems: ToolTimelineItem[] = [
    { id: "read", title: "Read src/SyncStatus.tsx", status: "done" },
    {
      id: "edit",
      title: edited ? "Edited src/SyncStatus.tsx" : "Editing src/SyncStatus.tsx",
      status: edited ? "done" : "running",
    },
    {
      id: "test",
      title: tested
        ? "Edited src/SyncStatus.test.tsx"
        : step >= 5
          ? "Editing src/SyncStatus.test.tsx"
          : "Edit src/SyncStatus.test.tsx",
      status: tested ? "done" : step >= 5 ? "running" : "queued",
    },
  ];

  return (
    <ScenarioStage slug="coding-agent" title="Coding agent" controller={controller}>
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
          <MessageScroller
            label="Coding task conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Add a retry button to the failed sync banner.</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="Agent work">
                <div className="flex w-full flex-col gap-3">
                  <Reasoning
                    title={
                      thinking ? "Thinking through the sync banner" : "Thought for 3\u00a0seconds"
                    }
                    status={thinking ? "thinking" : "done"}
                    streaming={false}
                    open={reasoningOpen}
                    onOpenChange={setReasoningOpen}
                    steps={
                      thinking
                        ? [
                            {
                              id: "where",
                              text: "The failed sync banner lives in SyncStatus and already receives the error state.",
                            },
                            {
                              id: "callback",
                              text: "The sync hook exposes one retry callback, so the button can call it directly.",
                            },
                          ]
                        : [
                            {
                              id: "reuse",
                              text: "Reuse the retry callback from the sync hook.",
                            },
                            {
                              id: "failed",
                              text: "Show the button in the failed state only.",
                            },
                            {
                              id: "test",
                              text: "Cover the click path with one test.",
                            },
                          ]
                    }
                    className="max-w-md"
                  />
                  {step >= 2 ? (
                    <Plan
                      label="Plan steps"
                      heading="Plan"
                      summary={`${planDone} of 4 steps done`}
                      items={planItems}
                      className="max-w-md"
                    />
                  ) : null}
                  {step >= 3 ? (
                    <Confirmation
                      title="Apply the plan and run the tests?"
                      description="Edits SyncStatus and its test, then runs pnpm test src/sync."
                      result={branch ?? "idle"}
                      onAllow={() => decide("approved")}
                      onDeny={() => decide("denied")}
                      allowLabel="Apply plan"
                      denyLabel="Stop"
                      approvedText="Plan approved — editing files"
                      deniedText="Stopped — no files changed"
                    />
                  ) : null}
                  {showWork ? (
                    <>
                      <ToolTimeline
                        label="File work"
                        heading={
                          tested
                            ? "Edited 2 files"
                            : step >= 5
                              ? "Editing file 2 of 2"
                              : "Editing file 1 of 2"
                        }
                        className="max-w-md"
                        items={timelineItems}
                      />
                      {step >= 5 ? (
                        <Terminal
                          label="Test run"
                          command="pnpm test src/sync"
                          status={tested ? "done" : "running"}
                          output={tested ? TEST_OUTPUT_FULL : TEST_OUTPUT_PARTIAL}
                          className="max-w-md"
                        />
                      ) : null}
                    </>
                  ) : null}
                </div>
              </Message>
            ) : null}
            {finished ? (
              <Message from="assistant" label="Agent summary">
                <Markdown flash>
                  {branch === "approved" ? SUMMARY_MARKDOWN : STOPPED_MARKDOWN}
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
  { delay: 500 },
  { delay: 900 },
  { delay: 800, gate: "approve-plan" },
  { delay: 900 },
  { delay: 900 },
  { delay: 900 },
  { delay: 800 },
];

const TEST_OUTPUT_PARTIAL = "RUN  v3.2.4 /app\n✓ retries a failed sync";
const TEST_OUTPUT_FULL = [
  "RUN  v3.2.4 /app",
  "✓ retries a failed sync",
  "✓ keeps the last attempt time",
  "",
  "Test Files  1 passed (1)",
  "Tests       3 passed (3)",
].join("\n");

const SUMMARY_MARKDOWN = [
  "Added a **Retry** button to the failed sync banner.",
  "",
  "- `SyncStatus` calls the existing retry hook and disables the button while a retry is pending",
  "- `SyncStatus.test.tsx` covers the click path",
  "",
  "```tsx",
  '<IconButton label="Retry sync" onClick={retry} disabled={pending} />',
  "```",
].join("\n");

const STOPPED_MARKDOWN = "Stopped before editing — **no files changed**.";
