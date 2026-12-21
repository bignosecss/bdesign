import {
  Badge,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Text,
} from "@bignosecss/bdesign-react";
import Link from "next/link";
import { VocabularyGrid } from "@/components/ai-chat/vocabulary-grid";
import { DemoPreview } from "@/components/demo-preview";
import { QuestionPromptDemo } from "@/components/pattern-demos/ai-chat.demo";
import { VideoFigure } from "@/components/video-figure";
import { highlight } from "@/lib/highlight";
import { getPatternDemoCode } from "@/lib/pattern-registry";

export const metadata = {
  title: "AI 对话界面",
  description:
    "Agent 聊天界面中 21 个动效术语的 live demo：streaming、status、tool calls、composer、layout 与 reduced-motion 实践。",
};

const moments = [
  {
    title: "Think",
    zh: "思考",
    body: "在第一个 token 到达前，用状态词、计时器和阶段名说明模型在做什么。",
  },
  {
    title: "Write",
    zh: "书写",
    body: "把网络分块翻译成“正在写”：blur-in、caret、progressive markdown。",
  },
  {
    title: "Act",
    zh: "调用",
    body: "工具行、时间轴和审批卡让 agent 的行动可追踪，而不是一团转圈。",
  },
  {
    title: "Deliver",
    zh: "交付",
    body: "完成态用 crossfade 收束；产物用 push drawer 打开，同时保留对话上下文。",
  },
];

export default async function AiChatPattern() {
  const questionCode = getPatternDemoCode("ai-chat", "QuestionPromptDemo");
  const questionHtml = await highlight(questionCode);

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">Patterns</Badge>
          <Badge tone="neutral">21 terms</Badge>
          <Badge tone="neutral">8 categories</Badge>
          <Badge tone="success">live demos</Badge>
        </div>
        <Heading level={1} size="lg">
          AI 对话界面词汇表
        </Heading>
        <Text size="body-lg" tone="secondary" className="max-w-2xl">
          Agent 聊天界面已经长出了自己的动画语言。把这些效果和英文 term 对上，就能精确描述它、
          复刻它，也能在 review 和 prompt 里一句话点名它。
        </Text>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          这些词来自对 T3 Code 等 agent chat UI 的观察。每张卡把效果、术语、状态语义、实现参数和
          bdesign 的 token 放在一起。颜色、字体、间距、圆角和交互组件都来自 bdesign，动效节奏来自
          DESIGN.md 的 motion token；演示自身的编排延迟（何时插入下一块、何时重播）由各 demo
          的状态机负责。明暗主题和 reduced-motion 都有对应分支。
        </Text>
      </header>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="moments">
          四个瞬间
        </Heading>
        <div className="bd-breakout grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {moments.map((moment) => (
            <Card key={moment.title}>
              <CardHeader>
                <div className="flex items-baseline justify-between gap-2">
                  <CardTitle>{moment.title}</CardTitle>
                  <span className="text-label-sm text-content-tertiary">{moment.zh}</span>
                </div>
                <CardDescription>{moment.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="question">
          提问卡片：AskUserQuestion
        </Heading>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          Agent 需要确认方向时，把问题塞进普通消息最容易被忽略。AskUserQuestion 参考了 T3 Code
          的折叠提问条与 DeepSeek Harness 的逐题卡片：一次只问一题，选项使用原生 radio /
          checkbox，自由输入与单选互斥、与多选并存，单选非末题短暂停顿后自动前进，最后一题必须显式提交。
        </Text>
        <div className="flex flex-col gap-4">
          <DemoPreview name="提问卡片" code={questionCode} html={questionHtml}>
            <QuestionPromptDemo />
          </DemoPreview>
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>交互约定</CardTitle>
              <CardDescription>
                组件封装了键盘、焦点、折叠与提交状态，应用只负责传入问题和接收答案。
              </CardDescription>
            </CardHeader>
            <div className="flex flex-col gap-3 px-5 pb-5">
              <ul className="flex flex-col gap-2">
                {[
                  "单选 / 多选 / 自由输入共用同一张卡片，进度与跳过按题保留。",
                  "数字键 1–9 选择选项；焦点在输入框内时不会拦截按键。",
                  "DeepSeek 的单选自动前进与 T3 Code 的折叠摘要合并为同一条流程。",
                  "收起只影响题体，草稿不丢；提交始终返回完整答案批次。",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-content-tertiary">
                      —
                    </span>
                    <Text size="body-sm" tone="secondary">
                      {item}
                    </Text>
                  </li>
                ))}
              </ul>
              <Link
                href="/docs/components/ask-user-question"
                className="text-label-sm text-accent-text underline underline-offset-2"
              >
                查看 AskUserQuestion 组件文档 →
              </Link>
            </div>
          </Card>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="recording-question">
          录屏：提问卡片
        </Heading>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          60 fps 逐帧录制的{" "}
          <Link
            href="/docs/components/ask-user-question"
            className="text-accent-text hover:underline"
          >
            AskUserQuestion
          </Link>
          ：单选后自动进入下一题，多选并输入自定义
          Other，收起再展开保留草稿，最后提交并显示答案批次。
        </Text>
        <VideoFigure
          src="/media/ask-user-question/ask-user-question-12s.mp4"
          poster="/media/ask-user-question/ask-user-question-poster.png"
          width={578}
          height={540}
          label="AskUserQuestion 交互录屏"
          caption="录屏内容：单选自动前进、多选与自定义答案、收起展开、提交答案批次；静音，60 fps，11.6 秒。"
        />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="recording-minimap">
          录屏：消息小地图
        </Heading>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          60 fps 逐帧录制的{" "}
          <Link
            href="/docs/components/chat-message-rail"
            className="text-accent-text hover:underline"
          >
            ChatMessageRail
          </Link>
          ：鼠标从右侧进入，沿轨道滑过每条用户消息的预览，在第 4 条刻度上点击跳到对应消息，
          再扫过下一条预览后离开。画面取自本地构建，未做后期合成。
        </Text>
        <VideoFigure
          src="/media/chat-message-rail/minimap-6s.mp4"
          poster="/media/chat-message-rail/minimap-poster.png"
          width={740}
          height={620}
          label="消息小地图交互录屏"
          caption="录屏内容：悬停预览、点击第 4 条刻度跳转、离开后淡出收起；静音，60 fps，6.3 秒。"
        />
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="vocabulary">
          词汇表
        </Heading>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          21 张卡按状态语义分组。每张卡的 demo 进入视口后自动播放；顶部的暂停控制冻结动效，Replay
          只重播当前卡。
        </Text>
        <VocabularyGrid />
      </section>

      <footer className="border-t border-border-default pt-4">
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          这一版收 21 个高频词，覆盖 8 类。完整词表约 45 个词，后续会补 thinking orb、context
          meter、rate limit、voice orb、plan list、checkpoint 等。
        </Text>
      </footer>
    </div>
  );
}
