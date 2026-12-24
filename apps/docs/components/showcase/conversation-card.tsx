"use client";

import {
  AskUserQuestion,
  Button,
  Text,
  type AskUserQuestionAnswer,
  type AskUserQuestionItem,
} from "@pterosaurscannotfly/bdesign-react";
import { useState } from "react";
import { ShowcaseCard } from "./card-shell";

const QUESTIONS: AskUserQuestionItem[] = [
  {
    id: "start",
    header: "下一步",
    question: "先从哪里开始了解 bdesign？",
    detail: "选择一个方向，或输入自己的问题。",
    options: [
      { label: "快速开始", description: "安装、导入与验证命令。" },
      { label: "组件目录", description: "用法、props 与 live demo。" },
      { label: "DESIGN.md", description: "token、prose 与校验规则。" },
    ],
    customPlaceholder: "输入其他方向…",
  },
];

function formatAnswer(answer: AskUserQuestionAnswer | undefined) {
  if (!answer) return "未作答";
  if (answer.skipped) return "已跳过";
  const parts = [...answer.selected, ...(answer.custom ? [`其他：${answer.custom}`] : [])];
  return parts.join("，") || "未作答";
}

export function ConversationCard({ className }: { className?: string }) {
  const [answers, setAnswers] = useState<AskUserQuestionAnswer[] | null>(null);

  return (
    <ShowcaseCard
      slot="conversation"
      label="对话"
      hint="AskUserQuestion · Radio · 自由输入"
      href="/docs/components/ask-user-question"
      linkLabel="AskUserQuestion 文档 →"
      className={className}
    >
      {answers ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <Text as="p" size="label-md">
              答案已发送
            </Text>
            <Text as="p" size="body-sm" tone="secondary">
              组件把这一批答案交给调用方，由应用决定下一步。
            </Text>
          </div>
          <div className="rounded-md border border-border-default bg-surface-muted p-3">
            <Text as="p" size="body-sm" className="font-mono">
              {answers[0]?.id} · {formatAnswer(answers[0])}
            </Text>
          </div>
          <Button
            variant="outlined"
            size="sm"
            className="self-start"
            onClick={() => setAnswers(null)}
          >
            重新提问
          </Button>
        </div>
      ) : (
        <AskUserQuestion
          label="bdesign 入门问题"
          questions={QUESTIONS}
          submitLabel="发送答案"
          skipLabel="跳过"
          dismissLabel="关闭问题"
          collapseLabel="收起问题"
          expandLabel="展开问题"
          otherLabel="其他答案"
          answerLabel="你的回答"
          onSubmit={setAnswers}
        />
      )}
    </ShowcaseCard>
  );
}
