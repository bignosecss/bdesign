"use client";

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { cn } from "../../lib/cn";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { IconButton } from "../IconButton/IconButton";
import { Input } from "../Input/Input";
import { Textarea } from "../Textarea/Textarea";

/* -------------------------------------------------------------------------- */
/* Public types                                                               */
/* -------------------------------------------------------------------------- */

export type AskUserQuestionOption = {
  /** Stable value returned on submit. Defaults to `label`. */
  value?: string;
  label: string;
  description?: string;
  /** Marks the option with a Recommended badge. It does not preselect the option. */
  recommended?: boolean;
};

export type AskUserQuestionItem = {
  /** Stable id returned with the answer. */
  id: string;
  /** Short eyebrow above the question, e.g. "Approach". */
  header?: string;
  question: string;
  /** Supporting copy shown under the question. */
  detail?: string;
  /** Allow more than one option. Defaults to false. */
  multiSelect?: boolean;
  /** Choices. Omit for a free-text question. */
  options?: AskUserQuestionOption[];
  /** Set false to hide the free-text answer field. Defaults to true. */
  allowCustom?: boolean;
  /** Placeholder for the free-text answer field. */
  customPlaceholder?: string;
};

export type AskUserQuestionAnswer = {
  id: string;
  /** Selected option values, in option order. */
  selected: string[];
  /** Trimmed free-text answer, when one was entered. */
  custom?: string;
  /** True when the user skipped this question. */
  skipped?: boolean;
};

export type AskUserQuestionProps = Omit<HTMLAttributes<HTMLDivElement>, "children" | "onSubmit"> & {
  /** Questions to ask, in order. */
  questions: AskUserQuestionItem[];
  /** Called with one answer per question when the last step is submitted. */
  onSubmit: (answers: AskUserQuestionAnswer[]) => void;
  /** Accessible name for the question form. Required. */
  label: string;
  /** Shows a dismiss control that calls this handler. */
  onDismiss?: () => void;
  /** Disables every control and marks the form busy while the answer is sent. */
  submitting?: boolean;
  /** Controlled active question index. */
  questionIndex?: number;
  /** Initial active question index when uncontrolled. Defaults to 0. */
  defaultQuestionIndex?: number;
  /** Called when the active question changes. */
  onQuestionIndexChange?: (index: number) => void;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  /** Start collapsed to a one-line header summary. */
  defaultCollapsed?: boolean;
  /** Called when the card collapses or expands. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Label of the final submit action. Defaults to "Send answer" or "Send answers". */
  submitLabel?: string;
  /** Label of the button that advances to the next question. Defaults to "Next". */
  nextLabel?: string;
  /** Label of the button that returns to the previous question. Defaults to "Back". */
  backLabel?: string;
  /** Label of the action that skips the current question. Defaults to "Skip". */
  skipLabel?: string;
  /** Accessible name of the dismiss IconButton. Defaults to "Dismiss question". */
  dismissLabel?: string;
  /** Accessible name of the collapse IconButton. Defaults to "Collapse question". */
  collapseLabel?: string;
  /** Accessible name of the expand IconButton. Defaults to "Expand question". */
  expandLabel?: string;
  /** Accessible label for the inline free-text row. */
  otherLabel?: string;
  /** Visible label for a free-text-only question. */
  answerLabel?: string;
  /** Announced when Next or Submit is pressed before the question is answered. */
  incompleteMessage?: string;
};

type Draft = {
  selected: string[];
  custom: string;
  skipped: boolean;
};

const EMPTY_DRAFT: Draft = { selected: [], custom: "", skipped: false };
const AUTO_ADVANCE_MS = 200;
const ARROW_KEYS = new Set(["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight"]);

function optionValueOf(option: AskUserQuestionOption) {
  return option.value ?? option.label;
}

function isDraftAnswered(question: AskUserQuestionItem, draft: Draft) {
  const custom = question.allowCustom === false ? "" : draft.custom.trim();
  return draft.selected.length > 0 || custom.length > 0;
}

function isDraftCompleted(question: AskUserQuestionItem, draft: Draft) {
  return draft.skipped || isDraftAnswered(question, draft);
}

function isTextEntry(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  if (target.tagName === "TEXTAREA") return true;
  if (target.tagName === "INPUT") {
    const type = (target as HTMLInputElement).type;
    return type !== "radio" && type !== "checkbox";
  }
  return false;
}

/* -------------------------------------------------------------------------- */
/* Icons                                                                      */
/* -------------------------------------------------------------------------- */

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m3.5 8.3 3 3 6-6.5" />
    </svg>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  );
}

function EditIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M10.6 2.9a1.5 1.5 0 0 1 2.1 2.1L6 11.7l-3 .8.8-3 6.8-6.6Z" />
      <path d="m9.4 4.1 2.1 2.1" />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* AskUserQuestion                                                            */
/* -------------------------------------------------------------------------- */

/**
 * An agent question card. One question is shown at a time with a step count,
 * native radio or checkbox options, and an optional free-text answer. A
 * single-select choice advances to the next question after a short beat; the
 * final question always needs an explicit submit.
 */
export const AskUserQuestion = forwardRef<HTMLDivElement, AskUserQuestionProps>(
  function AskUserQuestion(
    {
      questions,
      onSubmit,
      label,
      onDismiss,
      submitting = false,
      questionIndex,
      defaultQuestionIndex = 0,
      onQuestionIndexChange,
      collapsed,
      defaultCollapsed = false,
      onCollapsedChange,
      submitLabel,
      nextLabel = "Next",
      backLabel = "Back",
      skipLabel = "Skip",
      dismissLabel = "Dismiss question",
      collapseLabel = "Collapse question",
      expandLabel = "Expand question",
      otherLabel = "Other answer",
      answerLabel = "Your answer",
      incompleteMessage = "Choose an option or write an answer first.",
      className,
      ...props
    },
    ref,
  ) {
    const formId = useId();
    const formRef = useRef<HTMLFormElement>(null);
    const legendRef = useRef<HTMLLegendElement>(null);
    const autoAdvanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const previousIndexRef = useRef<number | null>(null);
    const arrowNavRef = useRef(false);
    const questionsKey = questions.map((question) => question.id).join("\u0000");
    const previousQuestionsKeyRef = useRef(questionsKey);

    const [uncontrolledIndex, setUncontrolledIndex] = useState(defaultQuestionIndex);
    const [drafts, setDrafts] = useState<Draft[]>(() => questions.map(() => ({ ...EMPTY_DRAFT })));
    const [uncontrolledCollapsed, setUncontrolledCollapsed] = useState(defaultCollapsed);
    const [feedback, setFeedback] = useState<string | null>(null);

    const lastIndex = Math.max(0, questions.length - 1);
    const requestedIndex = questionIndex ?? uncontrolledIndex;
    const activeIndex = Math.min(Math.max(0, requestedIndex), lastIndex);
    const activeQuestion = questions[activeIndex];
    const isCollapsed = collapsed ?? uncontrolledCollapsed;
    const disabled = submitting;

    const currentDraft = drafts[activeIndex] ?? EMPTY_DRAFT;
    const activeOptions = activeQuestion?.options ?? [];
    const hasOptions = activeOptions.length > 0;
    const allowCustom = activeQuestion?.allowCustom !== false;
    const customActive = allowCustom && currentDraft.custom.trim().length > 0;
    const isLast = activeIndex >= lastIndex;
    const resolvedSubmitLabel =
      submitLabel ?? (questions.length > 1 ? "Send answers" : "Send answer");

    function clearAutoAdvance() {
      if (autoAdvanceTimer.current !== null) {
        clearTimeout(autoAdvanceTimer.current);
        autoAdvanceTimer.current = null;
      }
    }

    useEffect(() => clearAutoAdvance, []);

    useEffect(() => {
      clearAutoAdvance();
      setFeedback(null);
    }, [activeIndex, isCollapsed, submitting]);

    useEffect(() => {
      if (previousQuestionsKeyRef.current === questionsKey) return;
      previousQuestionsKeyRef.current = questionsKey;
      setDrafts(questions.map(() => ({ ...EMPTY_DRAFT })));
      setFeedback(null);
    }, [questionsKey, questions]);

    useEffect(() => {
      if (isCollapsed) return;
      if (previousIndexRef.current === null) {
        previousIndexRef.current = activeIndex;
        return;
      }
      if (previousIndexRef.current === activeIndex) return;
      previousIndexRef.current = activeIndex;
      legendRef.current?.focus({ preventScroll: true });
    }, [activeIndex, isCollapsed]);

    if (!activeQuestion) return null;

    const bodyId = `${formId}-body`;
    const customId = `${formId}-custom`;
    const radioName = `${formId}-${activeQuestion.id}`;
    const collapsedValue = isCollapsed;

    const setCollapsedState = (next: boolean) => {
      if (collapsed === undefined) setUncontrolledCollapsed(next);
      onCollapsedChange?.(next);
    };

    const setActiveIndex = (next: number) => {
      const clamped = Math.min(Math.max(0, next), lastIndex);
      if (clamped === activeIndex) return;
      clearAutoAdvance();
      setFeedback(null);
      if (questionIndex === undefined) setUncontrolledIndex(clamped);
      onQuestionIndexChange?.(clamped);
    };

    const focusFirstControl = () => {
      formRef.current?.querySelector<HTMLElement>("input, textarea")?.focus({
        preventScroll: true,
      });
    };

    const scheduleAutoAdvance = (fromIndex: number) => {
      clearAutoAdvance();
      autoAdvanceTimer.current = setTimeout(() => {
        autoAdvanceTimer.current = null;
        setFeedback(null);
        if (fromIndex >= lastIndex) return;
        if (questionIndex === undefined) setUncontrolledIndex(fromIndex + 1);
        onQuestionIndexChange?.(fromIndex + 1);
      }, AUTO_ADVANCE_MS);
    };

    const applyOptionChoice = (
      question: AskUserQuestionItem,
      index: number,
      value: string,
      checked: boolean,
      allowAutoAdvance: boolean,
    ) => {
      if (disabled) return;
      setFeedback(null);
      setDrafts((current) => {
        const draft = current[index] ?? { ...EMPTY_DRAFT };
        let nextDraft: Draft;
        if (question.multiSelect) {
          const selected = checked
            ? [...draft.selected.filter((item) => item !== value), value]
            : draft.selected.filter((item) => item !== value);
          nextDraft = { ...draft, selected, skipped: false };
        } else {
          if (!checked) return current;
          nextDraft = { selected: [value], custom: "", skipped: false };
        }
        return current.map((item, itemIndex) =>
          itemIndex === index ? nextDraft : (item ?? { ...EMPTY_DRAFT }),
        );
      });
      if (allowAutoAdvance && !question.multiSelect && index < lastIndex && !submitting) {
        scheduleAutoAdvance(index);
      }
    };

    const applyCustomAnswer = (question: AskUserQuestionItem, index: number, value: string) => {
      if (disabled) return;
      setFeedback(null);
      setDrafts((current) => {
        const draft = current[index] ?? { ...EMPTY_DRAFT };
        const nextDraft: Draft = {
          ...draft,
          selected: question.multiSelect ? draft.selected : [],
          custom: value,
          skipped: false,
        };
        return current.map((item, itemIndex) =>
          itemIndex === index ? nextDraft : (item ?? { ...EMPTY_DRAFT }),
        );
      });
    };

    const submitDrafts = (values: Draft[]) => {
      const answers: AskUserQuestionAnswer[] = [];
      for (const [index, question] of questions.entries()) {
        const draft = values[index] ?? EMPTY_DRAFT;
        if (!isDraftCompleted(question, draft)) {
          setActiveIndex(index);
          setFeedback(incompleteMessage);
          return;
        }
      }
      for (const [index, question] of questions.entries()) {
        const draft = values[index] ?? EMPTY_DRAFT;
        if (draft.skipped) {
          answers.push({ id: question.id, selected: [], skipped: true });
          continue;
        }
        const optionValues = (question.options ?? []).map(optionValueOf);
        const selected = optionValues.filter((value) => draft.selected.includes(value));
        const custom = question.allowCustom === false ? "" : draft.custom.trim();
        answers.push({
          id: question.id,
          selected,
          ...(custom.length > 0 ? { custom } : {}),
        });
      }
      onSubmit(answers);
    };

    const attemptContinue = () => {
      if (disabled) return;
      clearAutoAdvance();
      const draft = drafts[activeIndex] ?? EMPTY_DRAFT;
      if (!isDraftCompleted(activeQuestion, draft)) {
        setFeedback(incompleteMessage);
        focusFirstControl();
        return;
      }
      setFeedback(null);
      if (activeIndex < lastIndex) {
        setActiveIndex(activeIndex + 1);
        return;
      }
      submitDrafts(drafts);
    };

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      attemptContinue();
    };

    const skipCurrent = () => {
      if (disabled) return;
      clearAutoAdvance();
      setFeedback(null);
      const nextDrafts = drafts.map((draft, index) =>
        index === activeIndex ? { ...EMPTY_DRAFT, skipped: true } : (draft ?? { ...EMPTY_DRAFT }),
      );
      setDrafts(nextDrafts);
      if (activeIndex < lastIndex) {
        setActiveIndex(activeIndex + 1);
        return;
      }
      submitDrafts(nextDrafts);
    };

    const goBack = () => {
      if (disabled || activeIndex === 0) return;
      clearAutoAdvance();
      setFeedback(null);
      setActiveIndex(activeIndex - 1);
    };

    const toggleCollapsed = () => {
      if (disabled) return;
      clearAutoAdvance();
      setCollapsedState(!collapsedValue);
    };

    const handleFormKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        disabled ||
        isTextEntry(event.target)
      ) {
        return;
      }
      if (!/^[1-9]$/.test(event.key)) return;
      const optionIndex = Number.parseInt(event.key, 10) - 1;
      const option = activeOptions[optionIndex];
      if (!option) return;
      event.preventDefault();
      const value = optionValueOf(option);
      const checked = activeQuestion.multiSelect ? !currentDraft.selected.includes(value) : true;
      applyOptionChoice(activeQuestion, activeIndex, value, checked, true);
    };

    const optionRowTransition =
      "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";
    const focusWithinRing =
      "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring";

    return (
      <Card
        ref={ref}
        data-ask-user-question=""
        data-collapsed={collapsedValue ? "true" : "false"}
        data-state={submitting ? "submitting" : "idle"}
        data-question-index={activeIndex}
        className={cn("w-full max-w-md font-sans", className)}
        {...props}
      >
        <form
          ref={formRef}
          aria-label={label}
          aria-busy={submitting ? true : undefined}
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          className="flex flex-col"
        >
          <div className={cn("flex items-start gap-2 px-4 pt-3", collapsedValue && "pb-3")}>
            <div className="flex min-h-8 min-w-0 flex-1 flex-col justify-center gap-0.5">
              <div className="flex flex-wrap items-center gap-2">
                {activeQuestion.header ? (
                  <span className="text-caption text-content-secondary">
                    {activeQuestion.header}
                  </span>
                ) : null}
                {questions.length > 1 ? (
                  <span className="text-caption text-content-secondary tabular-nums">
                    <span aria-hidden="true">
                      {activeIndex + 1} / {questions.length}
                    </span>
                    <span className="sr-only">
                      Question {activeIndex + 1} of {questions.length}
                    </span>
                  </span>
                ) : null}
              </div>
              {collapsedValue ? (
                <span className="truncate text-body-sm text-content-secondary">
                  {activeQuestion.question}
                </span>
              ) : null}
            </div>
            <div className="-me-1 -mt-1 flex shrink-0 items-center">
              <IconButton
                type="button"
                variant="ghost"
                size="sm"
                label={collapsedValue ? expandLabel : collapseLabel}
                aria-expanded={!collapsedValue}
                aria-controls={bodyId}
                disabled={disabled}
                onClick={toggleCollapsed}
              >
                <ChevronIcon
                  className={cn(
                    "size-4 transition-[rotate] duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none",
                    collapsedValue ? "rotate-0" : "rotate-180",
                  )}
                />
              </IconButton>
              {onDismiss ? (
                <IconButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  label={dismissLabel}
                  disabled={disabled}
                  onClick={onDismiss}
                >
                  <CloseIcon className="size-4" />
                </IconButton>
              ) : null}
            </div>
          </div>

          <div
            id={bodyId}
            hidden={collapsedValue}
            className={cn("flex-col gap-3 px-4 pb-4 pt-2", collapsedValue ? "hidden" : "flex")}
          >
            <fieldset
              className="m-0 min-w-0 border-0 p-0"
              onKeyDown={(event) => {
                if (ARROW_KEYS.has(event.key)) arrowNavRef.current = true;
              }}
              onKeyUp={() => {
                arrowNavRef.current = false;
              }}
            >
              <legend
                ref={legendRef}
                tabIndex={-1}
                data-ask-user-question-title=""
                className="w-full max-w-full rounded-sm p-0 text-body-lg font-medium leading-6 text-content-primary outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {activeQuestion.question}
              </legend>
              {activeQuestion.detail ? (
                <p className="mt-1 text-body-sm leading-5 text-content-secondary">
                  {activeQuestion.detail}
                </p>
              ) : null}

              <div className="mt-3 flex flex-col gap-1">
                {activeOptions.map((option, optionIndex) => {
                  const value = optionValueOf(option);
                  const selected = currentDraft.selected.includes(value);
                  const inputId = `${formId}-q${activeIndex}-o${optionIndex}`;
                  const optionLabelId = `${inputId}-label`;
                  const descriptionId = option.description ? `${inputId}-description` : undefined;
                  const showDescription = option.description && option.description !== option.label;

                  return (
                    <label
                      key={`${value}-${optionIndex}`}
                      htmlFor={inputId}
                      data-ask-user-question-option=""
                      data-selected={selected ? "true" : "false"}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-md border px-2 py-2 text-start",
                        optionRowTransition,
                        focusWithinRing,
                        selected
                          ? "border-accent-base bg-accent-container"
                          : "border-transparent hover:bg-surface-raised",
                        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
                        disabled && "hover:bg-transparent",
                      )}
                    >
                      <input
                        id={inputId}
                        type={activeQuestion.multiSelect ? "checkbox" : "radio"}
                        name={radioName}
                        value={value}
                        checked={selected}
                        disabled={disabled}
                        aria-labelledby={optionLabelId}
                        aria-describedby={descriptionId}
                        onChange={(event) =>
                          applyOptionChoice(
                            activeQuestion,
                            activeIndex,
                            value,
                            event.target.checked,
                            !arrowNavRef.current,
                          )
                        }
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 flex size-5 shrink-0 items-center justify-center border",
                          optionRowTransition,
                          activeQuestion.multiSelect ? "rounded-sm" : "rounded-full",
                          selected
                            ? "border-accent-base bg-accent-base text-accent-foreground"
                            : "border-border-control bg-surface-default",
                        )}
                      >
                        {activeQuestion.multiSelect ? (
                          selected ? (
                            <CheckIcon className="size-3" />
                          ) : null
                        ) : selected ? (
                          <span className="size-2 rounded-full bg-accent-foreground" />
                        ) : null}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span
                          id={optionLabelId}
                          className={cn(
                            "flex flex-wrap items-center gap-x-2 gap-y-1 text-label-md leading-5",
                            selected ? "text-accent-container-foreground" : "text-content-primary",
                          )}
                        >
                          <span className="min-w-0 break-words">{option.label}</span>
                          {option.recommended ? (
                            <>
                              {" "}
                              <Badge tone="neutral">Recommended</Badge>
                            </>
                          ) : null}
                        </span>
                        {showDescription ? (
                          <span
                            id={descriptionId}
                            className="break-words text-body-sm leading-4 text-content-secondary"
                          >
                            {option.description}
                          </span>
                        ) : null}
                      </span>
                      {optionIndex < 9 ? (
                        <kbd
                          aria-hidden="true"
                          className="mt-0.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-sm border border-border-default bg-surface-default px-1 font-mono text-caption font-normal text-content-secondary"
                        >
                          {optionIndex + 1}
                        </kbd>
                      ) : null}
                    </label>
                  );
                })}

                {allowCustom ? (
                  hasOptions ? (
                    <div
                      data-ask-user-question-custom=""
                      className={cn(
                        "flex items-center gap-3 rounded-md border px-2",
                        optionRowTransition,
                        focusWithinRing,
                        customActive
                          ? "border-accent-base bg-accent-container"
                          : "border-transparent hover:bg-surface-raised",
                        disabled && "opacity-50",
                        disabled && "hover:bg-transparent",
                      )}
                    >
                      {activeQuestion.multiSelect ? (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-sm border",
                            optionRowTransition,
                            customActive
                              ? "border-accent-base bg-accent-base text-accent-foreground"
                              : "border-border-control bg-surface-default",
                          )}
                        >
                          {customActive ? <CheckIcon className="size-3" /> : null}
                        </span>
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex size-5 shrink-0 items-center justify-center text-content-secondary"
                        >
                          <EditIcon className="size-4" />
                        </span>
                      )}
                      <label htmlFor={customId} className="sr-only">
                        {otherLabel}
                      </label>
                      <Input
                        id={customId}
                        name={`${formId}-${activeQuestion.id}-custom`}
                        size="sm"
                        value={currentDraft.custom}
                        disabled={disabled}
                        placeholder={activeQuestion.customPlaceholder ?? "Other…"}
                        onChange={(event) =>
                          applyCustomAnswer(activeQuestion, activeIndex, event.target.value)
                        }
                        className="h-9 min-w-0 flex-1 rounded-none border-0 bg-transparent px-0 text-body-md focus-visible:outline-none"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={customId} className="text-label-sm text-content-secondary">
                        {answerLabel}
                      </label>
                      <Textarea
                        id={customId}
                        name={`${formId}-${activeQuestion.id}-custom`}
                        size="sm"
                        value={currentDraft.custom}
                        disabled={disabled}
                        placeholder={activeQuestion.customPlaceholder ?? "Type your answer…"}
                        onChange={(event) =>
                          applyCustomAnswer(activeQuestion, activeIndex, event.target.value)
                        }
                        onKeyDown={(event) => {
                          if (event.key !== "Enter" || event.shiftKey) return;
                          if (
                            event.nativeEvent.isComposing ||
                            Reflect.get(event.nativeEvent, "keyCode") === 229
                          ) {
                            return;
                          }
                          event.preventDefault();
                          attemptContinue();
                        }}
                      />
                    </div>
                  )
                ) : null}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1">
              <p
                role="status"
                aria-live="polite"
                className={cn("text-caption text-error-base", feedback ? "block" : "sr-only")}
              >
                {feedback ?? ""}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="text"
                  size="sm"
                  disabled={disabled}
                  onClick={skipCurrent}
                >
                  {skipLabel}
                </Button>
                <div className="ms-auto flex flex-wrap items-center gap-2">
                  {activeIndex > 0 ? (
                    <Button
                      type="button"
                      variant="outlined"
                      size="sm"
                      disabled={disabled}
                      onClick={goBack}
                    >
                      {backLabel}
                    </Button>
                  ) : null}
                  <Button type="submit" variant="filled" size="sm" disabled={disabled}>
                    {isLast ? resolvedSubmitLabel : nextLabel}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </Card>
    );
  },
);
