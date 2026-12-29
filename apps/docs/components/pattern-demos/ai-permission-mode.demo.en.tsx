"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Confirmation } from "@bdesign-react/Confirmation";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import {
  PermissionMode,
  type PermissionModeId,
  type PermissionModeOption,
} from "@bdesign-react/PermissionMode";
import { PromptInput } from "@bdesign-react/PromptInput";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

const MODES: PermissionModeOption[] = [
  {
    id: "approval-required",
    label: "Supervised",
    description: "Ask before commands and file changes.",
  },
  {
    id: "auto-accept-edits",
    label: "Auto-accept edits",
    description: "Auto-approve edits, ask before other actions.",
  },
  {
    id: "auto",
    label: "Auto",
    description: "Supported providers approve routine actions; others still ask.",
  },
  {
    id: "full-access",
    label: "Full access",
    description: "Allow commands and edits without prompts.",
  },
];

const TRANSITIONS = [
  { delay: 800 },
  { delay: 1000, gate: "permission" },
  { delay: 900 },
  { delay: 1100 },
];

type Outcome = "approved" | "denied" | "auto" | null;

export const PermissionModeFlow = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const { gate, resolveGate } = controller;
  const [value, setValue] = useState("");
  const [mode, setMode] = useState<PermissionModeId>("approval-required");
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [autoBy, setAutoBy] = useState<string | null>(null);
  const step = controller.step;
  const finished = step >= 4;

  useEffect(() => {
    setValue("");
    setMode("approval-required");
    setOutcome(null);
    setAutoBy(null);
  }, [controller.run]);

  // A permissive mode skips the manual gate and records which mode approved.
  useEffect(() => {
    if (gate !== "permission" || outcome !== null || mode === "approval-required") return;
    setOutcome("auto");
    setAutoBy(MODES.find((option) => option.id === mode)?.label ?? mode);
    resolveGate();
  }, [gate, mode, outcome, resolveGate]);

  const decide = (next: "approved" | "denied") => {
    if (controller.gate !== "permission" || outcome !== null) return;
    setOutcome(next);
    controller.resolveGate();
  };

  const denied = outcome === "denied";

  return (
    <ScenarioStage slug="permission-mode" title="Permission mode" controller={controller}>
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
                toolbarEnd={
                  <PermissionMode
                    label="Permission mode"
                    modes={MODES}
                    mode={mode}
                    onModeChange={setMode}
                  />
                }
              />
            </ComposerLane>
          }
        >
          <MessageScroller
            label="Permission mode conversation"
            stickToBottom
            jumpLabel="Jump to latest"
            className="min-h-0 flex-1"
          >
            <Message from="user">
              <Bubble>Rename sync to retrySync across src/.</Bubble>
            </Message>
            <Message from="assistant" label="Permission check">
              <div className="flex w-full flex-col gap-2">
                <Trace
                  title={step >= 1 ? "Checked 3 references" : "Checking references in src/"}
                  status={step >= 1 ? "done" : "running"}
                  meta={step >= 1 ? "3 files" : undefined}
                />
                {step >= 2 ? (
                  outcome === "auto" ? (
                    <Trace
                      title={`Auto-approved by ${autoBy ?? "mode"}`}
                      status="done"
                      meta="no prompt"
                    />
                  ) : (
                    <Confirmation
                      title="Rename sync to retrySync in 3 files?"
                      description="This edits src/lib/sync.ts, src/hooks/useSync.ts and src/lib/sync.test.ts."
                      result={outcome === "approved" || outcome === "denied" ? outcome : "idle"}
                      onAllow={() => decide("approved")}
                      onDeny={() => decide("denied")}
                      allowLabel="Allow edits"
                      denyLabel="Deny"
                      approvedText="Allowed — proceeding with edits"
                      deniedText="Denied — no files changed"
                    />
                  )
                ) : null}
                {step >= 3 ? (
                  <Trace
                    title={
                      denied
                        ? "No files changed"
                        : step >= 4
                          ? "Renamed 3 references"
                          : "Renaming sync to retrySync"
                    }
                    status={denied || step >= 4 ? "done" : "running"}
                    meta={denied ? undefined : "3 files"}
                  />
                ) : null}
                {finished ? (
                  <Markdown streaming={step === 4 && !controller.reducedMotion} caret={false}>
                    {denied
                      ? "Nothing changed — `sync` is still the helper name."
                      : "Renamed `sync` to `retrySync` across 3 files and updated every import."}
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
