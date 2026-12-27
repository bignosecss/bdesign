import { Heading } from "@bdesign-react/Heading";
import { Text } from "@bdesign-react/Text";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { RichText } from "@/components/rich-text";
import { getFoundations } from "@/lib/content/pages";
import { getRoute } from "@/lib/content/routes";
import type { Locale } from "@/lib/i18n";
import { getLayoutRule } from "@/lib/layout-rule";
import { routeMetaFor } from "@/lib/seo";

type ColorEntry = {
  value: string;
  cssVar: string;
  hex?: string;
  oklch?: string;
  alpha?: number;
};
type ColorMap = Record<string, ColorEntry>;

const colors = tokens.colors as unknown as {
  palette: ColorMap;
  light: ColorMap;
  dark: ColorMap;
};

const SURFACES = [
  "surface.page",
  "surface.default",
  "surface.raised",
  "surface.raised-high",
  "surface.raised-highest",
  "surface.muted",
];

function channel(value: number) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = ((value >> 16) & 255) / 255;
  const g = ((value >> 8) & 255) / 255;
  const b = (value & 255) / 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  const [high, low] = a > b ? [a, b] : [b, a];
  return (high + 0.05) / (low + 0.05);
}

function group(entries: ColorMap) {
  const groups: Record<string, Array<[string, ColorEntry]>> = {};
  for (const [path, entry] of Object.entries(entries)) {
    const key = path.split(".")[0] ?? "other";
    (groups[key] ??= []).push([path, entry]);
  }
  return groups;
}

function Swatch({ path, entry }: { path: string; entry: ColorEntry }) {
  return (
    <li className="flex min-w-0 items-center gap-3 rounded-md bg-surface-raised p-2">
      <span
        aria-hidden="true"
        className="size-8 shrink-0 rounded-sm"
        style={{ backgroundColor: entry.hex ?? entry.value }}
      />
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-body-sm wrap-anywhere text-content-primary">
          {path}
        </span>
        <span className="block font-mono text-caption wrap-anywhere text-content-secondary">
          {entry.hex ?? entry.value} · {entry.cssVar}
        </span>
      </span>
    </li>
  );
}

function ColorColumn({ title, entries }: { title: string; entries: ColorMap }) {
  const groups = group(entries);
  return (
    <section className="flex min-w-0 flex-col gap-5">
      <Heading level={3} size="sm">
        {title}
      </Heading>
      {Object.entries(groups).map(([name, items]) => (
        <div key={name} className="flex flex-col gap-2">
          <p className="text-label-sm text-content-tertiary">{name}</p>
          <ul className="grid grid-cols-1 gap-2 2xl:grid-cols-2">
            {items.map(([path, entry]) => (
              <Swatch key={path} path={path} entry={entry} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function ContrastTable({
  entries,
  headings,
  passLabel,
  failLabel,
}: {
  entries: ColorMap;
  headings: string[];
  passLabel: string;
  failLabel: string;
}) {
  const pairs: Array<[string, string, number]> = [];
  for (const role of [
    "content.primary",
    "content.secondary",
    "content.navigation",
    "accent.text",
  ]) {
    for (const surface of SURFACES) pairs.push([role, surface, 4.5]);
  }
  pairs.push(
    ["content.tertiary", "surface.page", 4.5],
    ["content.tertiary", "surface.default", 4.5],
  );
  for (const [background, foreground] of [
    ["accent.base", "accent.foreground"],
    ["accent.container", "accent.container-foreground"],
    ["accent.muted-container", "accent.muted-container-foreground"],
  ] as Array<[string, string]>) {
    pairs.push([foreground, background, 4.5]);
  }
  for (const family of ["success", "warning", "info", "error"]) {
    pairs.push([`${family}.foreground`, `${family}.base`, 4.5]);
    pairs.push([`${family}.container-foreground`, `${family}.container`, 4.5]);
  }
  pairs.push(["border.control", "surface.default", 3], ["focus.ring", "surface.page", 3]);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] border-collapse text-left">
        <thead>
          <tr>
            {headings.map((heading) => (
              <th
                key={heading}
                scope="col"
                className="border-b border-border-default pr-3 pb-2 text-label-sm text-content-tertiary"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pairs.map(([foreground, background, minimum]) => {
            const fg = entries[foreground]?.hex;
            const bg = entries[background]?.hex;
            if (!fg || !bg) return null;
            const value = ratio(fg, bg);
            const pass = value >= minimum;
            return (
              <tr
                key={`${foreground}-${background}`}
                className="border-b border-border-default last:border-b-0"
              >
                <td className="py-2 pr-3 font-mono text-body-sm">{foreground}</td>
                <td className="py-2 pr-3 font-mono text-body-sm text-content-secondary">
                  {background}
                </td>
                <td className="py-2 pr-3 font-mono text-body-sm">{value.toFixed(2)}:1</td>
                <td className="py-2 pr-3 font-mono text-body-sm text-content-secondary">
                  {minimum}:1
                </td>
                <td
                  className={`py-2 pr-3 font-mono text-body-sm ${pass ? "text-success-base" : "text-error-base"}`}
                >
                  {pass ? passLabel : failLabel}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

type TypographySpec = {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string | number;
  letterSpacing?: string;
};

const typography = tokens.typography as unknown as Record<string, TypographySpec>;
const spacing = tokens.spacing as unknown as Record<string, string>;
const rounded = tokens.rounded as unknown as Record<string, string>;
const motion = tokens.motion as unknown as Record<
  string,
  { duration: string; delay: string; timingFunction: string }
>;
const componentTokens = tokens.components as unknown as Record<
  string,
  { value: string; cssVar: string }
>;

const LAYOUT_KEYS = [
  "page-gutter",
  "page-block",
  "content-max-width",
  "measure-prose",
  "measure-prose-cjk",
] as const;
const LAYOUT_KEY_SET = new Set<string>(LAYOUT_KEYS);

export function FoundationView({ locale, slug }: { locale: Locale; slug: string }) {
  const route = getRoute(locale, `/docs/foundations/${slug}`);
  if (!route || route.kind !== "foundation") notFound();
  const meta = routeMetaFor(locale, `/docs/foundations/${slug}`);
  const content = getFoundations(locale);
  const layoutRule = getLayoutRule(locale);

  let body;
  switch (slug) {
    case "color":
      body = (
        <>
          <section className="flex flex-col gap-3">
            <Heading level={2} size="lg" id="palette">
              {content.color.paletteHeading}
            </Heading>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Object.entries(colors.palette).map(([path, entry]) => (
                <Swatch key={path} path={path} entry={entry} />
              ))}
            </ul>
          </section>

          <section className="grid gap-8 xl:grid-cols-2">
            <ColorColumn title={content.color.lightColumnTitle} entries={colors.light} />
            <ColorColumn title={content.color.darkColumnTitle} entries={colors.dark} />
          </section>

          <section className="flex flex-col gap-3">
            <Heading level={2} size="lg" id="contrast-light">
              {content.color.contrastLightHeading}
            </Heading>
            <ContrastTable
              entries={colors.light}
              headings={content.color.contrastHeadings}
              passLabel={content.color.pass}
              failLabel={content.color.fail}
            />
          </section>

          <section className="flex flex-col gap-3">
            <Heading level={2} size="lg" id="contrast-dark">
              {content.color.contrastDarkHeading}
            </Heading>
            <ContrastTable
              entries={colors.dark}
              headings={content.color.contrastHeadings}
              passLabel={content.color.pass}
              failLabel={content.color.fail}
            />
          </section>
        </>
      );
      break;
    case "typography":
      body = (
        <>
          <section className="flex flex-col gap-3">
            <Heading level={2} size="lg" id="type-scale">
              {content.typography.scaleHeading}
            </Heading>
            <Text as="p" size="body-sm" tone="secondary" className="bd-measure-prose">
              {content.typography.ratioNote}
            </Text>
            <div className="flex flex-col">
              {Object.entries(typography).map(([name, spec]) => (
                <div
                  key={name}
                  className="flex min-w-0 flex-col gap-1 border-b border-border-default py-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <code className="font-mono text-label-sm wrap-anywhere text-accent-text">
                      {name}
                    </code>
                    <span className="font-mono text-caption tabular-nums text-content-secondary">
                      {spec.fontSize} / {spec.lineHeight} / {spec.fontWeight}
                      {spec.letterSpacing ? ` / ${spec.letterSpacing}` : ""}
                    </span>
                  </div>
                  <span
                    className="min-w-0 wrap-anywhere"
                    style={{
                      fontFamily: spec.fontFamily,
                      fontSize: spec.fontSize,
                      lineHeight: spec.lineHeight,
                      fontWeight: spec.fontWeight,
                      letterSpacing: spec.letterSpacing,
                    }}
                  >
                    {content.typography.sampleText}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-4">
            <Heading level={2} size="lg" id="font-stack">
              {content.typography.stackHeading}
            </Heading>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-label-sm text-content-tertiary">--font-sans</p>
              <p
                className="text-body-md break-all"
                style={{ fontFamily: typography["body-md"]?.fontFamily }}
              >
                {content.typography.sansSample}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <p className="font-mono text-label-sm text-content-tertiary">--font-mono</p>
              <p
                className="text-body-md break-all"
                style={{ fontFamily: typography["code"]?.fontFamily }}
              >
                const token = &quot;--accent-base&quot;;
              </p>
            </div>
          </section>
        </>
      );
      break;
    case "spacing":
      body = (
        <>
          <section className="flex flex-col gap-3">
            <Heading level={2} size="lg" id="scale">
              {content.spacing.scaleHeading}
            </Heading>
            <ul className="flex flex-col gap-2.5">
              {Object.entries(spacing)
                .filter(([name]) => !LAYOUT_KEY_SET.has(name))
                .map(([name, value]) => (
                  <li key={name} className="flex items-center gap-4">
                    <code className="w-20 shrink-0 font-mono text-label-sm wrap-anywhere text-content-secondary">
                      {name}
                    </code>
                    <span
                      className="h-3 rounded-sm bg-accent-base"
                      style={{ width: value }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-label-sm text-content-secondary">{value}</span>
                  </li>
                ))}
            </ul>
          </section>
          <section className="flex flex-col gap-4">
            <Heading level={2} size="lg" id="layout">
              {content.spacing.layoutHeading}
            </Heading>
            <Text as="p" tone="secondary" className="bd-measure-prose">
              {layoutRule}
            </Text>
            <ul className="flex flex-col">
              {LAYOUT_KEYS.map((name) => (
                <li
                  key={name}
                  className="flex flex-col gap-1 border-b border-border-default py-3 last:border-b-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <code className="font-mono text-body-sm">spacing.{name}</code>
                    <span className="font-mono text-body-sm text-content-secondary">
                      {spacing[name]}
                    </span>
                  </div>
                  <Text size="body-sm" tone="secondary">
                    {content.spacing.layoutDescriptions[name]}
                  </Text>
                </li>
              ))}
            </ul>
          </section>
        </>
      );
      break;
    case "radius":
      body = (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {Object.entries(rounded).map(([name, value]) => (
            <li key={name} className="flex flex-col gap-2">
              <span
                aria-hidden="true"
                className="flex h-20 items-center justify-center bg-surface-raised"
                style={{ borderRadius: value }}
              >
                <span className="text-label-sm text-content-secondary">{name}</span>
              </span>
              <span className="font-mono text-label-sm text-content-secondary">
                --rounded-{name} · {value}
              </span>
            </li>
          ))}
        </ul>
      );
      break;
    case "elevation": {
      // Stage each shadow the way components use it, so the specimen keeps a visible edge in dark
      // mode, where surface.default matches surface.page: a selected tab lifts off a muted track,
      // and an overlay pairs the shadow with border.default.
      const shadows = [
        {
          name: "elevation-sm",
          token: componentTokens["elevation-sm.shadow"],
          frame: "bg-surface-muted",
          surface: "rounded-full bg-surface-default px-3 py-1 text-label-md text-content-primary",
        },
        {
          name: "elevation-overlay",
          token: componentTokens["elevation-overlay.shadow"],
          frame: "bg-surface-page",
          surface:
            "flex h-16 w-4/5 items-center justify-center rounded-lg border border-border-default bg-surface-default text-label-sm text-content-secondary",
        },
      ];
      body = (
        <>
          <ul className="grid gap-8 sm:grid-cols-2">
            {shadows.map(({ name, token, frame, surface }) => (
              <li key={name} className="flex flex-col gap-2">
                <span
                  aria-hidden="true"
                  className={`flex h-24 items-center justify-center rounded-lg ${frame}`}
                >
                  <span className={surface} style={{ boxShadow: token?.value }}>
                    {name}
                  </span>
                </span>
                <span className="font-mono text-label-sm text-content-secondary">
                  {token?.cssVar}
                </span>
              </li>
            ))}
          </ul>
          <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
            <RichText text={content.elevation.note} locale={locale} />
          </Text>
        </>
      );
      break;
    }
    case "motion":
      body = (
        <div className="flex flex-col gap-6">
          <ul className="flex flex-col">
            {Object.entries(motion).map(([name, spec]) => (
              <li
                key={name}
                className="flex flex-col gap-2 border-b border-border-default py-4 last:border-b-0"
              >
                <span className="font-mono text-body-sm text-accent-text">motion.{name}</span>
                <dl className="grid grid-cols-3 gap-2 text-body-sm">
                  <div>
                    <dt className="text-label-sm text-content-tertiary">
                      {content.motion.duration}
                    </dt>
                    <dd className="font-mono">{spec.duration}</dd>
                  </div>
                  <div>
                    <dt className="text-label-sm text-content-tertiary">{content.motion.delay}</dt>
                    <dd className="font-mono">{spec.delay}</dd>
                  </div>
                  <div>
                    <dt className="text-label-sm text-content-tertiary">
                      {content.motion.timingFunction}
                    </dt>
                    <dd className="font-mono break-all">{spec.timingFunction}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <Text as="p" size="body-md" tone="secondary" className="bd-measure-prose">
            <RichText text={content.motion.reducedMotion} locale={locale} />
          </Text>
        </div>
      );
      break;
    default:
      notFound();
  }

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        locale={locale}
        path={`/docs/foundations/${slug}`}
        title={meta.heading}
        description={meta.description}
      />
      {body}
    </article>
  );
}
