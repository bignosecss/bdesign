"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Subagent } from "@bdesign-react/Subagent";
import { ToolTimeline, type ToolTimelineItem } from "@bdesign-react/ToolTimeline";
import { Trace } from "@bdesign-react/Trace";
import { useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const TRANSITIONS = [{ delay: 900 }, { delay: 1500 }, { delay: 1700 }];

export const SubagentDelegation = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const step = controller.step;
  const auditDone = step >= 2;
  const docsStarted = step >= 1;
  const finished = step >= 3;
  const exploreItems: ToolTimelineItem[] = [
    {
      id: "read",
      title: auditDone ? "Read src/auth/session.ts" : "Reading src/auth/session.ts",
      status: auditDone ? "done" : "running",
      meta: auditDone ? "1 file" : undefined,
    },
    {
      id: "search",
      title: auditDone ? "Searched for redirect handlers" : "Searching for redirect handlers",
      status: auditDone ? "done" : "queued",
      meta: auditDone ? "2 matches" : undefined,
    },
    {
      id: "check",
      title: "Checked the cookie rotation path",
      status: auditDone ? "done" : "queued",
    },
  ];
  const docsItems: ToolTimelineItem[] = [
    {
      id: "guide",
      title: docsStarted ? "Updated docs/migration.md" : "Waiting for the audit result",
      status: finished ? "done" : docsStarted ? "running" : "queued",
    },
  ];

  return (
    <ScenarioStage slug="subagent" title="Subagent" controller={controller}>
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
            label="Subagent conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Audit the auth middleware and update the migration guide.</Bubble>
            </Message>
            <Message from="assistant" label="Orchestrator and subagents">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={finished ? "Coordinated the auth audit" : "Coordinating the auth audit"}
                  status={finished ? "done" : "running"}
                  meta="2 subagents"
                />
                <Subagent
                  title={auditDone ? "Audited the auth middleware" : "Auditing the auth middleware"}
                  status={auditDone ? "done" : "running"}
                  meta="Explore agent · 3 tool calls"
                  defaultOpen
                >
                  <ToolTimeline label="Explore agent activity" items={exploreItems} />
                </Subagent>
                <Subagent
                  title={finished ? "Updated the migration guide" : "Updating the migration guide"}
                  status={finished ? "done" : docsStarted ? "running" : "queued"}
                  meta="Docs agent · 1 tool call"
                  defaultOpen
                >
                  <ToolTimeline label="Docs agent activity" items={docsItems} />
                </Subagent>
                {finished ? (
                  <Markdown streaming={step === 3 && !controller.reducedMotion} caret={false}>
                    {
                      "Both delegated tasks finished: the audit found two unchecked redirect handlers, and the migration guide now names the session-cookie step."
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
