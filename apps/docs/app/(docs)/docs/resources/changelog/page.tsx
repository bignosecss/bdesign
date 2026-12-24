import { Heading, Text } from "@pterosaurscannotfly/bdesign-react";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const metadata = {
  title: "更新日志",
  description: "由 Changesets 维护的 bdesign 版本更新日志。",
};

export default function ChangelogPage() {
  let changelog = "CHANGELOG.md 还没有生成。运行 Changesets 后这里会显示内容。";
  try {
    changelog = readFileSync(join(process.cwd(), "../../CHANGELOG.md"), "utf8");
  } catch {
    // Keep the placeholder: the file only exists after the first version bump.
  }

  return (
    <div className="flex flex-col gap-4">
      <Heading level={1} size="lg">
        更新日志
      </Heading>
      <Text tone="secondary">由 Changesets 维护；每个版本对应一个 git tag。</Text>
      <pre className="whitespace-pre-wrap rounded-lg border border-border-default bg-surface-muted p-4 font-mono text-body-sm text-content-secondary">
        {changelog}
      </pre>
    </div>
  );
}
