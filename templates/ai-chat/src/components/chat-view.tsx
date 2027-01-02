import {
  Badge,
  Bubble,
  IconButton,
  Markdown,
  Message,
  MessageRail,
  MessageScroller,
  ProgressiveBlur,
  Reasoning,
  Sources,
  Suggestion,
  ToolCall,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  WorkLog,
  type WorkLogStatus,
} from "bdesign-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Copy } from "../i18n/messages";
import { buildRailItems, resolveActiveRailIndex, resolveTranscriptTopInset } from "../model/rail";
import type { ChatMessage } from "../model/types";
import { CheckIcon, CopyIcon, LogoIcon, ResetIcon } from "./icons";

type ChatViewProps = {
  copy: Copy;
  messages: ChatMessage[];
  generating: boolean;
  copiedMessageId: string | null;
  onSuggestion: (prompt: string) => void;
  onCopy: (message: ChatMessage) => void;
  onRegenerate: () => void;
};

function AssistantTurn({
  message,
  copy,
  canRegenerate,
  generating,
  copied,
  onCopy,
  onRegenerate,
}: {
  message: ChatMessage;
  copy: Copy;
  canRegenerate: boolean;
  generating: boolean;
  copied: boolean;
  onCopy: (message: ChatMessage) => void;
  onRegenerate: () => void;
}) {
  const streaming = message.status === "streaming";
  const thinking = streaming && message.text.length === 0;
  const meta = message.meta;
  const reasoningSteps = meta?.reasoningSteps?.map((step, index) => ({
    id: `${message.id}-step-${index}`,
    text: step,
  }));
  const reasoningCount = meta?.reasoningSteps?.length ?? 0;
  const toolCount = meta?.tools?.length ?? 0;
  const hasWork = reasoningCount > 0 || toolCount > 0;
  const workStatus: WorkLogStatus =
    message.status === "error" ? "error" : thinking ? "running" : "done";
  const durationSeconds = Math.max(1, Math.round((meta?.durationMs ?? 3000) / 1000));
  const workTitle =
    workStatus === "running"
      ? copy.work.thinking
      : workStatus === "error"
        ? copy.work.failed
        : copy.work.worked(copy.work.duration(durationSeconds));
  const workMeta = workStatus === "running" ? undefined : copy.work.meta(reasoningCount, toolCount);
  const workAnnouncement =
    workStatus === "running"
      ? copy.work.announceRunning
      : workStatus === "error"
        ? copy.work.announceFailed
        : copy.work.announceDone;

  return (
    <Message
      from="assistant"
      label={copy.messageLabels.assistant}
      state={message.status === "error" ? "error" : streaming ? "streaming" : "complete"}
      retryLabel={copy.retry}
      errorLabel={copy.responseFailed}
      onRetry={message.status === "error" ? onRegenerate : undefined}
      actions={
        <div className="-ms-1.5 flex items-center gap-1 pointer-coarse:ms-0">
          <Tooltip>
            <TooltipTrigger
              closeOnClick={false}
              render={
                <IconButton
                  label={copy.copy}
                  variant="ghost"
                  size="sm"
                  className={`size-7 pointer-coarse:size-11 text-content-navigation transition-colors hover:text-content-primary ${copied ? "text-accent-text hover:text-accent-text" : ""}`}
                  onClick={() => onCopy(message)}
                />
              }
            >
              {copied ? <CheckIcon className="size-4" /> : <CopyIcon className="size-4" />}
            </TooltipTrigger>
            <TooltipContent>{copied ? copy.copied : copy.copy}</TooltipContent>
          </Tooltip>
          {canRegenerate ? (
            <Tooltip>
              <TooltipTrigger
                disabled={generating}
                closeOnClick={false}
                render={
                  <IconButton
                    label={copy.regenerate}
                    variant="ghost"
                    size="sm"
                    className="size-7 pointer-coarse:size-11 text-content-navigation transition-colors hover:text-content-primary"
                    disabled={generating}
                    onClick={onRegenerate}
                  />
                }
              >
                <ResetIcon className="size-4" />
              </TooltipTrigger>
              <TooltipContent>{copy.regenerate}</TooltipContent>
            </Tooltip>
          ) : null}
        </div>
      }
    >
      <div className="flex w-full min-w-0 flex-col gap-2">
        {hasWork ? (
          <WorkLog
            status={workStatus}
            title={workTitle}
            meta={workMeta}
            announcement={workAnnouncement}
          >
            {reasoningSteps && reasoningSteps.length > 0 ? (
              <Reasoning
                title={copy.work.reasoning}
                preview={meta?.reasoningSteps?.[0]}
                status={thinking ? "thinking" : "done"}
                steps={reasoningSteps}
                streaming={false}
              />
            ) : null}
            {meta?.tools?.map((tool) => (
              <ToolCall
                key={tool.id}
                title={tool.title}
                status={thinking ? "running" : "done"}
                className="max-w-full"
              >
                <p className="text-body-md text-content-secondary">{tool.detail}</p>
              </ToolCall>
            ))}
          </WorkLog>
        ) : null}
        {streaming || message.text.length > 0 ? (
          <Markdown
            streaming={streaming}
            citations={meta?.citations}
            codeLabels={copy.codeLabels}
            diagramLabel={copy.diagramLabel}
            diagramErrorLabel={copy.diagramError}
          >
            {message.text}
          </Markdown>
        ) : null}
        {!streaming && meta?.sources && meta.sources.length > 0 ? (
          <Sources
            label={copy.sourcesLabel}
            heading={copy.sourcesHeading}
            summary={copy.sourcesSummary(meta.sources.length)}
            items={meta.sources}
          />
        ) : null}
      </div>
    </Message>
  );
}

function UserTurn({
  message,
  copy,
  railIndex,
}: {
  message: ChatMessage;
  copy: Copy;
  railIndex: number;
}) {
  return (
    <Message from="user" label={copy.messageLabels.user} data-rail-message={railIndex}>
      <div className="flex flex-col items-end gap-1.5">
        {message.text.length > 0 ? <Bubble>{message.text}</Bubble> : null}
        {message.attachments && message.attachments.length > 0 ? (
          <div className="flex flex-wrap justify-end gap-1.5">
            <span className="sr-only">{copy.attachments.sentLabel}</span>
            {message.attachments.map((name, index) => (
              <Badge key={`${name}-${index}`} size="sm" tone="neutral">
                {name}
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </Message>
  );
}

function EmptyState({
  copy,
  onSuggestion,
}: {
  copy: Copy;
  onSuggestion: (prompt: string) => void;
}) {
  const suggestions = copy.suggestions.map((suggestion, index) => ({
    id: `suggestion-${index}`,
    label: suggestion.label,
    prompt: suggestion.prompt,
  }));
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-y-auto px-5 pb-40 pt-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent-container text-accent-container-foreground">
        <LogoIcon className="size-6" />
      </span>
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="text-balance text-headline-md text-content-primary">{copy.emptyTitle}</h2>
        <p className="text-pretty text-body-md text-content-secondary">{copy.emptyDescription}</p>
      </div>
      <div className="flex max-w-xl justify-center">
        <Suggestion
          label={copy.suggestionsLabel}
          title={copy.suggestionsTitle}
          items={suggestions}
          onSelect={(item) => onSuggestion(item.prompt ?? item.label)}
        />
      </div>
    </div>
  );
}

const STICK_THRESHOLD_PX = 40;

function transcriptTopInset(root: HTMLElement, region: HTMLElement): number | null {
  const column = root.querySelector<HTMLElement>("[data-transcript-column]");
  if (!column) return null;
  return resolveTranscriptTopInset(
    Number.parseFloat(getComputedStyle(region).paddingTop),
    Number.parseFloat(getComputedStyle(column).paddingTop),
  );
}

/** Transcript region: empty state with starter prompts, or the scrolled message list with minimap rail. */
export function ChatView({
  copy,
  messages,
  generating,
  copiedMessageId,
  onSuggestion,
  onCopy,
  onRegenerate,
}: ChatViewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingJumpRef = useRef<number | null>(null);
  const jumpTargetRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [jumpTick, setJumpTick] = useState(0);

  const railItems = useMemo(
    () => buildRailItems(messages, copy.attachments.sentLabel),
    [messages, copy.attachments.sentLabel],
  );
  const railIndexByUser = useMemo(() => {
    const map = new Map<string, number>();
    let index = 0;
    for (const message of messages) {
      if (message.role === "user") map.set(message.id, index++);
    }
    return map;
  }, [messages]);
  const userIdsKey = useMemo(
    () =>
      messages
        .filter((message) => message.role === "user")
        .map((message) => message.id)
        .join("|"),
    [messages],
  );

  function jumpToMessage(index: number): void {
    const root = rootRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    const target = root?.querySelector<HTMLElement>(`[data-rail-message="${index}"]`);
    if (!root || !region || !target) return;
    const topInset = transcriptTopInset(root, region);
    if (topInset === null) return;
    const top =
      target.getBoundingClientRect().top -
      region.getBoundingClientRect().top +
      region.scrollTop -
      topInset;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    region.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }

  // Runs after MessageScroller's stick-to-bottom effect so the jump lands on
  // the target and its scroll handler stops sticking.
  useEffect(() => {
    const index = pendingJumpRef.current;
    if (index === null) return;
    pendingJumpRef.current = null;
    jumpTargetRef.current = index;
    jumpToMessage(index);
    const timer = window.setTimeout(() => {
      if (jumpTargetRef.current === index) jumpTargetRef.current = null;
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [jumpTick]);

  useEffect(() => {
    const root = rootRef.current;
    const region = root?.querySelector<HTMLElement>('[role="region"]');
    if (!root || !region) return;
    const anchors = Array.from(root.querySelectorAll<HTMLElement>("[data-rail-message]"));
    if (anchors.length === 0) return;

    const update = () => {
      const topInset = transcriptTopInset(root, region);
      if (topInset === null) return;
      const remaining = region.scrollHeight - region.scrollTop - region.clientHeight;
      const regionTop = region.getBoundingClientRect().top;
      const anchorTops = anchors.map((anchor) => anchor.getBoundingClientRect().top);
      const jumpTarget = jumpTargetRef.current;
      if (jumpTarget !== null) {
        const target = anchors[jumpTarget];
        if (!target) {
          jumpTargetRef.current = null;
        } else {
          const offset = target.getBoundingClientRect().top - regionTop;
          if (Math.abs(offset - topInset) <= 1 || remaining <= 0) {
            jumpTargetRef.current = null;
          } else {
            setActiveIndex(jumpTarget);
            return;
          }
        }
      }
      setActiveIndex(
        resolveActiveRailIndex(anchorTops, regionTop, remaining, STICK_THRESHOLD_PX, topInset),
      );
    };
    const cancelJump = () => {
      jumpTargetRef.current = null;
    };
    const cancelJumpOnPointer = (event: PointerEvent) => {
      if (event.target === region) cancelJump();
    };
    const cancelJumpOnKey = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "PageUp" ||
        event.key === "PageDown" ||
        event.key === "Home" ||
        event.key === "End" ||
        event.key === " "
      ) {
        cancelJump();
      }
    };

    region.addEventListener("scroll", update, { passive: true });
    region.addEventListener("wheel", cancelJump, { passive: true });
    region.addEventListener("touchmove", cancelJump, { passive: true });
    region.addEventListener("pointerdown", cancelJumpOnPointer, { passive: true });
    region.addEventListener("keydown", cancelJumpOnKey);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : null;
    observer?.observe(region);
    update();
    return () => {
      region.removeEventListener("scroll", update);
      region.removeEventListener("wheel", cancelJump);
      region.removeEventListener("touchmove", cancelJump);
      region.removeEventListener("pointerdown", cancelJumpOnPointer);
      region.removeEventListener("keydown", cancelJumpOnKey);
      observer?.disconnect();
    };
  }, [userIdsKey]);

  if (messages.length === 0) {
    return <EmptyState copy={copy} onSuggestion={onSuggestion} />;
  }

  const lastIndex = messages.length - 1;
  const lastMessage = messages[lastIndex];
  return (
    <div ref={rootRef} className="relative min-h-0 flex-1">
      <MessageScroller
        label={copy.scrollLabel}
        stickToBottom
        jumpLabel={copy.jumpLatest}
        className="h-full min-h-0"
      >
        <div className="pointer-fine:ps-12 pointer-fine:sm:pe-12">
          <ProgressiveBlur edge="top" placement="sticky" className="-top-2" />
          <div
            data-transcript-column=""
            className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-1 pt-16"
          >
            {messages.map((message, index) => {
              if (message.role === "user") {
                const railIndex = railIndexByUser.get(message.id) ?? 0;
                return (
                  <UserTurn key={message.id} message={message} copy={copy} railIndex={railIndex} />
                );
              }
              const canRegenerate =
                index === lastIndex &&
                message.status !== "streaming" &&
                lastMessage?.role === "assistant";
              return (
                <AssistantTurn
                  key={message.id}
                  message={message}
                  copy={copy}
                  canRegenerate={canRegenerate}
                  generating={generating}
                  copied={copiedMessageId === message.id}
                  onCopy={onCopy}
                  onRegenerate={onRegenerate}
                />
              );
            })}
          </div>
        </div>
      </MessageScroller>
      <MessageRail
        label={copy.railLabel}
        items={railItems}
        activeIndex={activeIndex}
        onJump={(_item, index) => {
          setActiveIndex(index);
          pendingJumpRef.current = index;
          setJumpTick((tick) => tick + 1);
        }}
      />
    </div>
  );
}
