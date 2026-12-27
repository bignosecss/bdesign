"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Button } from "@bdesign-react/Button";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StackTrace, type StackFrame } from "@bdesign-react/StackTrace";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useRef, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

const FRAMES: StackFrame[] = [
  { function: "retrySync", file: "src/lib/sync.ts", line: 42, column: 18 },
  { function: "runSync", file: "src/app.ts", line: 12, column: 5 },
  { function: "main", file: "src/main.ts", line: 4, column: 1 },
];
const ERROR_TEXT = "TypeError: Cannot read properties of undefined (reading 'sync')";
const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1700 }];

export const StackTraceFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const step = controller.step;
  const fixed = step >= 3;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    setValue("");
    setCopied(false);
  }, [controller.run]);

  const copyTrace = async () => {
    const text = [
      ERROR_TEXT,
      ...FRAMES.map(
        (frame) =>
          `  at ${frame.function} (${frame.file}:${frame.line}${frame.column ? `:${frame.column}` : ""})`,
      ),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 2000);
  };

  return (
    <ScenarioStage slug="stack-trace" title="Stack trace" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <div className="bg-surface-default px-2 pb-2 pt-3">
              <PromptInput
                label="Message"
                placeholder="Ask a follow-up…"
                submitLabel="Send"
                stopLabel="Stop generating"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </div>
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
                      <>
                        <Button variant="text" size="xs" onClick={copyTrace}>
                          {copied ? "Copied" : "Copy trace"}
                        </Button>
                        <span role="status" aria-live="polite" className="sr-only">
                          {copied ? "Trace copied" : ""}
                        </span>
                      </>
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
                  <Markdown streaming={step === 3 && !controller.reducedMotion} caret={false}>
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
