"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { ToolCall } from "@bdesign-react/ToolCall";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@bdesign-react/ComposerLane";

export const PermissionBeforeAction = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [branch, setBranch] = useState<"approved" | "denied" | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const outcome = finished ? branch : null;

  useEffect(() => {
    setBranch(null);
    setDetailsOpen(true);
  }, [controller.run]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "permission") return;
    setBranch(next);
    setDetailsOpen(false);
    controller.resolveGate();
  };

  const toolTitle =
    branch === "approved"
      ? "Published 3 drafts"
      : branch === "denied"
        ? "Prepared 3 drafts"
        : step >= 2
          ? "Prepared 3 drafts"
          : "Checking 3 draft posts";
  const toolMeta =
    branch === "approved"
      ? "Live"
      : branch === "denied"
        ? "No changes"
        : step >= 2
          ? "wrenfield.com"
          : "3 drafts";
  const toolStatus = branch === null && step < 2 ? "running" : "done";

  return (
    <ScenarioStage slug="permission" title="Permission before action" controller={controller}>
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
            label="Permission conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Publish the three drafts we approved yesterday.</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="Permission check">
                <div className="flex w-full flex-col gap-2">
                  <ToolCall
                    title={toolTitle}
                    status={toolStatus}
                    meta={toolMeta}
                    open={detailsOpen}
                    onOpenChange={setDetailsOpen}
                    className="max-w-md"
                  >
                    <ul className="flex flex-col gap-1.5">
                      <li>Cold-weather battery guide</li>
                      <li>How long a charge should last</li>
                      <li>Five habits that drain a battery</li>
                      <li className="text-content-primary">Destination: wrenfield.com blog</li>
                    </ul>
                  </ToolCall>
                  {step >= 2 ? (
                    <Confirmation
                      title="Publish 3 drafts to Wrenfield?"
                      description="This makes them public on your blog and newsletter."
                      result={branch ?? "idle"}
                      onAllow={() => decide("approved")}
                      onDeny={() => decide("denied")}
                      allowLabel="Allow"
                      denyLabel="Deny"
                      approvedText="Approved — the action is live"
                      deniedText="Denied — nothing happened"
                    />
                  ) : null}
                </div>
              </Message>
            ) : null}
            {finished && outcome ? (
              <Message from="assistant" label="Permission outcome">
                <Markdown flash>
                  {outcome === "approved"
                    ? "Published **3 drafts** to Wrenfield. They are live on your [blog](https://wrenfield.com) and newsletter.\n\n- Cold-weather battery guide\n- How long a charge should last\n- Five habits that drain a battery"
                    : "Nothing changed — your **3 drafts** are still private."}
                </Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [{ delay: 600 }, { delay: 900, gate: "permission" }, { delay: 800 }];
