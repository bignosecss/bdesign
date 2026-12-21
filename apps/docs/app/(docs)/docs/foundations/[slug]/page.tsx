import { Badge, Heading, Text } from "@bignosecss/bdesign-react";
import tokens from "@bignosecss/bdesign/tokens.json";
import { notFound } from "next/navigation";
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

export function generateStaticParams() {
  return foundations.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = foundations.find((item) => item.slug === slug);
  return {
    title: page?.title ?? "基础",
    description: `${page?.title ?? "基础"}基础页面：${page?.hint ?? "来自 DESIGN.md 的值与用法"}。`,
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
    <li className="flex min-w-0 items-center gap-3 rounded-md border border-border-default p-2">
      <span
        aria-hidden="true"
        className="size-9 shrink-0 rounded-md border border-border-default"
        style={{ backgroundColor: entry.hex ?? entry.value }}
      />
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-body-sm wrap-anywhere text-content-primary">
          {path}
        </span>
        <span className="block font-mono text-label-sm wrap-anywhere text-content-tertiary">
          {entry.hex ?? entry.value} · {entry.cssVar}
        </span>
      </span>
    </li>
  );
}

function ColorColumn({ title, entries }: { title: string; entries: ColorMap }) {
  const groups = group(entries);
  return (
    <section className="flex min-w-0 flex-col gap-4">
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
  for (const role of ["content.primary", "content.secondary", "accent.text"]) {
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
    <div className="bd-breakout overflow-x-auto rounded-lg border border-border-default">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="bg-surface-muted">
            {["前景", "背景", "对比度", "要求", "结果"].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="border-b border-border-default px-3 py-2 text-label-sm text-content-secondary"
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
                className="border-b border-border-default last:border-0"
              >
                <td className="px-3 py-1.5 font-mono text-body-sm">{foreground}</td>
                <td className="px-3 py-1.5 font-mono text-body-sm text-content-secondary">
                  {background}
                </td>
                <td className="px-3 py-1.5 font-mono text-body-sm">{value.toFixed(2)}:1</td>
                <td className="px-3 py-1.5 font-mono text-body-sm text-content-secondary">
                  {minimum}:1
                </td>
                <td className="px-3 py-1.5">
                  <Badge tone={pass ? "success" : "error"}>{pass ? "通过" : "失败"}</Badge>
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
    <div className="flex flex-col gap-8">
      <PageIntro
        title="颜色"
        body="Mode-agnostic 的品牌色在顶层；适应明暗的表面、文字、边框与强调色在 light/dark 组里同名；组件 token 只引用语义角色。对比度矩阵由 tokens.json 实时计算。"
      />

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md" id="palette">
          Palette
        </Heading>
        <ul className="bd-breakout grid grid-cols-1 gap-2 sm:grid-cols-2">
          {Object.entries(colors.palette).map(([path, entry]) => (
            <Swatch key={path} path={path} entry={entry} />
          ))}
        </ul>
      </section>

      <section className="bd-breakout grid gap-8 xl:grid-cols-2">
        <ColorColumn title="语义角色 · 浅色" entries={colors.light} />
        <ColorColumn title="语义角色 · 深色" entries={colors.dark} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md" id="contrast-light">
          对比度矩阵 · 浅色
        </Heading>
        <ContrastTable entries={colors.light} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md" id="contrast-dark">
          对比度矩阵 · 深色
        </Heading>
        <ContrastTable entries={colors.dark} />
      </section>
    </div>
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
    <div className="flex flex-col gap-8">
      <PageIntro
        title="字体"
        body="系统 UI 字体优先，中文 fallback 明确指定 PingFang 与 YaHei。每个 typography token 自带字体栈、字号、字重与行高。"
      />

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md" id="type-scale">
          Type scale
        </Heading>
        <div className="bd-breakout flex flex-col gap-3">
          {Object.entries(typography).map(([name, spec]) => (
            <div
              key={name}
              className="flex flex-wrap items-baseline gap-4 border-b border-border-default pb-3"
            >
              <code className="w-28 shrink-0 font-mono text-label-sm text-accent-text">{name}</code>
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
              <span className="font-mono text-label-sm text-content-tertiary">
                {spec.fontSize} / {spec.lineHeight} / {spec.fontWeight}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <Heading level={2} size="md" id="font-stack">
          字体栈
        </Heading>
        <div className="rounded-lg border border-border-default p-4">
          <p className="text-label-sm text-content-tertiary">--font-sans</p>
          <p
            className="mt-1 text-body-md break-all"
            style={{ fontFamily: typography["body-md"]?.fontFamily }}
          >
            bdesign 设计系统 · The quick brown fox
          </p>
        </div>
        <div className="rounded-lg border border-border-default p-4">
          <p className="text-label-sm text-content-tertiary">--font-mono</p>
          <p
            className="mt-1 text-body-md break-all"
            style={{ fontFamily: typography["code"]?.fontFamily }}
          >
            const token = "--accent-base";
          </p>
        </div>
      </section>
    </div>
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
  "page-block": "文档外壳的上下内边距。",
  "content-max-width": "居中阅读列的最大宽度；宽内容可突破到侧栏与本页目录之间。",
};
const layoutRule =
  `站点外壳全幅铺满视口、不设最大宽度，以 spacing.page-gutter（${spacing["page-gutter"]}）作为左右内边距；` +
  `文档外壳以 spacing.page-block（${spacing["page-block"]}）作为上下内边距。` +
  `文档正文位于居中的阅读列中，宽度上限为 spacing.content-max-width（${spacing["content-max-width"]}）；` +
  `live demo、代码块、表格、卡片网格和图表等宽内容可以突破阅读列，铺满侧栏与本页目录之间的宽度。`;

function SpacingFoundation() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="间距"
        body="4px 基础网格。scale 保持很短；页面布局常量单独列出，用来定义全幅外壳、阅读列与宽内容突破。"
      />
      <section className="flex flex-col gap-3">
        <Heading level={2} size="md" id="scale">
          Scale
        </Heading>
        {Object.entries(spacing)
          .filter(([name]) => !LAYOUT_KEY_SET.has(name))
          .map(([name, value]) => (
            <div key={name} className="flex items-center gap-4">
              <code className="w-20 shrink-0 font-mono text-label-sm text-content-secondary">
                {name}
              </code>
              <span
                className="h-3 rounded-sm bg-accent-base"
                style={{ width: value }}
                aria-hidden="true"
              />
              <span className="font-mono text-label-sm text-content-tertiary">{value}</span>
            </div>
          ))}
      </section>
      <section className="flex flex-col gap-4">
        <Heading level={2} size="md" id="layout">
          页面布局
        </Heading>
        <Text tone="secondary">{layoutRule}</Text>
        <ul className="flex flex-col gap-2">
          {LAYOUT_KEYS.map((name) => (
            <li key={name} className="flex flex-col gap-1 border-b border-border-default pb-3">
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
    </div>
  );
}

function RadiusFoundation() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="圆角"
        body="尺寸相关，不按角色命名。lg 与 xl 有意同值，它们是同一视觉档位的两个名字。"
      />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Object.entries(rounded).map(([name, value]) => (
          <li key={name} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className="flex h-20 items-center justify-center border border-border-strong bg-surface-raised"
              style={{ borderRadius: value }}
            >
              <span className="text-label-sm text-content-secondary">{name}</span>
            </span>
            <span className="font-mono text-label-sm text-content-tertiary">
              --rounded-{name} · {value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ElevationFoundation() {
  const shadows = [
    { name: "elevation-sm", token: componentTokens["elevation-sm.shadow"] },
    { name: "elevation-overlay", token: componentTokens["elevation-overlay.shadow"] },
  ];
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="层级"
        body="页面内的层级用表面分档；浮起来、可关闭的层才用阴影。卡片永远不靠阴影表达层级。"
      />
      <ul className="grid gap-6 sm:grid-cols-2">
        {shadows.map(({ name, token }) => (
          <li key={name} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className="flex h-24 items-center justify-center rounded-lg border border-border-default bg-surface-default"
              style={{ boxShadow: token?.value }}
            >
              <span className="text-label-sm text-content-secondary">{name}</span>
            </span>
            <span className="font-mono text-label-sm text-content-tertiary">{token?.cssVar}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MotionFoundation() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="动效"
        body="动效只表达状态，不做装饰。状态变化 150ms；到达高亮只播一次。减少动态时去掉位移与渐变，但保留信息。"
      />
      <ul className="bd-breakout flex flex-col gap-4">
        {Object.entries(motion).map(([name, spec]) => (
          <li key={name} className="flex flex-col gap-2 border-b border-border-default pb-4">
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
      <section className="rounded-lg border border-border-default bg-surface-muted p-4">
        <Text size="body-sm" tone="secondary">
          在 <code className="font-mono">prefers-reduced-motion: reduce</code> 下，组件不播放位移与
          渐隐；`.md-state` 的状态层直接切换颜色，不插入过渡。
        </Text>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Shared                                                                     */
/* -------------------------------------------------------------------------- */

function PageIntro({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col gap-2">
      <Heading level={1} size="lg">
        {title}
      </Heading>
      <Text tone="secondary" className="max-w-2xl">
        {body}
      </Text>
    </div>
  );
}

export default async function FoundationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  switch (slug) {
    case "color":
      return <ColorFoundation />;
    case "typography":
      return <TypographyFoundation />;
    case "spacing":
      return <SpacingFoundation />;
    case "radius":
      return <RadiusFoundation />;
    case "elevation":
      return <ElevationFoundation />;
    case "motion":
      return <MotionFoundation />;
    default:
      notFound();
  }
}
