"use client";

import {
  AskUserQuestion,
  Button,
  Card,
  Text,
  type AskUserQuestionAnswer,
  type AskUserQuestionItem,
} from "@bignosecss/bdesign-react";
import { useState } from "react";

export const QuestionPromptDemo = () => {
  const questions: AskUserQuestionItem[] = [
    {
      id: "direction",
      header: "Direction",
      question: "Which direction should the launch post lead with?",
      detail: "I compared the top cited videos with the questions buyers ask.",
      options: [
        {
          label: "Battery life in cold weather",
          description: "About 40% of buyer questions; every source agrees on the mechanism.",
          recommended: true,
        },
        {
          label: "Charging speed and habits",
          description: "High search volume, but the evidence is thinner.",
        },
        {
          label: "Repair cost and longevity",
          description: "A smaller audience that stays loyal.",
        },
      ],
      customPlaceholder: "Other direction…",
    },
    {
      id: "proof",
      header: "Proof",
      question: "Which proof points should the post include?",
      detail: "Select all that apply, or add one of your own.",
      multiSelect: true,
      options: [
        { label: "Cold-weather range test", description: "One chart with the measured drop." },
        { label: "Buyer checklist", description: "Five questions to ask before buying." },
        { label: "Charging habits", description: "When and how often to top up." },
      ],
      customPlaceholder: "Other proof point…",
    },
  ];
  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);

  const formatAnswer = (answer: AskUserQuestionAnswer) => {
    if (answer.skipped) return "Skipped";
    const parts = [...answer.selected, ...(answer.custom ? [`Other: ${answer.custom}`] : [])];
    return parts.length > 0 ? parts.join(", ") : "No answer";
  };

  if (answers) {
    return (
      <Card className="flex w-full max-w-md flex-col gap-3 p-4">
        <div className="flex flex-col gap-0.5">
          <Text as="p" size="label-md">
            Answers sent
          </Text>
          <Text as="p" size="body-sm" tone="secondary">
            The agent receives one batch with both questions.
          </Text>
        </div>
        <ul className="flex flex-col gap-1.5">
          {answers.map((answer) => (
            <li key={answer.id} className="flex gap-2 text-body-sm">
              <span className="w-16 shrink-0 font-mono text-caption text-content-secondary">
                {answer.id}
              </span>
              <span className="min-w-0 text-content-primary">{formatAnswer(answer)}</span>
            </li>
          ))}
        </ul>
        <Button
          variant="outlined"
          size="sm"
          className="self-start"
          onClick={() => setAnswers(null)}
        >
          Ask again
        </Button>
      </Card>
    );
  }

  return (
    <AskUserQuestion label="Launch post questions" questions={questions} onSubmit={setAnswers} />
  );
};
