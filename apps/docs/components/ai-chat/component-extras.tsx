import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import { VideoFigure } from "@/components/video-figure";

const conventions = [
  "单选、多选与自由输入共用同一张卡片，进度与跳过按题保留。",
  "数字键 1-9 选择选项；焦点在输入框内时不拦截按键。",
  "单选非末题选择后 200ms 自动前进，最后一题保留显式提交。",
  "收起只影响题体，草稿不丢；提交返回完整答案批次。",
];

/** Docs-only interaction notes and recording migrated from the removed AI chat page. */
export function AskUserQuestionExtras() {
  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id="interaction">
          交互约定
        </Heading>
        <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary">
          {conventions.map((item) => (
            <li key={item} className="pl-0.5">
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="recording">
          录屏：提问卡片
        </Heading>
        <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
          一次只问一题；选项用原生 radio /
          checkbox。单选非末题短暂停顿后自动前进，最后一题显式提交。
        </Text>
        <VideoFigure
          src="/media/ask-user-question/ask-user-question-12s.mp4"
          poster="/media/ask-user-question/ask-user-question-poster.png"
          width={578}
          height={540}
          label="AskUserQuestion 交互录屏"
          caption="单选自动前进、多选与自定义答案、收起再展开、提交答案批次；静音，60 fps，11.6 秒。"
        />
      </section>
    </div>
  );
}

/** Docs-only recording migrated from the removed AI chat page. */
export function ChatMessageRailExtras() {
  return (
    <section className="flex flex-col gap-4">
      <Heading level={2} size="lg" id="recording">
        录屏：消息小地图
      </Heading>
      <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
        鼠标沿轨道滑过每条用户消息的预览，点击第 4 条刻度跳到对应消息。
      </Text>
      <VideoFigure
        src="/media/chat-message-rail/minimap-6s.mp4"
        poster="/media/chat-message-rail/minimap-poster.png"
        width={740}
        height={620}
        label="消息小地图交互录屏"
        caption="悬停预览、点击第 4 条刻度跳转、离开后淡出；静音，60 fps，6.3 秒。"
      />
    </section>
  );
}
