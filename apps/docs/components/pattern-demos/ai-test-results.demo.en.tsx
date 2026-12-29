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
      { id: "retry", name: "retries a failed request", status: "passed", duration: "8ms" },
      { id: "banner", name: "renders a sync banner", status: "passed", duration: "12ms" },
      { id: "empty", name: "hides the banner when idle", status: "skipped" },
      { id: "queue", name: "queues a follow-up message", status: "passed", duration: "6ms" },
    ];
  }
  return [
    { id: "retry", name: "retries a failed request", status: "passed", duration: "8ms" },
    {
      id: "banner",
      name: "renders a sync banner",
      status: failed ? "failed" : "running",
      duration: failed ? "14ms" : undefined,
      failure: failed
        ? "Expected the retry button to say “Saved”\nReceived “Sync failed”"
        : undefined,
    },
    { id: "empty", name: "hides the banner when idle", status: "skipped" },
    {
      id: "queue",
      name: "queues a follow-up message",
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

  useEffect(() => {
    setRerun(false);
  }, [controller.run]);

  return (
    <ScenarioStage slug="test-results" title="Test results" controller={controller}>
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
            label="Test results conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Add the retry guard and run the sync tests.</Bubble>
            </Message>
            <Message from="assistant" label="Test run">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={passedAll ? "Tests passed" : failed ? "Ran 4 tests" : "Running sync tests"}
                  status={passedAll ? "done" : failed ? "error" : "running"}
                  meta={
                    passedAll
                      ? "3 passed · 1 skipped"
                      : failed
                        ? "1 failed"
                        : step === 0
                          ? "1 running"
                          : undefined
                  }
                />
                <TestResults
                  label="Sync tests"
                  heading="Sync tests"
                  summary={
                    passedAll
                      ? "3 passed · 1 skipped"
                      : failed
                        ? "2 passed · 1 failed · 1 skipped"
                        : "1 passed · 1 running · 1 skipped · 1 queued"
                  }
                  action={
                    failed ? (
                      <Button variant="text" size="xs" onClick={() => setRerun(true)}>
                        Rerun failed
                      </Button>
                    ) : undefined
                  }
                  items={items}
                />
                {passedAll ? (
                  <Markdown streaming={step === 3 && !controller.reducedMotion} caret={false}>
                    {"Added a retry guard around the sync request and reran the suite."}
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
