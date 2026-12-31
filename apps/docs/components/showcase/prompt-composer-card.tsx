"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Context } from "@bdesign-react/Context";
import { IconButton } from "@bdesign-react/IconButton";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageRail, type MessageRailItem } from "@bdesign-react/MessageRail";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { ModelSelector } from "@bdesign-react/ModelSelector";
import { PromptInput, type PromptInputAttachment } from "@bdesign-react/PromptInput";
import { Suggestion, type SuggestionItem } from "@bdesign-react/Suggestion";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ComposerLane } from "@bdesign-react/ComposerLane";
import { getShowcase } from "@/lib/content/showcase";
import { formatMessage, localePath } from "@/lib/i18n";
import { useCoarsePointer } from "@/lib/use-coarse-pointer";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Turn = {
  id: string;
  user: string;
  files?: PromptInputAttachment[];
  assistant: string;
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

function scrollBehavior(): ScrollBehavior {
  return typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
}

function findRegion(root: HTMLElement | null) {
  return root?.querySelector<HTMLElement>('[role="region"]') ?? null;
}

function jumpToMessage(root: HTMLElement | null, index: number, behavior: ScrollBehavior) {
  const region = findRegion(root);
  const target = root?.querySelector<HTMLElement>(`[data-rail-message="${index}"]`);
  if (!region || !target) return;
  const top =
    target.getBoundingClientRect().top - region.getBoundingClientRect().top + region.scrollTop - 8;
  region.scrollTo({ top, behavior });
}

function scrollToBottom(root: HTMLElement | null, behavior: ScrollBehavior) {
  const region = findRegion(root);
  if (region) region.scrollTo({ top: region.scrollHeight, behavior });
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
    })),
  );
  const [seq, setSeq] = useState(0);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(copy.turns.length - 1);
  const listRef = useRef<HTMLDivElement>(null);
  const pendingBottomRef = useRef(false);

  const modelLabel = copy.selector.models.find((item) => item.id === model)?.label ?? model;
  const effortLabel = copy.selector.efforts.find((item) => item.id === effort)?.label ?? effort;
  const railItems: MessageRailItem[] = turns.map((turn) => ({
    id: turn.id,
    user: turn.user,
    assistant: turn.assistant,
  }));
  const suggestions: SuggestionItem[] = copy.suggestions.map((item) => ({
    id: item.id,
    label: item.label,
    prompt: item.prompt,
  }));

  useEffect(() => {
    if (!pendingBottomRef.current) return;
    pendingBottomRef.current = false;
    scrollToBottom(listRef.current, scrollBehavior());
  }, [turns]);

  // `scroll-initial-target` on the last block brings the newest content into view during the
  // first layout, before hydration; this layout effect is the fallback for browsers without it
  // and still runs before paint after hydration. Chat measures and applies the overlay inset in
  // its own layout effect before this runs, and any later clamp lands on the bottom position.
  useIsomorphicLayoutEffect(() => {
    scrollToBottom(listRef.current, "auto");
  }, []);

  function addAttachment() {
    const next = copy.attachments.find((file) => !attachments.some((item) => item.id === file.id));
    if (next) setAttachments((current) => [...current, next]);
  }

  function sendPrompt(text: string, files: PromptInputAttachment[] = [], reply?: string) {
    const trimmed = text.trim();
    if (!trimmed && files.length === 0) return;
    const id = `follow-up-${seq}`;
    const nextIndex = turns.length;
    const assistant =
      reply ??
      (files.length > 0
        ? formatMessage(copy.replies.withFiles, {
            files: files.map((file) => file.label).join(", "),
            model: modelLabel,
            effort: effortLabel,
          })
        : formatMessage(copy.replies.fallback, { model: modelLabel, effort: effortLabel }));
    pendingBottomRef.current = true;
    setTurns((current) => [
      ...current,
      {
        id,
        user: trimmed || copy.attachmentOnly,
        files,
        assistant,
      },
    ]);
    setActiveIndex(nextIndex);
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
        // Touch devices hide the jump rail and keep the composer in flow so a thumb-scrolled
        // transcript can never pass under the floating composer; fine pointers get the overlay.
        composerPlacement={coarsePointer ? "stacked" : "overlay"}
        composer={
          <ComposerLane rail className="pl-5 pr-5 pointer-fine:pl-16">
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
                <IconButton
                  label={copy.input.addAttachmentLabel}
                  variant="ghost"
                  size="sm"
                  className="text-content-navigation hover:text-content-primary focus-visible:text-content-primary"
                  onClick={addAttachment}
                  disabled={attachments.length >= copy.attachments.length}
                >
                  <PaperclipIcon />
                </IconButton>
              }
              toolbarEnd={
                <>
                  <span className="hidden sm:inline-flex">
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
            ref={listRef}
            label={copy.conversationLabel}
            className="bd-composer-scroller h-full"
          >
            <div className="ps-3 pe-3 pointer-fine:ps-14">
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
                  <Message from="assistant" label={copy.assistantLabel}>
                    <Markdown>{turn.assistant}</Markdown>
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
          <MessageRail
            label={copy.railLabel}
            items={railItems}
            activeIndex={activeIndex}
            previewIndex={previewIndex}
            onPreviewIndexChange={setPreviewIndex}
            onJump={(_item, index) => {
              setActiveIndex(index);
              jumpToMessage(listRef.current, index, scrollBehavior());
            }}
          />
        </div>
      </Chat>
    </ShowcaseTile>
  );
}
