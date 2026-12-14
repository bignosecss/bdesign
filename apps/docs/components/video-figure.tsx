import { Text } from "@bignosecss/bdesign-react";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/bdesign";

/**
 * A captioned recording for docs pages. The media is silent, so the caption is
 * the text alternative: it says what the clip shows and which control it drives.
 * Native controls stay on; `preload="none"` keeps the file off the initial load
 * and the poster carries the first paint without layout shift.
 */
export function VideoFigure({
  src,
  poster,
  width,
  height,
  label,
  caption,
}: {
  src: string;
  poster: string;
  width: number;
  height: number;
  label: string;
  caption: string;
}) {
  return (
    <figure className="flex flex-col gap-2">
      <video
        controls
        muted
        playsInline
        preload="none"
        width={width}
        height={height}
        poster={`${BASE_PATH}${poster}`}
        aria-label={label}
        className="h-auto w-full max-w-[740px] rounded-lg border border-border-default bg-surface-muted"
      >
        <source src={`${BASE_PATH}${src}`} type="video/mp4" />
      </video>
      <figcaption className="max-w-[740px]">
        <Text size="body-sm" tone="secondary">
          {caption}
        </Text>
      </figcaption>
    </figure>
  );
}
