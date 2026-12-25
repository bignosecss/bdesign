"use client";

import { useState } from "react";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { Text } from "../Text/Text";
import {
  AskUserQuestion,
  type AskUserQuestionAnswer,
  type AskUserQuestionItem,
} from "./AskUserQuestion";

function formatAnswer(answer: AskUserQuestionAnswer) {
  if (answer.skipped) return "Skipped";
  const parts = [...answer.selected, ...(answer.custom ? [`Other: ${answer.custom}`] : [])];
  return parts.length > 0 ? parts.join(", ") : "No answer";
}

function AnswerSummary({
  answers,
  onReset,
}: {
  answers: AskUserQuestionAnswer[];
  onReset: () => void;
}) {
  return (
    <Card className="flex w-full max-w-md flex-col gap-3 p-4">
      <div className="flex flex-col gap-0.5">
        <Text as="p" size="label-md" className="text-content-primary">
          Answer sent
        </Text>
        <Text as="p" size="body-sm" tone="secondary">
          The agent receives one batch with every question.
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
      <Button variant="outlined" size="sm" className="self-start" onClick={onReset}>
        Ask again
      </Button>
    </Card>
  );
}

const ANGLE_QUESTIONS: AskUserQuestionItem[] = [
  {
    id: "angle",
    header: "Content angle",
    question: "Which angle should the Wrenfield campaign lead with?",
    detail: "I grouped the top cited videos by the questions buyers actually ask.",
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
  },
];

export const SingleChoice = () => {
  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) {
    return (
      <Card className="flex w-full max-w-md flex-col items-start gap-3 p-4">
        <Text as="p" size="body-sm" tone="secondary">
          Question dismissed. The agent keeps going without an answer.
        </Text>
        <Button variant="outlined" size="sm" onClick={() => setDismissed(false)}>
          Ask again
        </Button>
      </Card>
    );
  }

  if (answers) {
    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;
  }

  return (
    <AskUserQuestion
      label="Battery angle question"
      questions={ANGLE_QUESTIONS}
      onSubmit={setAnswers}
      onDismiss={() => setDismissed(true)}
    />
  );
};

const CAMPAIGN_QUESTIONS: AskUserQuestionItem[] = [
  {
    id: "channel",
    header: "Channel",
    question: "Which channel should lead the campaign?",
    options: [
      {
        label: "Newsletter",
        description: "Warmer audience; the fastest way to test an angle.",
        recommended: true,
      },
      {
        label: "YouTube",
        description: "Higher reach, slower to produce.",
      },
      {
        label: "Instagram",
        description: "Visual proof needs photos from real riders.",
      },
    ],
    customPlaceholder: "Other channel…",
  },
  {
    id: "topics",
    header: "Topics",
    question: "Which topics should the drafts cover?",
    detail: "Select all that apply, or add a topic of your own.",
    multiSelect: true,
    options: [
      {
        label: "Battery life in cold weather",
        description: "Mechanism, data, and a short buying checklist.",
      },
      { label: "Charging habits", description: "When and how often to top up." },
      { label: "Repair costs", description: "What parts fail and what they cost." },
    ],
    customPlaceholder: "Other topic…",
  },
];

export const MultipleQuestions = () => {
  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);

  if (answers) {
    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;
  }

  return (
    <AskUserQuestion
      label="Campaign questions"
      questions={CAMPAIGN_QUESTIONS}
      onSubmit={setAnswers}
    />
  );
};

const BRIEF_QUESTIONS: AskUserQuestionItem[] = [
  {
    id: "next",
    header: "Follow-up",
    question: "What should I prioritize in the next pass?",
    detail: "Add any constraints, people, or sources I should keep in mind.",
    customPlaceholder: "e.g. Focus on European commuters",
  },
];

export const FreeText = () => {
  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);

  if (answers) {
    return <AnswerSummary answers={answers} onReset={() => setAnswers(null)} />;
  }

  return (
    <AskUserQuestion
      label="Research brief question"
      questions={BRIEF_QUESTIONS}
      onSubmit={setAnswers}
    />
  );
};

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
