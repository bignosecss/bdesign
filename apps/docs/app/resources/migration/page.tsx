import { Badge, Heading, Text } from "@bignosecss/bdesign-react";

export const metadata = { title: "迁移" };

const rows = [
  ["surface.page", "--background"],
  ["surface.default", "--surface"],
  ["surface.raised", "--surface-container"],
  ["surface.raised-high", "--surface-container-high"],
  ["surface.raised-highest", "--surface-container-highest"],
  ["surface.muted", "--muted"],
  ["surface.subtle", "--subtle"],
  ["content.primary", "--foreground / --surface-foreground"],
  ["content.secondary", "--muted-foreground / --subtle-foreground"],
  ["content.tertiary", "—（v0.1 新增）"],
  ["border.default", "--border"],
  ["border.strong", "--border-strong"],
  ["border.control", "--input"],
  ["accent", "--primary"],
  ["accent.foreground", "--primary-foreground"],
  ["accent.container", "--primary-container"],
  ["accent.text", "--ring（文字用途）"],
  ["focus.ring", "--ring（焦点用途）"],
  ["scrim", "—（替代 bg-black/40）"],
] as const;

export default function MigrationPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Heading level={1} size="lg">
          迁移
        </Heading>
        <Text tone="secondary" className="max-w-2xl">
          canonical 名用于新代码与文档；legacy 名作为 alias 继续工作，切换时像素不变。
        </Text>
      </div>

      <div className="overflow-x-auto rounded-lg border border-border-default">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-surface-muted">
              <th className="border-b border-border-default px-3 py-2 text-label-sm text-content-secondary">
                Canonical
              </th>
              <th className="border-b border-border-default px-3 py-2 text-label-sm text-content-secondary">
                Legacy alias
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([canonical, legacy]) => (
              <tr key={canonical} className="border-b border-border-default last:border-0">
                <td className="px-3 py-2 font-mono text-body-sm">{canonical}</td>
                <td className="px-3 py-2 font-mono text-body-sm text-content-secondary">
                  {legacy}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="flex flex-col gap-2">
        <Heading level={2} size="md">
          注意
        </Heading>
        <ul className="flex flex-col gap-1">
          {[
            "text-primary 作为文字色一直是 bug（约 1.4:1）；用 accent.text。",
            "--radius-lg 与 --radius-xl 在 v0.1 有意同值，不要单独“修复”。",
            "content.tertiary 不用于 raised 表面；那里低于 AA。",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Badge tone="warning">注意</Badge>
              <Text size="body-sm" tone="secondary">
                {item}
              </Text>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
