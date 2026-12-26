"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import { StatusIndicator } from "@bdesign-react/StatusIndicator";
import { ToolCall } from "@bdesign-react/ToolCall";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";

export const PermissionBeforeAction = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [branch, setBranch] = useState<"approved" | "denied" | null>(null);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;
  const outcome = finished ? branch : null;

  useEffect(() => {
    setBranch(null);
  }, [controller.run]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "permission") return;
    setBranch(next);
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
  const statusLabel =
    branch === "approved"
      ? "Published 3 drafts"
      : branch === "denied"
        ? "Nothing was published"
        : step >= 2
          ? "Waiting for approval"
          : "Preparing to publish 3 drafts…";

  return (
    <ScenarioStage slug="permission" title="Permission before action" controller={controller}>
      <StageSurface>
        <Chat className="min-h-0 flex-1">
          <MessageScroller
            label="Permission conversation"
            className="min-h-0 flex-1 rounded-lg bg-surface-default"
          >
            <Message from="user">
              <Bubble>Publish the three drafts we approved yesterday.</Bubble>
            </Message>
            {step >= 1 ? (
              <div className="flex flex-col items-start gap-2">
                <StatusIndicator
                  variant={step >= 2 ? "phase" : "dots"}
                  label={statusLabel}
                  state={branch !== null || step >= 3 ? "done" : "working"}
                />
                <ToolCall
                  key={controller.run}
                  title={toolTitle}
                  status={step >= 2 ? "done" : "running"}
                  meta={toolMeta}
                  defaultOpen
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
            ) : null}
            {finished && outcome ? (
              <Message from="assistant">
                <Markdown flash>
                  {outcome === "approved"
                    ? "Published **3 drafts** to Wrenfield. They are live on your [blog](https://wrenfield.com) and newsletter.\n\n- Cold-weather battery guide\n- How long a charge should last\n- Five habits that drain a battery"
                    : "Nothing changed — your **3 drafts** are still private."}
                </Markdown>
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

const TRANSITIONS = [{ delay: 600 }, { delay: 900, gate: "permission" }, { delay: 800 }];
