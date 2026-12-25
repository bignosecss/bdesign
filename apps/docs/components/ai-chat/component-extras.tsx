import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import { VideoFigure } from "@/components/video-figure";
import { getComponentOverlay } from "@/lib/content/components";
import type { Locale } from "@/lib/i18n";

/** Docs-only interaction notes and recording migrated from the removed AI chat page. */
export function AskUserQuestionExtras({ locale }: { locale: Locale }) {
  const extras = getComponentOverlay(locale, "ask-user-question")?.extras;
  const interaction = extras?.interaction;
  const recording = extras?.recording;
  if (!interaction && !recording) return null;
  return (
    <div className="flex flex-col gap-12">
      {interaction ? (
        <section className="flex flex-col gap-3">
          <Heading level={2} size="lg" id="interaction">
            {interaction.heading}
          </Heading>
          <ul className="flex list-disc flex-col gap-1.5 pl-4 text-body-md text-content-secondary marker:text-content-tertiary">
            {interaction.items.map((item) => (
              <li key={item} className="pl-0.5">
                {item}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {recording ? (
        <section className="flex flex-col gap-4">
          <Heading level={2} size="lg" id="recording">
            {recording.heading}
          </Heading>
          <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
            {recording.description}
          </Text>
          <VideoFigure
            src="/media/ask-user-question/ask-user-question-12s.mp4"
            poster="/media/ask-user-question/ask-user-question-poster.png"
            width={578}
            height={540}
            label={recording.videoLabel}
            caption={recording.videoCaption}
          />
        </section>
      ) : null}
    </div>
  );
}

/** Docs-only recording migrated from the removed AI chat page. */
export function ChatMessageRailExtras({ locale }: { locale: Locale }) {
  const recording = getComponentOverlay(locale, "chat-message-rail")?.extras?.recording;
  if (!recording) return null;
  return (
    <section className="flex flex-col gap-4">
      <Heading level={2} size="lg" id="recording">
        {recording.heading}
      </Heading>
      <Text as="p" size="body-md" tone="secondary" className="max-w-[42rem]">
        {recording.description}
      </Text>
      <VideoFigure
        src="/media/chat-message-rail/minimap-6s.mp4"
        poster="/media/chat-message-rail/minimap-poster.png"
        width={740}
        height={620}
        label={recording.videoLabel}
        caption={recording.videoCaption}
      />
    </section>
  );
}
