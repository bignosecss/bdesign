import { getUi } from "@/lib/content/ui";
import type { Locale } from "@/lib/i18n";

/**
 * The 10 s architecture loop: theme-aware (html.dark swaps light/dark exports)
 * and reduced-motion aware (the .arch-media rules in globals.css swap the
 * animated GIF for its static final-frame PNG). Images are lazy so only the
 * displayed variant downloads once the figure scrolls into view.
 */
export function ArchitectureFigure({ locale }: { locale: Locale }) {
  const ui = getUi(locale);
  const alt = ui.architecture.alt;
  return (
    <figure className="flex min-w-0 flex-col gap-3">
      <div className="relative aspect-[960/620] w-full overflow-hidden rounded-lg bg-surface-raised">
        <img
          data-arch-media="light-motion"
          className="arch-media arch-media-light-motion absolute inset-0 h-full w-full object-contain"
          src="/media/architecture/bdesign-architecture-loop-light.gif"
          alt={alt}
          width={960}
          height={620}
          loading="lazy"
          decoding="async"
        />
        <img
          data-arch-media="dark-motion"
          data-md-ignore
          className="arch-media arch-media-dark-motion absolute inset-0 h-full w-full object-contain"
          src="/media/architecture/bdesign-architecture-loop-dark.gif"
          alt={alt}
          width={960}
          height={620}
          loading="lazy"
          decoding="async"
        />
        <img
          data-arch-media="light-still"
          data-md-ignore
          className="arch-media arch-media-light-still absolute inset-0 h-full w-full object-contain"
          src="/media/architecture/bdesign-architecture-light.png"
          alt={alt}
          width={1440}
          height={929}
          loading="lazy"
          decoding="async"
        />
        <img
          data-arch-media="dark-still"
          data-md-ignore
          className="arch-media arch-media-dark-still absolute inset-0 h-full w-full object-contain"
          src="/media/architecture/bdesign-architecture-dark.png"
          alt={alt}
          width={1440}
          height={929}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <p className="font-sans text-body-sm text-content-secondary">{ui.architecture.caption}</p>
      </figcaption>
    </figure>
  );
}
