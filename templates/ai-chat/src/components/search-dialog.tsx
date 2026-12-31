import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  IconButton,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@pterosaurscannotfly/bdesign-react";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Copy, Locale } from "../i18n/messages";
import {
  formatConversationDate,
  highlightSegments,
  searchConversations,
  sortRecentConversations,
} from "../model/search";
import type { Conversation } from "../model/types";
import { ChatIcon, CloseIcon } from "./icons";

export type SearchDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversations: Conversation[];
  locale: Locale;
  copy: Copy;
  onSelect: (id: string) => void;
};

type SearchOption = {
  conversation: Conversation;
  snippet?: string;
};

/** Searchable history palette: recent chats at rest, live title and message matches while typing. */
export function SearchDialog({
  open,
  onOpenChange,
  conversations,
  locale,
  copy,
  onSelect,
}: SearchDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const trimmedQuery = query.trim();
  const searching = trimmedQuery.length > 0;

  const options = useMemo<SearchOption[]>(() => {
    if (!searching)
      return sortRecentConversations(conversations).map((conversation) => ({ conversation }));
    return searchConversations(conversations, query, locale).map((result) => ({
      conversation: result.conversation,
      ...(result.snippet ? { snippet: result.snippet } : {}),
    }));
  }, [conversations, locale, query, searching]);

  const active = activeIndex >= 0 && activeIndex < options.length ? activeIndex : -1;
  const listboxId = `${baseId}-results`;
  const optionId = (index: number) => `${baseId}-option-${index}`;
  const activeDescendant = active >= 0 ? optionId(active) : undefined;
  const now = Date.now();

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActiveIndex(-1);
  }, [open]);

  useEffect(() => {
    if (!open || active < 0) return;
    document.getElementById(`${baseId}-option-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, baseId, open]);

  function changeQuery(value: string): void {
    setQuery(value);
    setActiveIndex(value.trim() ? 0 : -1);
  }

  function clearQuery(): void {
    setQuery("");
    setActiveIndex(-1);
    inputRef.current?.focus({ preventScroll: true });
  }

  function choose(conversation: Conversation): void {
    onSelect(conversation.id);
    onOpenChange(false);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (options.length === 0) return;
      event.preventDefault();
      const delta = event.key === "ArrowDown" ? 1 : -1;
      const next =
        active < 0
          ? delta === 1
            ? 0
            : options.length - 1
          : (active + delta + options.length) % options.length;
      setActiveIndex(next);
      return;
    }
    if (event.key === "Home" && options.length > 0) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (event.key === "End" && options.length > 0) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }
    if (event.key === "Enter" && active >= 0) {
      const option = options[active];
      if (!option) return;
      event.preventDefault();
      choose(option.conversation);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        initialFocus={inputRef}
        className="flex h-[min(30rem,calc(100dvh-4rem))] w-[min(45rem,calc(100vw-2rem))] flex-col gap-0 overflow-hidden p-0"
      >
        <DialogTitle className="sr-only">{copy.search.title}</DialogTitle>
        <DialogDescription className="sr-only">{copy.search.description}</DialogDescription>

        <div className="flex h-14 shrink-0 items-center gap-1 pr-2 pl-5">
          <div className="group relative flex h-10 min-w-0 flex-1 items-center">
            <input
              ref={inputRef}
              id={`${baseId}-input`}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={options.length > 0}
              aria-controls={options.length > 0 ? listboxId : undefined}
              aria-activedescendant={activeDescendant}
              aria-label={copy.search.inputLabel}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="search"
              placeholder={copy.search.placeholder}
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              onKeyDown={onInputKeyDown}
              className="relative z-10 h-full min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-body-lg text-content-primary outline-none placeholder:text-content-secondary"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-1.5 -inset-y-0.5 rounded-md border-2 border-focus-ring opacity-0 transition-opacity duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] group-focus-within:opacity-100 motion-reduce:transition-none"
            />
          </div>
          {searching ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 flex-none px-2 text-label-md text-content-secondary hover:bg-surface-raised hover:text-content-primary"
              onClick={clearQuery}
            >
              {copy.search.clear}
            </Button>
          ) : null}
          {searching ? (
            <span aria-hidden="true" className="mx-0.5 h-5 w-px flex-none bg-border-default" />
          ) : null}
          <Tooltip>
            <TooltipTrigger
              render={
                <IconButton
                  label={copy.search.close}
                  variant="ghost"
                  size="sm"
                  className="relative z-10 flex-none"
                  onClick={() => onOpenChange(false)}
                />
              }
            >
              <CloseIcon />
            </TooltipTrigger>
            <TooltipContent>{copy.search.close}</TooltipContent>
          </Tooltip>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {options.length === 0 ? (
            searching ? (
              <div className="flex min-h-[16rem] flex-col items-center justify-center px-6 py-8 text-center">
                <p className="text-label-lg text-content-primary wrap-anywhere">
                  {copy.search.noResultsTitle(trimmedQuery)}
                </p>
                <p className="mt-1.5 text-body-sm text-content-secondary">
                  {copy.search.noResultsHint}
                </p>
              </div>
            ) : (
              <p className="px-3 py-8 text-center text-body-sm text-content-secondary">
                {copy.search.empty}
              </p>
            )
          ) : (
            <div
              id={listboxId}
              role="listbox"
              aria-label={searching ? copy.search.results : copy.search.recent}
              className="flex flex-col gap-0.5"
            >
              {!searching ? (
                <div
                  role="presentation"
                  className="px-3 pb-1 pt-2 text-label-sm text-content-secondary"
                >
                  {copy.search.recent}
                </div>
              ) : null}
              {options.map((option, index) => {
                const selected = index === active;
                const isResult = searching;
                const segments = option.snippet
                  ? highlightSegments(option.snippet, query, locale)
                  : [];
                return (
                  <div
                    key={option.conversation.id}
                    id={optionId(index)}
                    role="option"
                    aria-selected={selected}
                    data-search-option={isResult ? "result" : "recent"}
                    onPointerMove={(event) => {
                      if (event.pointerType === "mouse" && !selected) setActiveIndex(index);
                    }}
                    onPointerDown={(event) => {
                      if (event.pointerType === "mouse") event.preventDefault();
                    }}
                    onClick={() => choose(option.conversation)}
                    className={[
                      "grid min-h-12 cursor-default items-center gap-x-3 rounded-md px-3 py-2.5 select-none",
                      isResult
                        ? "grid-cols-[20px_minmax(0,1fr)_auto]"
                        : "grid-cols-[20px_minmax(0,1fr)]",
                      "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                      selected ? "bg-surface-raised" : "hover:bg-surface-raised/60",
                    ].join(" ")}
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-5 items-center justify-center text-content-secondary"
                    >
                      <ChatIcon />
                    </span>
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-label-md text-content-primary">
                        {option.conversation.title}
                      </span>
                      {option.snippet ? (
                        <span className="truncate text-body-sm text-content-secondary">
                          {segments.map((segment, segmentIndex) =>
                            segment.match ? (
                              <mark
                                key={segmentIndex}
                                className="bg-transparent text-label-sm text-content-primary"
                              >
                                {segment.text}
                              </mark>
                            ) : (
                              <span key={segmentIndex}>{segment.text}</span>
                            ),
                          )}
                        </span>
                      ) : null}
                    </span>
                    {isResult ? (
                      <span className="whitespace-nowrap text-right text-body-sm text-content-secondary tabular-nums">
                        {formatConversationDate(
                          option.conversation.updatedAt,
                          now,
                          locale,
                          copy.search,
                        )}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {searching ? copy.search.resultCount(options.length) : ""}
        </div>
      </DialogContent>
    </Dialog>
  );
}
