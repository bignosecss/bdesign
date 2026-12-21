const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/bdesign";
const ARCH_MEDIA = `${BASE_PATH}/media/architecture`;
const ARCH_ALT =
  "bdesign 架构循环：DESIGN.md 经 tokens build.mjs 编译为 styles.css、tailwind.css、tokens.json 与 tokens.d.ts；check.mjs 校验 lint、对比度、parity 与新鲜度；组件在 bdesign-react 中就位；文档站由这些组件构建。";

/**
 * The 10 s architecture loop: theme-aware (html.dark swaps light/dark exports)
 * and reduced-motion aware (the .arch-media rules in globals.css swap the
 * animated GIF for its static final-frame PNG). Images are lazy so only the
 * displayed variant downloads once the figure scrolls into view.
 */
export function ArchitectureFigure() {
  return (
    <figure className="bd-breakout flex min-w-0 flex-col gap-3">
      <div className="relative aspect-[960/620] w-full overflow-hidden rounded-lg border border-border-default bg-surface-page">
        <img
          data-arch-media="light-motion"
          className="arch-media arch-media-light-motion absolute inset-0 h-full w-full object-contain"
          src={`${ARCH_MEDIA}/bdesign-architecture-loop-light.gif`}
          alt={ARCH_ALT}
          width={960}
          height={620}
          loading="lazy"
          decoding="async"
        />
        <img
          data-arch-media="dark-motion"
          className="arch-media arch-media-dark-motion absolute inset-0 h-full w-full object-contain"
          src={`${ARCH_MEDIA}/bdesign-architecture-loop-dark.gif`}
          alt={ARCH_ALT}
          width={960}
          height={620}
          loading="lazy"
          decoding="async"
        />
        <img
          data-arch-media="light-still"
          className="arch-media arch-media-light-still absolute inset-0 h-full w-full object-contain"
          src={`${ARCH_MEDIA}/bdesign-architecture-light.png`}
          alt={ARCH_ALT}
          width={1440}
          height={929}
          loading="lazy"
          decoding="async"
        />
        <img
          data-arch-media="dark-still"
          className="arch-media arch-media-dark-still absolute inset-0 h-full w-full object-contain"
          src={`${ARCH_MEDIA}/bdesign-architecture-dark.png`}
          alt={ARCH_ALT}
          width={1440}
          height={929}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <p className="font-sans text-body-sm text-content-secondary">
          10 秒无缝循环。系统开启“减少动态”时显示静态终帧。
        </p>
      </figcaption>
    </figure>
  );
}
