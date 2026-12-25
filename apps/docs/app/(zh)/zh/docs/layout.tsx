import { DocsShell } from "@/components/docs-shell";
import { releaseVersion } from "@/lib/release";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <DocsShell version={releaseVersion} locale="zh-CN">
      {children}
    </DocsShell>
  );
}
