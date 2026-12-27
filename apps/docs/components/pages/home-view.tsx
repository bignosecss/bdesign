import { Button } from "@bdesign-react/Button";
import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import Link from "next/link";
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
      <div className="flex flex-col gap-20 pb-16 sm:gap-24">
        <section
          aria-labelledby="hero-title"
          className="-mx-5 px-5 pt-14 pb-0 text-center sm:pt-20"
        >
          <div className="mx-auto flex max-w-[76rem] flex-col items-center">
            <Link
              href={localePath(locale, "/docs/resources/design-md")}
              className="inline-flex h-8 w-fit items-center gap-2 rounded-full bg-surface-raised px-3.5 text-label-md text-content-secondary no-underline transition-colors duration-[var(--motion-state-change-duration)] ease-[var(--motion-state-change-timing-function)] hover:bg-surface-raised-high hover:text-content-primary motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <span>
                v{releaseVersion} · {content.hero.versionLinkLabel}
              </span>
              <span aria-hidden="true" className="text-content-tertiary">
                →
              </span>
            </Link>

            <Heading
              level={1}
              size="display"
              id="hero-title"
              className="bd-hero-title mt-5 max-w-[20em] text-headline-xl sm:text-display-lg"
            >
              {content.hero.titleBefore}
              <span className="whitespace-nowrap">{content.hero.titleAccent}</span>
              {content.hero.titleAfter}
            </Heading>

            <Text as="p" size="body-lg" tone="secondary" className="mt-5 max-w-[32rem] text-pretty">
              {meta.description}
            </Text>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button
                render={<Link href={localePath(locale, quickStartHref)} />}
                variant="filled"
                size="md"
              >
                {content.hero.primaryAction}
              </Button>
              <Button
                render={<Link href={localePath(locale, "/docs/components")} />}
                variant="tonal"
                size="md"
              >
                {content.hero.secondaryAction}
              </Button>
            </div>
          </div>
        </section>

        <section id="showcase" aria-labelledby="showcase-title">
          <LiveShowcase title={content.showcase.title} swatches={swatches} typeScale={typeScale} />
        </section>

        <PrinciplesStory content={content.principles} />
      </div>
    </>
  );
}
