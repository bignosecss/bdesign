import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { TemplateShell } from "@/components/templates/template-shell";
import { getTemplates } from "@/lib/content/pages";
import { getRoutes } from "@/lib/content/routes";
import { localePath, type Locale } from "@/lib/i18n";
import { templateShotPath } from "@/lib/template-media";
import { buildJsonLdGraph, routeMetaFor } from "@/lib/seo";

const stateTransition =
  "transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] motion-reduce:transition-none";

function ArrowRightIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <path
        d="M3 8h9M9 4l3.5 4L9 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Template gallery: each template is one card whose whole surface links to its
 * preview page. The thumbnail swaps between its light and dark shots with the
 * docs theme (see the `.template-shot` rules in globals.css). A single
 * template reads as one wide editorial feature: screenshot on the left, title
 * and action on the right, so the card fills the wide shell without a second
 * empty grid column.
 */
export function TemplateIndexView({ locale }: { locale: Locale }) {
  const path = "/templates";
  const meta = routeMetaFor(locale, path);
  const card = getTemplates(locale).index.card;
  const labels = getRoutes(locale).labels;

  return (
    <TemplateShell locale={locale} path={path}>
      <JsonLd graph={buildJsonLdGraph(locale, path, [{ label: labels.templates }])} />
      <article className="mx-auto flex w-full max-w-[72rem] flex-col gap-8">
        <header className="flex max-w-3xl flex-col gap-2">
          <Heading level={1} size="xl" className="bd-display text-balance">
            {meta.heading}
          </Heading>
          <Text as="p" size="body-lg" tone="secondary" className="bd-measure-prose">
            {meta.description}
          </Text>
        </header>

        <ul className="grid gap-6">
          <li className="min-w-0">
            <Link
              href={localePath(locale, "/templates/ai-chat")}
              className={`group grid h-full overflow-hidden rounded-lg bg-surface-raised no-underline hover:bg-surface-raised-high md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] ${stateTransition} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring`}
            >
              <div className="aspect-[16/10] overflow-hidden bg-surface-default">
                <img
                  className="template-shot template-shot-light h-full w-full object-cover object-left-top"
                  src={templateShotPath(locale, "light")}
                  alt=""
                  width={1440}
                  height={900}
                  fetchPriority="high"
                  decoding="async"
                />
                <img
                  className="template-shot template-shot-dark h-full w-full object-cover object-left-top"
                  src={templateShotPath(locale, "dark")}
                  alt=""
                  width={1440}
                  height={900}
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  data-md-ignore
                />
              </div>
              <div className="flex flex-1 flex-col gap-4 p-6 md:p-8">
                <div className="flex flex-col gap-2">
                  <Heading level={2} size="lg" className="bd-display">
                    {card.name}
                  </Heading>
                  <Text as="p" size="body-md" tone="secondary">
                    {card.tagline}
                  </Text>
                </div>
                <span className="mt-auto inline-flex w-fit items-center gap-1.5 text-label-md text-accent-text group-hover:underline group-hover:underline-offset-4">
                  {card.previewLabel}
                  <ArrowRightIcon />
                </span>
              </div>
            </Link>
          </li>
        </ul>
      </article>
    </TemplateShell>
  );
}
