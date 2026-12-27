"use client";

import {
  Questionnaire,
  type QuestionnaireAnswer,
  type QuestionnaireItem,
} from "@bdesign-react/Questionnaire";
import { Button } from "@bdesign-react/Button";
import { useState } from "react";
import { getShowcase } from "@/lib/content/showcase";
import type { ShowcaseContent } from "@/content/types";
import { localePath } from "@/lib/i18n";
import { useLocale } from "@/lib/use-locale";
import { ShowcaseTile } from "./tile";

function formatAnswer(
  answer: QuestionnaireAnswer | undefined,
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

export function ConversationCard() {
  const locale = useLocale();
  const copy = getShowcase(locale).conversation;
  const [answers, setAnswers] = useState<QuestionnaireAnswer[] | null>(null);
  const questions: QuestionnaireItem[] = [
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
    <ShowcaseTile
      slot="conversation"
      label={copy.label}
      href={localePath(locale, "/docs/components/questionnaire")}
      linkLabel={copy.linkLabel}
    >
      {answers ? (
        <div className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col justify-center gap-5">
          <div className="flex flex-col gap-1">
            <p className="text-label-md text-content-primary">{copy.answersSent}</p>
            <p className="font-mono text-code text-content-secondary">
              {answers[0]?.id} · {formatAnswer(answers[0], copy)}
            </p>
          </div>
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
        <div className="flex min-h-0 flex-1 flex-col justify-center">
          <Questionnaire
            className="mx-auto"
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
        </div>
      )}
    </ShowcaseTile>
  );
}
