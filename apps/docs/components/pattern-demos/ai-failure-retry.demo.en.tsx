"use client";

import { Chat } from "@bdesign-react/Chat";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { StreamingText } from "@bdesign-react/StreamingText";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const FailureAndRetry = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [retryRequested, setRetryRequested] = useState(false);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const failed = step === 2 && !retryRequested;
  const retrying = !finished && (step === 3 || (step === 2 && retryRequested));

  useEffect(() => {
    setRetryRequested(false);
  }, [controller.run]);
  const items: ToolTimelineItem[] = [
    {
      id: "read",
      title: "Read the changelog",
      status: step >= 1 ? "done" : "queued",
    },
    {
      id: "notes",
      title: failed
        ? "Couldn't generate release notes"
        : finished
          ? "Wrote release notes"
          : "Generating release notes",
      status: failed ? "error" : step >= 1 && !finished ? "running" : finished ? "done" : "queued",
    },
  ];
  const heading = failed
    ? "Failed after 2 steps"
    : retrying
      ? "Retrying step 2 of 2"
      : finished
        ? "Synced in 2 steps"
        : "Running step 2 of 2";
  const statusLabel = failed
    ? "Sync failed"
    : retrying
      ? "Retrying release notes…"
      : finished
        ? "Synced the changelog"
        : "Syncing the changelog…";

  const retry = () => {
    if (controller.gate !== "retry") return;
    setRetryRequested(true);
    controller.resolveGate();
  };

  return (
    <ScenarioStage slug="failure-retry" title="Failure and retry" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="Retry conversation"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user">Sync the changelog and draft the release notes.</Message>
            {step >= 1 ? (
              <Message from="assistant" label="Sync progress">
                <div className="flex w-full flex-col gap-3">
                  <StatusIndicator
                    variant="phase"
                    label={statusLabel}
                    state={failed ? "error" : finished ? "done" : "working"}
                  />
                  <ToolTimeline
                    label="Sync steps"
                    heading={heading}
                    className="max-w-72"
                    items={items}
                  />
                </div>
              </Message>
            ) : null}
            {failed ? (
              <Message
                from="assistant"
                state="error"
                onRetry={retry}
                retryLabel="Retry"
                errorLabel="Response failed"
              >
                {PARTIAL_TEXT}
              </Message>
            ) : null}
            {retrying ? (
              <Message from="assistant" state="streaming">
                <div className="flex flex-col gap-1.5">
                  <span>{PARTIAL_TEXT}</span>
                  {controller.reducedMotion ? (
                    <StreamingText variant="fade" blocks={[RESUME_TEXT]} />
                  ) : (
                    <StreamingText variant="typewriter" text={RESUME_TEXT} />
                  )}
                </div>
              </Message>
            ) : null}
            {finished ? (
              <Message from="assistant">
                <StreamingText variant="fade" blocks={FINAL_BLOCKS} />
              </Message>
            ) : null}
          </MessageScroller>
          <PromptInput
            label="Message"
            placeholder="Ask a follow-up…"
            submitLabel="Send"
            stopLabel="Stop generating"
            value={value}
            onValueChange={setValue}
            onSubmit={() => setValue("")}
          />
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [{ delay: 600 }, { delay: 900, gate: "retry" }, { delay: 700 }, { delay: 900 }];

const PARTIAL_TEXT = "I found 4 changes since v0.5.2 and started writing the release notes.";
const RESUME_TEXT = "Picking up where it stopped…";
const FINAL_BLOCKS = [
  "Synced the changelog and drafted the release notes.",
  "The notes cover 4 fixes and 1 performance improvement since v0.5.2.",
];
