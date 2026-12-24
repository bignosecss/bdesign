import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PageHeader } from "@/components/page-header";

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
    <article className="flex flex-col gap-12">
      <PageHeader
        pathname="/docs/resources/changelog"
        title="更新日志"
        description="由 Changesets 维护；每个版本对应一个 git tag。"
      />
      <pre
        data-md-lang="markdown"
        className="overflow-hidden rounded-lg bg-surface-raised p-4 font-mono text-code whitespace-pre-wrap break-words text-content-secondary"
      >
        {changelog}
      </pre>
    </article>
  );
}
