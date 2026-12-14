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
import { VideoFigure } from "@/components/video-figure";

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

export default function AiChatPattern() {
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
        <Heading level={2} size="md">
          四个瞬间
        </Heading>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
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
        <Heading level={2} size="md">
          录屏：消息小地图
        </Heading>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          60 fps 逐帧录制的{" "}
          <Link href="/components/chat-message-rail" className="text-accent-text hover:underline">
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
        <Heading level={2} size="md">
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
