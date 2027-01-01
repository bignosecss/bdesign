"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Context } from "@bdesign-react/Context";
import { IconButton } from "@bdesign-react/IconButton";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { ModelSelector } from "@bdesign-react/ModelSelector";
import { PromptInput, type PromptInputAttachment } from "@bdesign-react/PromptInput";
import { Suggestion, type SuggestionItem } from "@bdesign-react/Suggestion";
import { Tooltip, TooltipContent, TooltipTrigger } from "@bdesign-react/Tooltip";
import { Trace } from "@bdesign-react/Trace";
import { WorkLog } from "@bdesign-react/WorkLog";
import { useState } from "react";
import { ComposerLane } from "@bdesign-react/ComposerLane";
import { CopyButton } from "@/components/copy-button";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useCoarsePointer } from "@/lib/use-coarse-pointer";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

type TurnWork = {
  title: string;
  meta: string;
  step: string;
};

type Turn = {
  id: string;
  user: string;
  files?: PromptInputAttachment[];
  assistant: string;
  work?: TurnWork;
};

function PaperclipIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      <path d="M11.5 4.5l-5.6 5.6a1.8 1.8 0 1 0 2.6 2.6l5.6-5.6a3.2 3.2 0 0 0-4.5-4.5L4.2 8.5" />
    </svg>
  );
}

export function PromptComposerCard() {
  const locale = useLocale();
  const coarsePointer = useCoarsePointer();
  const copy = getShowcase(locale).promptComposer;
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState<PromptInputAttachment[]>(() =>
    copy.attachments.slice(0, 1),
  );
  const [model, setModel] = useState(copy.selector.models[0]?.id ?? "");
  const [effort, setEffort] = useState(
    copy.selector.efforts.find((item) => item.id === "medium")?.id ??
      copy.selector.efforts[0]?.id ??
      "",
  );
  const [turns, setTurns] = useState<Turn[]>(() =>
    copy.turns.map((turn) => ({
      id: turn.id,
      user: turn.user,
      files: turn.files?.map((label) => ({ id: label, label })),
      assistant: turn.assistant,
      ...(turn.work ? { work: turn.work } : {}),
    })),
  );
  const [seq, setSeq] = useState(0);

  const modelLabel = copy.selector.models.find((item) => item.id === model)?.label ?? model;
  const effortLabel = copy.selector.efforts.find((item) => item.id === effort)?.label ?? effort;
  const suggestions: SuggestionItem[] = copy.suggestions.map((item) => ({
    id: item.id,
    label: item.label,
    prompt: item.prompt,
  }));

  function addAttachment() {
    const next = copy.attachments.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  }

  function sendPrompt(text: string, files: PromptInputAttachment[] = [], reply?: string) {
    const trimmed = text.trim();
    if (!trimmed && files.length === 0) return;
    const id = `follow-up-${seq}`;
    const assistant =
      reply ??
      (files.length > 0
        ? formatMessage(copy.replies.withFiles, {
            files: files.map((file) => file.label).join(", "),
            model: modelLabel,
            effort: effortLabel,
          })
        : formatMessage(copy.replies.fallback, { model: modelLabel, effort: effortLabel }));
    setTurns((current) => [
      ...current,
      {
        id,
        user: trimmed || copy.attachmentOnly,
        files,
        assistant,
      },
    ]);
    setSeq((current) => current + 1);
    setValue("");
    setAttachments([]);
  }

  return (
    <ShowcaseTile
      slot="prompt-composer"
      label={copy.label}
      badge={copy.badge}
      href={localePath(locale, "/docs/components/prompt-input")}
      linkLabel={copy.linkLabel}
    >
      <Chat
        className="h-[30rem] min-w-0 overflow-hidden"
        // Touch devices keep the composer in flow so a thumb-scrolled transcript can never
        // pass under the floating composer; fine pointers get the overlay.
        composerPlacement={coarsePointer ? "stacked" : "overlay"}
        composer={
          // The card is a raised plate, so the lane strip that masks transcript bleed
          // matches the plate instead of the page canvas. The compact card omits the
          // message rail, so both gutters stay symmetric and the composer keeps its width.
          <ComposerLane className="[--surface-page:var(--surface-raised)] px-5">
            <PromptInput
              label={copy.input.label}
              placeholder={copy.input.placeholder}
              submitLabel={copy.input.submitLabel}
              stopLabel={copy.input.stopLabel}
              keyboardHint={copy.input.keyboardHint}
              value={value}
              onValueChange={setValue}
              onSubmit={() => sendPrompt(value, attachments)}
              attachments={attachments}
              onRemoveAttachment={(id) =>
                setAttachments((current) => current.filter((item) => item.id !== id))
              }
              toolbar={
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <IconButton
                        label={copy.input.addAttachmentLabel}
                        variant="ghost"
                        size="sm"
                        className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                        onClick={addAttachment}
                        disabled={attachments.length >= copy.attachments.length}
                      />
                    }
                  >
                    <PaperclipIcon />
                  </TooltipTrigger>
                  <TooltipContent>{copy.input.addAttachmentLabel}</TooltipContent>
                </Tooltip>
              }
              toolbarEnd={
                <>
                  <span className="hidden @min-[620px]:inline-flex">
                    <Context
                      size="sm"
                      label={copy.context.label}
                      title={copy.context.title}
                      used={copy.context.used}
                      limit={copy.context.limit}
                      items={copy.context.items}
                      usageLabel={copy.context.usageLabel}
                      breakdownLabel={copy.context.breakdownLabel}
                    />
                  </span>
                  <ModelSelector
                    className="min-w-0"
                    label={copy.selector.label}
                    modelLabel={copy.selector.modelLabel}
                    effortLabel={copy.selector.effortLabel}
                    models={copy.selector.models}
                    model={model}
                    onModelChange={setModel}
                    efforts={copy.selector.efforts}
                    effort={effort}
                    onEffortChange={setEffort}
                  />
                </>
              }
            />
          </ComposerLane>
        }
      >
        <div className="relative min-h-0 flex-1">
          <MessageScroller
            label={copy.conversationLabel}
            stickToBottom
            jumpLabel={copy.jumpLabel}
            className="bd-composer-scroller h-full"
          >
            <div data-transcript-column="" className="px-5">
              {turns.map((turn, index) => (
                <div key={turn.id} data-rail-message={index} className="flex flex-col gap-2">
                  <Message from="user">
                    <Bubble>
                      {turn.user}
                      {turn.files?.length ? (
                        <span className="mt-1 block text-caption text-content-secondary">
                          {turn.files.map((file) => file.label).join(", ")}
                        </span>
                      ) : null}
                    </Bubble>
                  </Message>
                  <Message
                    from="assistant"
                    label={copy.assistantLabel}
                    actions={
                      <div className="-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0">
                        <CopyButton
                          iconOnly
                          text={turn.assistant}
                          ariaLabel={copy.copyActionLabel}
                        />
                      </div>
                    }
                  >
                    <div className="flex w-full min-w-0 flex-col gap-2">
                      {turn.work ? (
                        <WorkLog
                          status="done"
                          title={turn.work.title}
                          meta={turn.work.meta}
                          className="w-full"
                        >
                          <Trace title={turn.work.step} status="done" />
                        </WorkLog>
                      ) : null}
                      <Markdown>{turn.assistant}</Markdown>
                    </div>
                  </Message>
                </div>
              ))}
              <div className="pt-1 [scroll-initial-target:nearest]">
                <Suggestion
                  label={copy.suggestionsLabel}
                  items={suggestions}
                  onSelect={(item) => {
                    const suggestion = copy.suggestions.find(
                      (candidate) => candidate.id === item.id,
                    );
                    sendPrompt(
                      suggestion?.prompt ?? item.prompt ?? item.label,
                      [],
                      suggestion?.reply,
                    );
                  }}
                />
              </div>
            </div>
          </MessageScroller>
        </div>
      </Chat>
    </ShowcaseTile>
  );
}
