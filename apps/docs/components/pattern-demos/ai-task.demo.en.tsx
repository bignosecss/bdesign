"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Task, type TaskItem } from "@bdesign-react/Task";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TASKS: Omit<TaskItem, "status">[] = [
  { id: "read", title: "Read the sync helper", file: "src/lib/sync.ts" },
  { id: "retry", title: "Route fetches through retry", file: "src/lib/sync.ts" },
  { id: "hook", title: "Update the sync hook", file: "src/hooks/useSync.ts" },
  { id: "test", title: "Add a regression test", file: "src/lib/sync.test.ts" },
];

const TRANSITIONS = [
  { delay: 900 },
  { delay: 1400 },
  { delay: 1400 },
  { delay: 1400 },
  { delay: 1600 },
];

export const TaskFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const finished = step >= TASKS.length;
  const items: TaskItem[] = TASKS.map((task, index) => ({
    ...task,
    status: index < step ? "done" : index === step ? "running" : "queued",
  }));

  return (
    <ScenarioStage slug="task" title="Task" controller={controller}>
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
            label="Task conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Ship the sync pipeline refactor.</Bubble>
            </Message>
            <Message from="assistant" label="Task checklist">
              <div className="flex w-full flex-col gap-2">
                <Task label="Refactor tasks" heading="Refactor sync pipeline" items={items} />
                {finished ? (
                  <Markdown
                    streaming={step === TASKS.length && !controller.reducedMotion}
                    caret={false}
                  >
                    {
                      "Retry requests now go through the shared helper in `src/lib/sync.ts`; the hook and regression test are updated."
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
