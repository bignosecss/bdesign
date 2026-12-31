"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StackTrace, type StackFrame } from "@bdesign-react/StackTrace";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";
import { CopyButton } from "@/components/copy-button";

const FRAMES: StackFrame[] = [
  { function: "retrySync", file: "src/lib/sync.ts", line: 42, column: 18 },
  { function: "runSync", file: "src/app.ts", line: 12, column: 5 },
  { function: "main", file: "src/main.ts", line: 4, column: 1 },
];
const ERROR_TEXT = "TypeError: Cannot read properties of undefined (reading 'sync')";
const TRACE_PLAIN = [
  ERROR_TEXT,
  ...FRAMES.map(
    (frame) =>
      `  at ${frame.function} (${frame.file}:${frame.line}${frame.column ? `:${frame.column}` : ""})`,
  ),
].join("\n");
const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1700 }];

export const StackTraceFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const fixed = step >= 3;

  return (
    <ScenarioStage slug="stack-trace" title="Stack trace" controller={controller}>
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
            label="Stack trace conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Fix the sync test failure.</Bubble>
            </Message>
            <Message from="assistant" label="Debugging the sync failure">
              <div className="flex w-full flex-col gap-2">
                {step === 0 ? (
                  <Trace title="Reproducing the sync failure" status="running" />
                ) : null}
                {step >= 1 ? (
                  <StackTrace
                    label="Stack trace for retrySync"
                    error={ERROR_TEXT}
                    frames={FRAMES}
                    action={
                      <CopyButton
                        iconOnly
                        text={TRACE_PLAIN}
                        label="Copy trace"
                        ariaLabel="Copy trace"
                      />
                    }
                  />
                ) : null}
                {step >= 2 ? (
                  <Trace
                    title={fixed ? "Fixed the sync failure" : "Patched src/lib/sync.ts"}
                    status={fixed ? "done" : "running"}
                    meta={fixed ? "1 file" : undefined}
                  />
                ) : null}
                {fixed ? (
                  <Markdown streaming={step === 3 && !controller.reducedMotion}>
                    {
                      "Guarded the empty payload before reading `sync` in `retrySync`; the sync suite passes."
                    }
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
