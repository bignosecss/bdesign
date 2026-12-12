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
  primitives: ColorMap;
  light: ColorMap;
  dark: ColorMap;
};

export function generateStaticParams() {
  return foundations.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = foundations.find((item) => item.slug === slug);
  return { title: page?.title ?? "基础" };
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
  "surface.subtle",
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
    <li className="flex items-center gap-3 rounded-md border border-border-default p-2">
      <span
        aria-hidden="true"
        className="size-9 shrink-0 rounded-md border border-border-default"
        style={{ backgroundColor: entry.hex ?? entry.value }}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-mono text-body-sm text-content-primary">{path}</span>
        <span className="block truncate font-mono text-label-sm text-content-tertiary">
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
          <ul className="grid gap-2 xl:grid-cols-2">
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
    ["accent", "accent.foreground"],
    ["accent.container", "accent.container-foreground"],
    ["accent.muted", "accent.muted-foreground"],
    ["accent.muted-container", "accent.muted-container-foreground"],
  ] as Array<[string, string]>) {
    pairs.push([foreground, background, 4.5]);
  }
  for (const family of ["success", "warning", "info", "error", "tertiary"]) {
    pairs.push([`${family}.foreground`, family, 4.5]);
    pairs.push([`${family}.container-foreground`, `${family}.container`, 4.5]);
  }
  pairs.push(["border.control", "surface.default", 3], ["focus.ring", "surface.page", 3]);

  return (
    <div className="overflow-x-auto rounded-lg border border-border-default">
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
        body="三层：primitives 是唯一字面值；语义角色在明暗两套里同名；组件 token 只引用语义角色。对比度矩阵由 tokens.json 实时计算。"
      />

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          Primitives
        </Heading>
        <ul className="grid gap-2 sm:grid-cols-2">
          {Object.entries(colors.primitives).map(([path, entry]) => (
            <Swatch key={path} path={path} entry={entry} />
          ))}
        </ul>
      </section>

      <section className="grid gap-8 xl:grid-cols-2">
        <ColorColumn title="语义角色 · 浅色" entries={colors.light} />
        <ColorColumn title="语义角色 · 深色" entries={colors.dark} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          对比度矩阵 · 浅色
        </Heading>
        <ContrastTable entries={colors.light} />
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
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

type ScaleSpec = { fontSize: string; lineHeight: string | number; fontWeight: number };
const typography = tokens.typography as unknown as {
  family: Record<string, string>;
  scale: Record<string, ScaleSpec>;
};

function TypographyFoundation() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="字体"
        body="系统 UI 字体优先，中文 fallback 明确指定 PingFang 与 YaHei。字重只有 400 / 500 / 600 / 700 四档。"
      />

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          字体栈
        </Heading>
        {Object.entries(typography.family).map(([name, stack]) => (
          <div key={name} className="rounded-lg border border-border-default p-4">
            <p className="text-label-sm text-content-tertiary">--font-{name}</p>
            <p className="mt-1 text-body-md break-all" style={{ fontFamily: stack }}>
              bdesign 设计系统 · The quick brown fox
            </p>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          Type scale
        </Heading>
        {Object.entries(typography.scale).map(([name, spec]) => (
          <div
            key={name}
            className="flex flex-wrap items-baseline gap-4 border-b border-border-default pb-3"
          >
            <code className="w-28 shrink-0 font-mono text-label-sm text-accent-text">{name}</code>
            <span
              className="min-w-0 flex-1"
              style={{
                fontSize: spec.fontSize,
                lineHeight: spec.lineHeight,
                fontWeight: spec.fontWeight,
              }}
            >
              设计系统让每个决定只写一次
            </span>
            <span className="font-mono text-label-sm text-content-tertiary">
              {spec.fontSize} / {spec.lineHeight} / {spec.fontWeight}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Spacing / Radius / Elevation / Motion                                      */
/* -------------------------------------------------------------------------- */

const spacing = tokens.spacing as unknown as {
  scale: Record<string, string>;
  layout: { page: Record<string, string> };
};
const radius = tokens.radius as unknown as Record<string, string>;
const shadow = tokens.shadow as unknown as Record<string, string>;
const motion = tokens.motion as unknown as {
  duration: Record<string, string>;
  easing: Record<string, string>;
};

function SpacingFoundation() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="间距"
        body="4px 基础网格。只列出真正用到的档位；页面布局常量来自现有 shell。"
      />
      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          Scale
        </Heading>
        {Object.entries(spacing.scale).map(([name, value]) => (
          <div key={name} className="flex items-center gap-4">
            <code className="w-20 shrink-0 font-mono text-label-sm text-content-secondary">
              {name}
            </code>
            <span
              className="h-3 rounded-sm bg-accent"
              style={{ width: value }}
              aria-hidden="true"
            />
            <span className="font-mono text-label-sm text-content-tertiary">{value}</span>
          </div>
        ))}
      </section>
      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          页面布局
        </Heading>
        <ul className="flex flex-col gap-2">
          {Object.entries(spacing.layout.page).map(([name, value]) => (
            <li
              key={name}
              className="flex justify-between gap-4 border-b border-border-default pb-2"
            >
              <code className="font-mono text-body-sm">layout.page.{name}</code>
              <span className="font-mono text-body-sm text-content-secondary">{value}</span>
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
        body="尺寸相关，不按角色命名。lg 与 xl 在 v0.1 有意同值，保持与现有页面像素一致。"
      />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Object.entries(radius).map(([name, value]) => (
          <li key={name} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className="flex h-20 items-center justify-center border border-border-strong bg-surface-raised"
              style={{ borderRadius: value }}
            >
              <span className="text-label-sm text-content-secondary">{name}</span>
            </span>
            <span className="font-mono text-label-sm text-content-tertiary">
              --radius-{name} · {value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ElevationFoundation() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro
        title="层级"
        body="页面内的层级用表面分档；浮起来、可关闭的层才用阴影。卡片永远不靠阴影表达层级。"
      />
      <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(shadow).map(([name, value]) => (
          <li key={name} className="flex flex-col gap-2">
            <span
              aria-hidden="true"
              className="flex h-24 items-center justify-center rounded-lg border border-border-default bg-surface-default"
              style={{ boxShadow: value }}
            >
              <span className="text-label-sm text-content-secondary">{name}</span>
            </span>
            <span className="font-mono text-label-sm text-content-tertiary">--shadow-{name}</span>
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
        body="动效只表达状态，不做装饰。悬停与焦点 150ms；到达高亮只播一次。减少动态时去掉位移与渐变，但保留信息。"
      />
      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          Duration
        </Heading>
        <ul className="flex flex-col gap-2">
          {Object.entries(motion.duration).map(([name, value]) => (
            <li
              key={name}
              className="flex justify-between gap-4 border-b border-border-default pb-2"
            >
              <code className="font-mono text-body-sm">--duration-{name}</code>
              <span className="font-mono text-body-sm text-content-secondary">{value}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-3">
        <Heading level={2} size="md">
          Easing
        </Heading>
        <ul className="flex flex-col gap-2">
          {Object.entries(motion.easing).map(([name, value]) => (
            <li
              key={name}
              className="flex justify-between gap-4 border-b border-border-default pb-2"
            >
              <code className="font-mono text-body-sm">--ease-{name}</code>
              <span className="font-mono text-body-sm text-content-secondary">{value}</span>
            </li>
          ))}
        </ul>
      </section>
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
