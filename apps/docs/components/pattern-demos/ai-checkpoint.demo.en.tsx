"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Checkpoint } from "@bdesign-react/Checkpoint";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

const TRANSITIONS = [{ delay: 1000 }, { delay: 2400 }];

export const CheckpointFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [restored, setRestored] = useState(false);
  const step = controller.step;
  const planned = step >= 1;
  const editing = step >= 1 && !restored;

  useEffect(() => {
    setRestored(false);
    setValue("");
  }, [controller.run]);

  useEffect(() => {
    if (step >= 2) setRestored(true);
  }, [step]);

  return (
    <ScenarioStage slug="checkpoint" title="Checkpoint" controller={controller}>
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
            label="Checkpoint conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Rename the sync helper and update its call sites.</Bubble>
            </Message>
            <Message from="assistant" label="Plan">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={planned ? "Planned the rename" : "Planning the rename"}
                  status={planned ? "done" : "running"}
                />
              </div>
            </Message>
            {step >= 1 ? (
              <div className="flex w-full flex-col gap-2">
                <Checkpoint
                  title="Checkpoint before editing files"
                  meta="3 files"
                  state={restored ? "restored" : "saved"}
                  onRestore={() => setRestored(true)}
                />
              </div>
            ) : null}
            {editing ? (
              <Message from="assistant" label="Edits">
                <div className="flex w-full flex-col gap-2">
                  <Trace title="Edited 3 files" status="done" meta="+12 −8" />
                  <Markdown>
                    {
                      "Renamed `sync` to `retrySync` in `src/lib/sync.ts`, `src/hooks/useSync.ts`, and `src/app.ts`."
                    }
                  </Markdown>
                </div>
              </Message>
            ) : null}
            {restored ? (
              <Message from="system">Restored the checkpoint and undid 3 file edits.</Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};
