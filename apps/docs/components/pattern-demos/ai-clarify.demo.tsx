"use client";

import { Bubble } from "@bdesign-react/Bubble";
import { Chat } from "@bdesign-react/Chat";
import { Markdown } from "@bdesign-react/Markdown";
import { Message } from "@bdesign-react/Message";
import { MessageScroller } from "@bdesign-react/MessageScroller";
import { PromptInput } from "@bdesign-react/PromptInput";
import {
  Questionnaire,
  type QuestionnaireAnswer,
  type QuestionnaireItem,
} from "@bdesign-react/Questionnaire";
import { StreamingText } from "@bdesign-react/StreamingText";
import { Trace } from "@bdesign-react/Trace";
import { useEffect, useState } from "react";
import {
  ScenarioStage,
  StageSurface,
  useScriptedScenario,
} from "@/components/ai-patterns/scenario";
import { ComposerLane } from "@/components/composer-lane";

export const ClarifyBeforeActing = () => {
  const controller = useScriptedScenario(TRANSITIONS);
  const [value, setValue] = useState("");
  const [summary, setSummary] = useState<string | null>(null);
  const step = controller.step;
  const finished = step >= TRANSITIONS.length;

  useEffect(() => {
    setSummary(null);
  }, [controller.run]);

  const submitAnswers = (answers: QuestionnaireAnswer[]) => {
    setSummary(summarize(answers));
    controller.resolveGate();
  };

  const drafting = step >= 2 || summary !== null;
  const traceTitle = finished
    ? "已起草邮件通讯"
    : drafting
      ? "正在起草邮件通讯…"
      : "正在等待你的回答";

  return (
    <ScenarioStage slug="clarify" title="先澄清再行动" controller={controller}>
      <StageSurface>
        <Chat
          className="h-full min-h-0 flex-1"
          composerPlacement="overlay"
          composer={
            <ComposerLane>
              <PromptInput
                label="消息"
                placeholder="继续提问…"
                submitLabel="发送"
                stopLabel="停止生成"
                value={value}
                onValueChange={setValue}
                onSubmit={() => setValue("")}
              />
            </ComposerLane>
          }
        >
          <MessageScroller label="澄清对话" className="min-h-0 flex-1">
            <Message from="user" label="用户消息">
              <Bubble>能帮我准备一下发布的内容吗？</Bubble>
            </Message>
            {step >= 1 ? (
              <Message from="assistant" label="助手消息">
                <div className="flex flex-col gap-2">
                  <StreamingText
                    variant="blur-in"
                    text="可以，不过我需要先确认三件事。"
                    streaming={step === 1 && !controller.reducedMotion}
                    caret={false}
                  />
                  <Trace title={traceTitle} status={finished ? "done" : "running"} />
                </div>
              </Message>
            ) : null}
            {step >= 1 && !summary ? (
              <Questionnaire
                label="发布准备问题"
                questions={QUESTIONS}
                onSubmit={submitAnswers}
                submitLabel="发送答案"
                nextLabel="下一题"
                backLabel="上一题"
                skipLabel="跳过"
                otherLabel="其他回答"
                answerLabel="你的回答"
                incompleteMessage="请先选择选项或填写回答。"
              />
            ) : null}
            {summary ? (
              <Message from="user" label="用户消息">
                <Bubble>{summary}</Bubble>
              </Message>
            ) : null}
            {step >= 3 ? (
              <Message from="assistant" label="助手消息">
                <Markdown streaming={!finished && !controller.reducedMotion} flash caret={false}>
                  {finished ? RESULT_MARKDOWN : RESULT_LEAD}
                </Markdown>
              </Message>
            ) : null}
          </MessageScroller>
        </Chat>
      </StageSurface>
    </ScenarioStage>
  );
};

const TRANSITIONS = [
  { delay: 450, gate: "clarify" },
  { delay: 650 },
  { delay: 900 },
  { delay: 700 },
];

const CHANNEL_LABELS: Record<string, string> = {
  newsletter: "邮件通讯",
  blog: "博客文章",
  changelog: "更新日志",
};

const ASSET_LABELS: Record<string, string> = {
  hero: "主视觉图",
  video: "短视频",
  audio: "音频片段",
};

const QUESTIONS: QuestionnaireItem[] = [
  {
    id: "channel",
    header: "渠道",
    question: "要准备哪个渠道？",
    options: [
      { value: "newsletter", label: "邮件通讯", description: "发送给 4,200 位订阅者" },
      { value: "blog", label: "博客文章", description: "发布在 wrenfield.com" },
    ],
    customPlaceholder: "其他渠道…",
  },
  {
    id: "assets",
    header: "素材",
    question: "需要哪些素材？",
    multiSelect: true,
    options: [
      { value: "hero", label: "主视觉图", description: "页头 1200×630" },
      { value: "video", label: "短视频", description: "15\u00a0秒竖版" },
    ],
    customPlaceholder: "其他素材…",
  },
  {
    id: "extra",
    header: "补充",
    question: "还有什么需要补充？",
    customPlaceholder: "例如：提到 20% 发布折扣",
  },
];

const RESULT_LEAD = "**主题：**20% 发布折扣现已上线。";
const RESULT_MARKDOWN = [
  RESULT_LEAD,
  "",
  "主视觉图和短视频放在开头，后面接两段短文和一个前往商店的按钮。",
].join("\n");

function summarize(answers: QuestionnaireAnswer[]) {
  const pick = (id: string) => answers.find((answer) => answer.id === id);
  const channel = pick("channel");
  const assets = pick("assets");
  const extra = pick("extra");
  const channelText =
    !channel || channel.skipped
      ? "未回答"
      : [...channel.selected.map((item) => CHANNEL_LABELS[item] ?? item), channel.custom]
          .filter(Boolean)
          .join("、") || "未回答";
  const assetText =
    !assets || assets.skipped
      ? "未回答"
      : [...assets.selected.map((item) => ASSET_LABELS[item] ?? item), assets.custom]
          .filter(Boolean)
          .join("、") || "未回答";
  const extraText =
    !extra || extra.skipped ? "未回答" : extra.custom?.trim() ? extra.custom.trim() : "无";
  return `渠道：${channelText} · 素材：${assetText} · 补充：${extraText}`;
}
