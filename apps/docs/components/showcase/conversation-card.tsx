"use client";

import {
  AskUserQuestion,
  type AskUserQuestionAnswer,
  type AskUserQuestionItem,
} from "@bdesign-react/AskUserQuestion";
import { Button } from "@bdesign-react/Button";
import { Text } from "@bdesign-react/Text";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import type { ShowcaseContent } from "@/content/types";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseCard } from "./card-shell";

function formatAnswer(
  answer: AskUserQuestionAnswer | undefined,
  copy: ShowcaseContent["conversation"],
) {
  if (!answer) return copy.unanswered;
  if (answer.skipped) return copy.skipped;
  const parts = [
    ...answer.selected,
    ...(answer.custom ? [`${copy.otherPrefix}${answer.custom}`] : []),
  ];
  return parts.join(copy.separator) || copy.unanswered;
}

export function ConversationCard({ className }: { className?: string }) {
  const locale = useLocale();
  const copy = getShowcase(locale).conversation;
  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);
  const questions: AskUserQuestionItem[] = [
    {
      id: "start",
      header: copy.question.header,
      question: copy.question.question,
      detail: copy.question.detail,
      options: copy.question.options.map((option) => ({
        label: option.label,
        description: option.description,
      })),
      customPlaceholder: copy.question.customPlaceholder,
    },
  ];

  return (
    <ShowcaseCard
      slot="conversation"
      label={copy.label}
      hint={copy.hint}
      href={localePath(locale, "/docs/components/ask-user-question")}
      linkLabel={copy.linkLabel}
      className={className}
    >
      {answers ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Text as="p" size="label-md">
              {copy.answersSent}
            </Text>
            <Text as="p" size="body-sm" tone="secondary">
              {copy.answersNote}
            </Text>
          </div>
          <Text as="p" size="body-sm" className="font-mono text-content-secondary">
            {answers[0]?.id} · {formatAnswer(answers[0], copy)}
          </Text>
          <Button
            variant="outlined"
            size="sm"
            className="self-start"
            onClick={() => setAnswers(null)}
          >
            {copy.askAgain}
          </Button>
        </div>
      ) : (
        <AskUserQuestion
          label={copy.labels.card}
          questions={questions}
          submitLabel={copy.labels.submit}
          skipLabel={copy.labels.skip}
          dismissLabel={copy.labels.dismiss}
          collapseLabel={copy.labels.collapse}
          expandLabel={copy.labels.expand}
          otherLabel={copy.labels.other}
          answerLabel={copy.labels.answer}
          onSubmit={setAnswers}
        />
      )}
    </ShowcaseCard>
  );
}
