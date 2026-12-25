import type { Metadata } from "next";
import { PatternView } from "@/components/pages/pattern-view";
import { metadataForPage } from "@/lib/seo";
import { DocsShell } from "@/components/docs-shell";

export const metadata: Metadata = metadataForPage("zh-CN", "/docs/patterns/feedback");

export default function Page() {
  return (
    <DocsShell locale="zh-CN" path="/docs/patterns/feedback">
      <PatternView locale="zh-CN" pattern="feedback" />
    </DocsShell>
  );
}
