import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Heading,
  Text,
} from "@bignosecss/bdesign-react";
import Link from "next/link";
import { VideoFigure } from "@/components/video-figure";

const conventions = [
  "单选 / 多选 / 自由输入共用同一张卡片，进度与跳过按题保留。",
  "数字键 1–9 选择选项；焦点在输入框内时不会拦截按键。",
  "DeepSeek 的单选自动前进与 T3 Code 的折叠摘要合并为同一条流程。",
  "收起只影响题体，草稿不丢；提交始终返回完整答案批次。",
];

/** Docs-only interaction notes and recording migrated from the removed AI chat page. */
export function AskUserQuestionExtras() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="interaction">
          交互约定
        </Heading>
        <Card className="max-w-2xl">
          <CardHeader>
            <CardTitle>交互约定</CardTitle>
            <CardDescription>
              组件封装了键盘、焦点、折叠与提交状态，应用只负责传入问题和接收答案。
            </CardDescription>
          </CardHeader>
          <div className="flex flex-col gap-3 px-5 pb-5">
            <ul className="flex flex-col gap-2">
              {conventions.map((item) => (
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
          </div>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="recording">
          录屏：提问卡片
        </Heading>
        <Text size="body-sm" tone="secondary" className="max-w-2xl">
          Agent 需要确认方向时，把问题塞进普通消息最容易被忽略。AskUserQuestion 参考了 T3 Code
          的折叠提问条与 DeepSeek Harness 的逐题卡片：一次只问一题，选项使用原生 radio /
          checkbox，自由输入与单选互斥、与多选并存，单选非末题短暂停顿后自动前进，最后一题必须显式提交。
        </Text>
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
    </div>
  );
}

/** Docs-only recording migrated from the removed AI chat page. */
export function ChatMessageRailExtras() {
  return (
    <section className="flex flex-col gap-4">
      <Heading level={2} size="md" id="recording">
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
  );
}
