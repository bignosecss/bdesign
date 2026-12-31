"use client";

import { ArtifactPanel, type ArtifactPanelHandle } from "@bdesign-react/ArtifactPanel";
import { Bubble } from "@bdesign-react/Bubble";
import { Button } from "@bdesign-react/Button";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Text } from "@bdesign-react/Text";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { WorkLog } from "@bdesign-react/WorkLog";
import { useEffect, useRef, useState } from "react";
import { ScenarioStage, useScriptedScenario } from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const LongTaskWithArtifact = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const panelRef = useRef<ArtifactPanelHandle>(null);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const doneCount = finished ? TOTAL_STEPS : Math.max(0, step - 1);
  const items: ToolTimelineItem[] = STEP_TITLES.map((titles, index) => {
    const status: NonNullable<ToolTimelineItem["status"]> =
      index < doneCount ? "done" : step >= 1 && index === doneCount ? "running" : "queued";
    return { id: STEP_IDS[index] ?? `step-${index}`, title: titles[status], status };
  });

  useEffect(() => {
    setOpen(false);
  }, [controller.run]);

  useEffect(() => {
    if (!finished) return;
    if (panelRef.current) panelRef.current.requestOpen(true, { focus: false });
    else setOpen(true);
  }, [finished]);

  const heading = finished
    ? "Finished in 3 steps"
    : `Working for ${Math.min(Math.max(step, 1), TOTAL_STEPS)}s`;

  return (
    <ScenarioStage slug="long-task" title="Long task with artifact" controller={controller}>
      <ArtifactPanel
        ref={panelRef}
        open={open}
        onOpenChange={setOpen}
        label="Checklist artifact"
        mode="push"
        className="h-[34rem] w-full min-w-0 rounded-none border-0 sm:h-[36rem]"
        panel={<ArtifactPreview />}
      >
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
          <div className="flex shrink-0 justify-end px-2 pt-2">
            <Button
              type="button"
              variant="outlined"
              size="sm"
              onClick={() => panelRef.current?.requestOpen(!open, { focus: true })}
            >
              {open ? "Close panel" : "Open artifact"}
            </Button>
          </div>
          <MessageScroller
            label="Task conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Turn my launch notes into a checklist document.</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="Task progress">
                <WorkLog
                  status={finished ? "done" : "running"}
                  title={heading}
                  announcement={finished ? "Task complete" : "Working on the task"}
                  className="max-w-md"
                >
                  <ToolTimeline label="Task steps" items={items} />
                </WorkLog>
              </Message>
            ) : null}
            {finished ? (
              <Message from="assistant">
                <Markdown flash>
                  {"The **launch checklist** is ready in the artifact panel."}
                </Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </ArtifactPanel>
    </ScenarioStage>
  );
};

const TOTAL_STEPS = 3;
const TRANSITIONS = [{ delay: 600 }, { delay: 800 }, { delay: 800 }, { delay: 800 }];
const STEP_IDS = ["notes", "draft", "format"];
const STEP_TITLES = [
  { queued: "Read source notes", running: "Reading source notes", done: "Read source notes" },
  {
    queued: "Draft checklist items",
    running: "Drafting checklist items",
    done: "Drafted checklist items",
  },
  {
    queued: "Format the artifact",
    running: "Formatting the artifact",
    done: "Formatted the artifact",
  },
] as const;

function ArtifactPreview() {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Text as="h3" size="label-md">
          Launch checklist
        </Text>
        <Text as="p" size="body-sm" tone="secondary">
          Prepared from 4 launch notes.
        </Text>
      </div>
      <ol className="flex list-decimal flex-col gap-2 pl-4 text-body-sm text-content-secondary marker:text-content-tertiary">
        <li className="min-w-0 wrap-anywhere">Confirm the 20% launch discount</li>
        <li className="min-w-0 wrap-anywhere">Schedule the email newsletter for 09:00</li>
        <li className="min-w-0 wrap-anywhere">Publish the hero image and short video</li>
        <li className="min-w-0 wrap-anywhere">Check the changelog entry</li>
      </ol>
    </div>
  );
}
