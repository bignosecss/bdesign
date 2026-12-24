import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import tokens from "@pterosaurscannotfly/bdesign/tokens.json";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import { layoutRule } from "@/lib/layout-rule";
import { foundations } from "@/lib/nav";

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

const DESCRIPTIONS: Record<string, string> = {
  color: "品牌色、明暗语义角色与实时计算的对比度矩阵。",
  typography: "系统字体栈与每一档字号、字重、行高。",
  spacing: "4px 网格、全幅外壳与 48rem 阅读列。",
  radius: "按尺寸命名的圆角档位与嵌套规则。",
  elevation: "表面分档与只用于浮层的阴影。",
  motion: "状态时长、缓动曲线与减少动态规则。",
};

export function generateStaticParams() {
  return foundations.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = foundations.find((item) => item.slug === slug);
  return {
    title: page?.title ?? "基础",
    description: DESCRIPTIONS[slug] ?? page?.hint ?? "来自 DESIGN.md 的值与用法。",
  };
}

/* -------------------------------------------------------------------------- */
/* Color                                                                      */
/* -------------------------------------------------------------------------- */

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

function ContrastTable({ entries }: { entries: ColorMap }) {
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
            {["前景", "背景", "对比度", "要求", "结果"].map((heading) => (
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
                  {pass ? "通过" : "失败"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ColorFoundation() {
  return (
    <>
      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id="palette">
          Palette
        </Heading>
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(colors.palette).map(([path, entry]) => (
            <Swatch key={path} path={path} entry={entry} />
          ))}
        </ul>
      </section>

      <section className="grid gap-8 xl:grid-cols-2">
        <ColorColumn title="语义角色 · 浅色" entries={colors.light} />
        <ColorColumn title="语义角色 · 深色" entries={colors.dark} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id="contrast-light">
          对比度矩阵 · 浅色
        </Heading>
        <ContrastTable entries={colors.light} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id="contrast-dark">
          对比度矩阵 · 深色
        </Heading>
        <ContrastTable entries={colors.dark} />
      </section>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Typography                                                                 */
/* -------------------------------------------------------------------------- */

type TypographySpec = {
  fontFamily: string;
  fontSize: string;
  fontWeight: number;
  lineHeight: string | number;
  letterSpacing?: string;
};

const typography = tokens.typography as unknown as Record<string, TypographySpec>;

function TypographyFoundation() {
  return (
    <>
      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id="type-scale">
          Type scale
        </Heading>
        <div className="flex flex-col">
          {Object.entries(typography).map(([name, spec]) => (
            <div
              key={name}
              className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-b border-border-default py-3"
            >
              <code className="w-28 shrink-0 font-mono text-label-sm wrap-anywhere text-accent-text">
                {name}
              </code>
              <span
                className="min-w-0 flex-1"
                style={{
                  fontFamily: spec.fontFamily,
                  fontSize: spec.fontSize,
                  lineHeight: spec.lineHeight,
                  fontWeight: spec.fontWeight,
                  letterSpacing: spec.letterSpacing,
                }}
              >
                设计系统让每个决定只写一次
              </span>
              <span className="font-mono text-caption text-content-secondary">
                {spec.fontSize} / {spec.lineHeight} / {spec.fontWeight}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <Heading level={2} size="lg" id="font-stack">
          字体栈
        </Heading>
        <div className="flex flex-col gap-1">
          <p className="font-mono text-label-sm text-content-tertiary">--font-sans</p>
          <p
            className="text-body-md break-all"
            style={{ fontFamily: typography["body-md"]?.fontFamily }}
          >
            bdesign 设计系统 · The quick brown fox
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
}

/* -------------------------------------------------------------------------- */
/* Spacing / Rounded / Elevation / Motion                                     */
/* -------------------------------------------------------------------------- */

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

const LAYOUT_KEYS = ["page-gutter", "page-block", "content-max-width"] as const;
const LAYOUT_KEY_SET = new Set<string>(LAYOUT_KEYS);
const LAYOUT_DESCRIPTIONS: Record<(typeof LAYOUT_KEYS)[number], string> = {
  "page-gutter": "站点外壳的左右内边距；外壳全幅铺满视口，不设最大宽度。",
  "page-block": "文档页外壳的上下内边距。",
  "content-max-width": "居中阅读列的最大宽度；所有文档内容都对齐这一列。",
};

function SpacingFoundation() {
  return (
    <>
      <section className="flex flex-col gap-3">
        <Heading level={2} size="lg" id="scale">
          Scale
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
          页面布局
        </Heading>
        <Text as="p" tone="secondary" className="max-w-[42rem]">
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
                {LAYOUT_DESCRIPTIONS[name]}
              </Text>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function RadiusFoundation() {
  return (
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
}

function ElevationFoundation() {
  const shadows = [
    { name: "elevation-sm", token: componentTokens["elevation-sm.shadow"] },
    { name: "elevation-overlay", token: componentTokens["elevation-overlay.shadow"] },
  ];
  return (
    <ul className="grid gap-8 sm:grid-cols-2">
      {shadows.map(({ name, token }) => (
        <li key={name} className="flex flex-col gap-2">
          <span
            aria-hidden="true"
            className="flex h-24 items-center justify-center rounded-lg bg-surface-default"
            style={{ boxShadow: token?.value }}
          >
            <span className="text-label-sm text-content-secondary">{name}</span>
          </span>
          <span className="font-mono text-label-sm text-content-secondary">{token?.cssVar}</span>
        </li>
      ))}
    </ul>
  );
}

function MotionFoundation() {
  return (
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
                <dt className="text-label-sm text-content-tertiary">duration</dt>
                <dd className="font-mono">{spec.duration}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-content-tertiary">delay</dt>
                <dd className="font-mono">{spec.delay}</dd>
              </div>
              <div>
                <dt className="text-label-sm text-content-tertiary">timingFunction</dt>
                <dd className="font-mono break-all">{spec.timingFunction}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <Text as="p" size="body-sm" tone="secondary" className="max-w-[42rem]">
        在 <code className="font-mono text-content-primary">prefers-reduced-motion: reduce</code>{" "}
        下，组件不播放位移与渐隐；<code className="font-mono text-content-primary">.md-state</code>{" "}
        的状态层直接切换颜色，不插入过渡。
      </Text>
    </div>
  );
}

export default async function FoundationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = foundations.find((item) => item.slug === slug);
  if (!page) notFound();

  let content;
  switch (slug) {
    case "color":
      content = <ColorFoundation />;
      break;
    case "typography":
      content = <TypographyFoundation />;
      break;
    case "spacing":
      content = <SpacingFoundation />;
      break;
    case "radius":
      content = <RadiusFoundation />;
      break;
    case "elevation":
      content = <ElevationFoundation />;
      break;
    case "motion":
      content = <MotionFoundation />;
      break;
    default:
      notFound();
  }

  return (
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname={`/docs/foundations/${slug}`}
        title={page.title}
        description={DESCRIPTIONS[slug] ?? page.hint}
      />
      {content}
    </article>
  );
}
