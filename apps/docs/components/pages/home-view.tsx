import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "bdesign-tokens/tokens.json";
import Link from "next/link";
import { CopyButton } from "@/components/copy-button";
import { HomeTemplatePreview } from "@/components/home-template-preview";
import { JsonLd } from "@/components/json-ld";
import { PrinciplesStory } from "@/components/principles-story";
import { LiveShowcase } from "@/components/showcase/live-showcase";
import type { TokenSwatch, TypeSpecimen } from "@/components/showcase/token-card";
import { getHome, getShowcase } from "@/lib/content/pages";
import { localePath, type Locale } from "@/lib/i18n";
import { quickStartHref } from "@/lib/nav";
import { releaseVersion } from "@/lib/release";
import { buildJsonLdGraph, routeMetaFor } from "@/lib/seo";

const lightColors = tokens.colors.light as unknown as Record<string, { cssVar: string }>;
const typography = tokens.typography as unknown as Record<string, unknown>;

const SWATCH_PATHS = [
  "accent.base",
  "accent.text",
  "accent.container",
  "surface.raised",
  "content.primary",
  "border.default",
  "success.base",
  "error.base",
] as const;

const swatches: TokenSwatch[] = SWATCH_PATHS.flatMap((path) => {
  const entry = lightColors[path];
  return entry ? [{ token: entry.cssVar, label: path }] : [];
});

export async function HomeView({ locale }: { locale: Locale }) {
  const content = getHome(locale);
  const showcase = getShowcase(locale);
  const meta = routeMetaFor(locale, "/");

  const typeSamples = [
    { key: "display-lg", className: "text-display-lg", sample: showcase.token.typeSamples.display },
    {
      key: "headline-lg",
      className: "text-headline-lg",
      sample: showcase.token.typeSamples.headline,
    },
    { key: "body-md", className: "text-body-md", sample: showcase.token.typeSamples.body },
    { key: "code", className: "font-mono text-code", sample: showcase.token.typeSamples.code },
  ] as const;
  const typeScale: TypeSpecimen[] = typeSamples
    .filter((item) => Object.hasOwn(typography, item.key))
    .map((item) => ({
      token: `--text-${item.key}`,
      className: item.className,
      sample: item.sample,
    }));

  return (
    <>
      <JsonLd graph={buildJsonLdGraph(locale, "/")} />
      <div className="flex flex-col pb-16">
        <section
          aria-labelledby="hero-title"
          className="-mx-5 px-5 pt-10 pb-6 text-center sm:pt-14 sm:pb-8"
        >
          <div className="mx-auto flex max-w-[46rem] flex-col items-center">
            <Link
              href={localePath(locale, "/docs/resources/design-md")}
              className="inline-flex h-8 w-fit items-center gap-2 rounded-full bg-surface-raised px-3.5 font-mono text-caption text-content-secondary no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised-high hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <span>
                v{releaseVersion} · {content.hero.versionLinkLabel}
              </span>
              <span aria-hidden="true" className="text-content-tertiary">
                →
              </span>
            </Link>

            <Heading level={1} size="xl" id="hero-title" className="mt-6 max-w-[22em] text-balance">
              {content.hero.titleBefore}
              <span className="relative whitespace-nowrap">
                {content.hero.titleAccent}
                <svg
                  aria-hidden="true"
                  focusable="false"
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-[0.12em] left-[-3%] h-[0.26em] w-[106%] overflow-visible text-accent-base"
                >
                  <path
                    d="M2 7 C 18 4, 40 3, 58 5 S 84 7, 98 4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </span>
              {content.hero.titleAfter}
            </Heading>

            <Text as="p" size="body-lg" tone="secondary" className="mt-4 max-w-[34rem] text-pretty">
              {meta.description}
            </Text>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Button
                render={<Link href={localePath(locale, quickStartHref)} />}
                variant="outlined"
                size="md"
              >
                {content.hero.primaryAction}
              </Button>
              <Button
                render={<Link href={localePath(locale, "/docs/components")} />}
                variant="ghost"
                size="md"
              >
                {content.hero.secondaryAction}
              </Button>
            </div>

            <div className="mt-4 flex max-w-full justify-center">
              <div className="inline-flex h-10 max-w-full items-center gap-2.5 rounded-lg border border-border-default bg-surface-default pr-1.5 pl-3.5 font-mono text-code text-content-primary">
                <span aria-hidden="true" className="text-content-tertiary">
                  $
                </span>
                <code className="whitespace-nowrap">{content.hero.installCommand}</code>
                <CopyButton
                  text={content.hero.installCommand}
                  iconOnly
                  ariaLabel={content.hero.copyInstallAria}
                  track={{ event: "copy-install", data: { command: "hero", manager: "pnpm" } }}
                />
              </div>
            </div>
          </div>
        </section>

        <HomeTemplatePreview content={content.templatePreview} locale={locale} />

        <PrinciplesStory content={content.principles} />

        <section id="showcase" aria-labelledby="showcase-title" className="mt-20 sm:mt-28">
          <LiveShowcase title={content.showcase.title} swatches={swatches} typeScale={typeScale} />
        </section>
      </div>
    </>
  );
}
